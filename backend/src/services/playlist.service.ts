import { pool } from '../db';

export async function getUserPlaylists(userId: number) {
  const res = await pool.query(
    `
    SELECT "id", "userId", "name", "createdAt", "updatedAt"
    FROM "public"."UserPlaylist"
    WHERE "userId" = $1
    ORDER BY "createdAt" DESC
    `,
    [userId]
  );
  return res.rows;
}

export async function createPlaylist(userId: number, name: string) {
  const res = await pool.query(
    `
    INSERT INTO "public"."UserPlaylist" ("userId", "name", "updatedAt")
    VALUES ($1, $2, NOW())
    RETURNING "id", "userId", "name", "createdAt", "updatedAt"
    `,
    [userId, name]
  );
  return res.rows[0];
}

export async function addPlaylistItem(playlistId: number, videoId: number) {
  await pool.query(
    `
    INSERT INTO "public"."PlaylistItem" ("playlistId", "videoId")
    VALUES ($1, $2)
    ON CONFLICT ("playlistId", "videoId") DO NOTHING
    `,
    [playlistId, videoId]
  );
  return { playlistId, videoId };
}

export async function removePlaylistItem(playlistId: number, videoId: number) {
  const res = await pool.query(
    `
    DELETE FROM "public"."PlaylistItem"
    WHERE "playlistId" = $1 AND "videoId" = $2
    RETURNING "playlistId", "videoId"
    `,
    [playlistId, videoId]
  );
  return res.rows[0] ?? null;
}

export async function getPlaylistItems(playlistId: number) {
  const res = await pool.query(
    `
    SELECT v."id", v."title", v."category", v."language", v."durationSec", v."thumbnailUrl"
    FROM "public"."PlaylistItem" pi
    INNER JOIN "public"."Video" v ON v."id" = pi."videoId"
    WHERE pi."playlistId" = $1
    ORDER BY v."id" ASC
    `,
    [playlistId]
  );
  return res.rows;
}
