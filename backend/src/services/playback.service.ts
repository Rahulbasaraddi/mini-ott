import { pool } from '../db';

export async function getPlaybackHistory(userId: number) {
  const res = await pool.query(
    `
    SELECT wp."videoId", wp."progressSec", wp."updatedAt",
           v."id", v."title", v."thumbnailUrl", v."category", v."language", v."durationSec"
    FROM "public"."WatchProgress" wp
    JOIN "public"."Video" v ON v."id" = wp."videoId"
    WHERE wp."userId" = $1
    ORDER BY wp."updatedAt" DESC
    `,
    [userId]
  );
  return res.rows;
}

export async function getPlaybackProgress(userId: number, videoId: number) {
  const res = await pool.query(
    `
    SELECT "userId", "videoId", "progressSec", "updatedAt"
    FROM "public"."WatchProgress"
    WHERE "userId" = $1 AND "videoId" = $2
    LIMIT 1
    `,
    [userId, videoId]
  );
  return res.rows[0] ?? { userId, videoId, progressSec: 0 };
}

export async function upsertPlaybackProgress(userId: number, videoId: number, progressSec: number) {
  const res = await pool.query(
    `
    INSERT INTO "public"."WatchProgress" ("userId", "videoId", "progressSec", "updatedAt")
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT ("userId", "videoId")
    DO UPDATE SET "progressSec" = EXCLUDED."progressSec", "updatedAt" = NOW()
    RETURNING "userId", "videoId", "progressSec", "updatedAt"
    `,
    [userId, videoId, progressSec]
  );
  return res.rows[0];
}
