import { pool } from '../db';

export async function getWatchlistForUser(userId: number) {
  const res = await pool.query(
    `
    SELECT w."userId", w."videoId", w."createdAt", v."title", v."category", v."language", v."durationSec", v."thumbnailUrl"
    FROM "public"."Watchlist" w
    INNER JOIN "public"."Video" v ON v."id" = w."videoId"
    WHERE w."userId" = $1
    ORDER BY w."createdAt" DESC
    `,
    [userId]
  );
  return res.rows;
}

export async function addToWatchlist(userId: number, videoId: number) {
  const res = await pool.query(
    `
    INSERT INTO "public"."Watchlist" ("userId", "videoId")
    VALUES ($1, $2)
    ON CONFLICT ("userId", "videoId") DO NOTHING
    RETURNING "userId", "videoId", "createdAt"
    `,
    [userId, videoId]
  );
  return res.rows[0] ?? { userId, videoId, status: 'already_exists' };
}

export async function removeFromWatchlist(userId: number, videoId: number) {
  const res = await pool.query(
    `
    DELETE FROM "public"."Watchlist"
    WHERE "userId" = $1 AND "videoId" = $2
    RETURNING "userId", "videoId"
    `,
    [userId, videoId]
  );
  return res.rows[0] ?? null;
}
