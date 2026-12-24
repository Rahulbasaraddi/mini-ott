import { pool } from '../db';
import type { VideoListQuery } from '../validators/video.validator';

export async function listVideos(query: VideoListQuery) {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.category) {
    params.push(query.category);
    conditions.push(`"category" = $${params.length}`);
  }
  if (query.language) {
    params.push(query.language);
    conditions.push(`"language" = $${params.length}`);
  }
  if (query.q) {
    params.push(`%${query.q}%`);
    conditions.push(`"title" ILIKE $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await pool.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM "public"."Video" ${whereClause}`,
    params
  );
  const total = Number(countRes.rows[0]?.total ?? '0');

  params.push(query.limit);
  const limitIdx = params.length;
  params.push(query.offset);
  const offsetIdx = params.length;

  const itemsRes = await pool.query(
    `
    SELECT "id", "title", "category", "language", "durationSec", "thumbnailUrl", "videoKey", "createdAt"
    FROM "public"."Video"
    ${whereClause}
    ORDER BY "createdAt" DESC, "id" DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `,
    params
  );

  return {
    items: itemsRes.rows,
    total,
    limit: query.limit,
    offset: query.offset,
  };
}

export async function getVideoById(id: number) {
  const res = await pool.query(
    `
    SELECT "id", "title", "category", "language", "durationSec", "thumbnailUrl", "videoKey", "uploadedById", "createdAt"
    FROM "public"."Video"
    WHERE "id" = $1
    LIMIT 1
    `,
    [id]
  );
  return res.rows[0] ?? null;
}


export interface VideoWriteInput {
  title: string;
  category: string;
  language: string;
  durationSec: number;
  thumbnailUrl?: string | null;
  videoKey?: string | null;
  uploadedById?: number | null;
}

export async function createVideo(input: VideoWriteInput) {
  const res = await pool.query(
    `
    INSERT INTO "public"."Video" ("title", "category", "language", "durationSec", "thumbnailUrl", "videoKey", "uploadedById")
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING "id", "title", "category", "language", "durationSec", "thumbnailUrl", "videoKey", "uploadedById", "createdAt"
    `,
    [
      input.title,
      input.category,
      input.language,
      input.durationSec,
      input.thumbnailUrl ?? null,
      input.videoKey ?? null,
      input.uploadedById ?? null,
    ]
  );
  return res.rows[0];
}

export async function updateVideo(id: number, input: VideoWriteInput) {
  const res = await pool.query(
    `
    UPDATE "public"."Video"
    SET "title" = $1,
        "category" = $2,
        "language" = $3,
        "durationSec" = $4,
        "thumbnailUrl" = $5,
        "videoKey" = $6
    WHERE "id" = $7
    RETURNING "id", "title", "category", "language", "durationSec", "thumbnailUrl", "videoKey", "uploadedById", "createdAt"
    `,
    [
      input.title,
      input.category,
      input.language,
      input.durationSec,
      input.thumbnailUrl ?? null,
      input.videoKey ?? null,
      id,
    ]
  );
  return res.rows[0] ?? null;
}

export async function deleteVideo(id: number) {
  const res = await pool.query(
    `DELETE FROM "public"."Video" WHERE "id" = $1 RETURNING "id"`,
    [id]
  );
  return res.rows[0] ?? null;
}
