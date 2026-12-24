import { pool } from '../db';

export async function getVideoComments(videoId: number) {
  const res = await pool.query(
    `
    SELECT c."id", c."userId", c."videoId", c."body", c."createdAt", u."email"
    FROM "public"."VideoComment" c
    INNER JOIN "public"."User" u ON u."id" = c."userId"
    WHERE c."videoId" = $1
    ORDER BY c."createdAt" DESC
    `,
    [videoId]
  );
  return res.rows;
}

export async function createVideoComment(userId: number, videoId: number, body: string) {
  const res = await pool.query(
    `
    INSERT INTO "public"."VideoComment" ("userId", "videoId", "body")
    VALUES ($1, $2, $3)
    RETURNING "id", "userId", "videoId", "body", "createdAt"
    `,
    [userId, videoId, body]
  );
  return res.rows[0];
}

export async function deleteVideoComment(id: number, userId: number) {
  const res = await pool.query(
    `
    DELETE FROM "public"."VideoComment"
    WHERE "id" = $1 AND "userId" = $2
    RETURNING "id"
    `,
    [id, userId]
  );
  return res.rows[0] ?? null;
}
