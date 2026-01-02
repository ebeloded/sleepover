import type { PageServerLoad } from './$types';
import { createDb } from '$lib/server/db';

function getYesterday(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

export const load: PageServerLoad = async ({ platform, locals }) => {
  if (!platform) {
    return {
      leaderboard: [],
      day: getYesterday(),
      userRank: null,
    };
  }

  const db = createDb(platform.env.DB);
  const day = getYesterday(); // Show yesterday's leaderboard (complete data)

  const leaderboard = await db.getLeaderboardWithStats(day, 50);

  let userRank: number | null = null;
  if (locals.user) {
    userRank = await db.getUserRank(locals.user.id, day);
  }

  return {
    leaderboard,
    day,
    userRank,
    user: locals.user ?? null,
  };
};
