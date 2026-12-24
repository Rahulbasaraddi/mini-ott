import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './pool';

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@mini-ott.local').toLowerCase();
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin123!';
  const passwordHash = await bcrypt.hash(adminPass, 12);

  const adminRes = await pool.query<{ id: number }>(
    `
    INSERT INTO "public"."User" ("email", "passwordHash", "role")
    VALUES ($1, $2, 'ADMIN')
    ON CONFLICT ("email")
    DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "role" = 'ADMIN'
    RETURNING "id"
    `,
    [adminEmail, passwordHash]
  );
  const adminId = adminRes.rows[0].id;

  const countRes = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM "public"."Video"`
  );
  const videoCount = Number(countRes.rows[0]?.count ?? '0');

  if (videoCount === 0) {
    await pool.query(
      `
      INSERT INTO "public"."Video" ("title", "category", "language", "durationSec", "uploadedById")
      VALUES
        ('Midnight Signal', 'SCI-FI', 'English', 720, $1),
        ('Paper Lanterns', 'DRAMA', 'Kannada', 540, $1),
        ('Static Over Bengaluru', 'DOCUMENTARY', 'English', 960, $1),
        ('Last Local Train', 'SHORT', 'Hindi', 420, $1)
      `,
      [adminId]
    );
  }

  const firstVideoRes = await pool.query<{ id: number }>(
    `SELECT "id" FROM "public"."Video" ORDER BY "id" ASC LIMIT 1`
  );
  const firstVideoId = firstVideoRes.rows[0]?.id;

  if (firstVideoId) {
    let playlistId: number;
    const existingPlaylistRes = await pool.query<{ id: number }>(
      `SELECT "id" FROM "public"."UserPlaylist" WHERE "userId" = $1 AND "name" = $2 LIMIT 1`,
      [adminId, 'Featured Picks']
    );

    if (existingPlaylistRes.rows[0]) {
      playlistId = existingPlaylistRes.rows[0].id;
    } else {
      const createdPlaylistRes = await pool.query<{ id: number }>(
        `
        INSERT INTO "public"."UserPlaylist" ("userId", "name", "updatedAt")
        VALUES ($1, $2, NOW())
        RETURNING "id"
        `,
        [adminId, 'Featured Picks']
      );
      playlistId = createdPlaylistRes.rows[0].id;
    }

    await pool.query(
      `
      INSERT INTO "public"."PlaylistItem" ("playlistId", "videoId")
      VALUES ($1, $2)
      ON CONFLICT ("playlistId", "videoId") DO NOTHING
      `,
      [playlistId, firstVideoId]
    );

    const starterBody = 'Welcome to Mini-OTT — test playback, likes, and threads here.';
    const existingCommentRes = await pool.query<{ id: number }>(
      `
      SELECT "id" FROM "public"."VideoComment"
      WHERE "userId" = $1 AND "videoId" = $2 AND "body" = $3
      LIMIT 1
      `,
      [adminId, firstVideoId, starterBody]
    );

    if (!existingCommentRes.rows[0]) {
      await pool.query(
        `
        INSERT INTO "public"."VideoComment" ("userId", "videoId", "body")
        VALUES ($1, $2, $3)
        `,
        [adminId, firstVideoId, starterBody]
      );
    }
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
