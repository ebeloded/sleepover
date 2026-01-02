const OURA_API_BASE = 'https://api.ouraring.com/v2';

export interface OuraPersonalInfo {
  id: string;
  age: number;
  weight: number;
  height: number;
  biological_sex: string;
  email: string;
}

export interface OuraDailySleep {
  id: string;
  day: string;
  score: number;
  timestamp: string;
  contributors: {
    deep_sleep: number;
    efficiency: number;
    latency: number;
    rem_sleep: number;
    restfulness: number;
    timing: number;
    total_sleep: number;
  };
}

export interface OuraResponse<T> {
  data: T[];
  next_token: string | null;
}

export class OuraApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'OuraApiError';
  }
}

export function createOuraClient(token: string) {
  async function request<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${OURA_API_BASE}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new OuraApiError(401, 'Invalid or expired Oura token', false);
      }
      if (response.status === 429) {
        throw new OuraApiError(429, 'Rate limited. Please try again later.', true);
      }
      if (response.status >= 500) {
        throw new OuraApiError(response.status, 'Oura service temporarily unavailable', true);
      }
      throw new OuraApiError(response.status, `Oura API error: ${response.statusText}`, false);
    }

    return response.json();
  }

  return {
    async getPersonalInfo(): Promise<OuraPersonalInfo> {
      return request<OuraPersonalInfo>('/usercollection/personal_info');
    },

    async getDailySleep(startDate: string, endDate: string): Promise<OuraDailySleep[]> {
      const allRecords: OuraDailySleep[] = [];
      let nextToken: string | null = null;

      do {
        const params: Record<string, string> = {
          start_date: startDate,
          end_date: endDate,
        };
        if (nextToken) {
          params.next_token = nextToken;
        }

        const response = await request<OuraResponse<OuraDailySleep>>(
          '/usercollection/daily_sleep',
          params
        );

        allRecords.push(...response.data);
        nextToken = response.next_token;
      } while (nextToken);

      return allRecords;
    },
  };
}

export type OuraClient = ReturnType<typeof createOuraClient>;
