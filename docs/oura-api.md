# Oura API Documentation

## Overview

Oura Ring API v2 provides access to sleep, readiness, and activity data. For Sleepover, we'll use Personal Access Tokens (PAT) for authentication.

**Base URL:** `https://api.ouraring.com/v2`

**Authentication:** Bearer token in Authorization header
```
Authorization: Bearer <PERSONAL_ACCESS_TOKEN>
```

## Rate Limits

- Rate limiting applies (specific limits not publicly documented)
- Implement exponential backoff for 429 responses
- Cache responses where appropriate

---

## Endpoints We'll Use

### 1. Personal Info

**Endpoint:** `GET /usercollection/personal_info`

Returns user profile information.

**Response:**
```json
{
  "id": "2ac6dc6af2b26a229d998b9127e7125ddd9-",
  "age": 38,
  "weight": 80.6,
  "height": 1.7,
  "biological_sex": "male",
  "email": "user@example.com"
}
```

**Use case:** Validate API token, get unique user ID for our system.

---

### 2. Daily Sleep (PRIMARY ENDPOINT)

**Endpoint:** `GET /usercollection/daily_sleep`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | Start date (YYYY-MM-DD) |
| `end_date` | string | End date (YYYY-MM-DD) |

**Response:**
```json
{
  "data": [
    {
      "id": "29ce3a99-327d-4eab-a288-6262a3b76f8d",
      "day": "2024-12-25",
      "score": 77,
      "timestamp": "2024-12-25T00:00:00.000+00:00",
      "contributors": {
        "deep_sleep": 87,
        "efficiency": 90,
        "latency": 97,
        "rem_sleep": 60,
        "restfulness": 78,
        "timing": 100,
        "total_sleep": 61
      }
    }
  ],
  "next_token": null
}
```

**Key Fields:**
- `score` (0-100): Overall sleep score - **this is our primary competition metric**
- `day`: Date the sleep is attributed to
- `contributors`: Breakdown of score components

**Contributor Descriptions:**
| Contributor | Description |
|-------------|-------------|
| `deep_sleep` | Amount of deep/restorative sleep |
| `efficiency` | Time asleep vs time in bed |
| `latency` | Time to fall asleep |
| `rem_sleep` | Amount of REM sleep |
| `restfulness` | Sleep disturbances/movement |
| `timing` | When you went to bed (circadian alignment) |
| `total_sleep` | Total sleep duration |

---

### 3. Sleep Sessions (DETAILED DATA)

**Endpoint:** `GET /usercollection/sleep`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | Start date (YYYY-MM-DD) |
| `end_date` | string | End date (YYYY-MM-DD) |

**Response (simplified):**
```json
{
  "data": [
    {
      "id": "c6aa76b7-353b-40bf-a639-fca023a941f7",
      "day": "2024-12-25",
      "type": "long_sleep",
      "bedtime_start": "2024-12-24T21:15:59.000-08:00",
      "bedtime_end": "2024-12-25T04:02:43.000-08:00",
      "time_in_bed": 24404,
      "total_sleep_duration": 21540,
      "deep_sleep_duration": 4410,
      "rem_sleep_duration": 4080,
      "light_sleep_duration": 13050,
      "awake_time": 2864,
      "efficiency": 88,
      "average_heart_rate": 75.25,
      "average_hrv": 19,
      "lowest_heart_rate": 66,
      "average_breath": 17.125,
      "restless_periods": 184
    }
  ],
  "next_token": null
}
```

**Key Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `type` | string | `long_sleep` (main), `sleep` (nap), `rest` |
| `total_sleep_duration` | int | Seconds of actual sleep |
| `deep_sleep_duration` | int | Deep sleep in seconds |
| `rem_sleep_duration` | int | REM sleep in seconds |
| `light_sleep_duration` | int | Light sleep in seconds |
| `efficiency` | int | Sleep efficiency (0-100) |
| `average_hrv` | int | Heart rate variability (ms) |
| `lowest_heart_rate` | int | Lowest HR during sleep |

---

### 4. Daily Readiness (OPTIONAL/FUTURE)

**Endpoint:** `GET /usercollection/daily_readiness`

Provides overall readiness score based on sleep, activity, and recovery.

**Response:**
```json
{
  "data": [
    {
      "id": "55bf592d-766f-4d50-9b39-533fb2b5c0dd",
      "day": "2024-12-30",
      "score": 80,
      "contributors": {
        "activity_balance": 82,
        "body_temperature": 97,
        "hrv_balance": 78,
        "previous_day_activity": 88,
        "previous_night": 63,
        "recovery_index": 100,
        "resting_heart_rate": 99,
        "sleep_balance": 58,
        "sleep_regularity": 84
      },
      "temperature_deviation": -0.23,
      "temperature_trend_deviation": -0.05
    }
  ]
}
```

---

## Pagination

When results exceed page size, response includes `next_token`:

```json
{
  "data": [...],
  "next_token": "abc123"
}
```

Use `next_token` query parameter to fetch next page.

---

## Error Responses

| Status | Meaning |
|--------|---------|
| 400 | Bad request (invalid parameters) |
| 401 | Invalid/expired token |
| 403 | Insufficient permissions |
| 429 | Rate limited |
| 500 | Server error |

---

## Implementation Notes

### Token Validation
When user provides API token:
1. Call `/usercollection/personal_info`
2. If 401: token invalid
3. If 200: extract `id` as unique user identifier

### Data Sync Strategy
1. On first login: fetch last 30 days of `daily_sleep`
2. On subsequent visits: fetch since last sync date
3. Store in D1 with user_id + day as composite key

### Score Calculation
For MVP, use `score` from `daily_sleep` directly. Future versions could weight contributors differently or incorporate `daily_readiness`.

### Timezone Handling
- Oura returns `day` in user's local timezone
- Store dates as-is (user's perspective of "yesterday's sleep")
- Leaderboard shows "today" and "yesterday" based on UTC boundaries

---

## Example API Calls

```bash
# Validate token
http GET "https://api.ouraring.com/v2/usercollection/personal_info" \
  "Authorization:Bearer TOKEN"

# Get sleep scores for date range
http GET "https://api.ouraring.com/v2/usercollection/daily_sleep" \
  "Authorization:Bearer TOKEN" \
  start_date==2024-12-01 end_date==2024-12-31

# Get detailed sleep sessions
http GET "https://api.ouraring.com/v2/usercollection/sleep" \
  "Authorization:Bearer TOKEN" \
  start_date==2024-12-01 end_date==2024-12-31
```
