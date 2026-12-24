import { pool } from '../db';

export async function getVideoLikeCount(videoId: number) {
  const res = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM "public"."VideoLike" WHERE "videoId" = $1`,
    [videoId]
  );
  return Number(res.rows[0]?.count ?? '0');
}

export async function toggleVideoLike(userId: number, videoId: number) {
  const existing = await pool.query(
    `
    SELECT "userId", "videoId"
    FROM "public"."VideoLike"
    WHERE "userId" = $1 AND "videoId" = $2
    LIMIT 1
    `,
    [userId, videoId]
  );

  if (existing.rows[0]) {
    await pool.query(
      `DELETE FROM "public"."VideoLike" WHERE "userId" = $1 AND "videoId" = $2`,
      [userId, videoId]
    );
    const count = await getVideoLikeCount(videoId);
    return { liked: false, count };
  }

  await pool.query(
    `INSERT INTO "public"."VideoLike" ("userId", "videoId") VALUES ($1, $2)`,
    [userId, videoId]
  );
  const count = await getVideoLikeCount(videoId);
  return { liked: true, count };
}
