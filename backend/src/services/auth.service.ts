import bcrypt from 'bcryptjs';
import { pool } from '../db';
import { AppError } from '../middleware/errorHandler';

export async function registerUser(email: string, password: string) {
  const existing = await pool.query<{ id: number }>(
    `SELECT "id" FROM "public"."User" WHERE "email" = $1 LIMIT 1`,
    [email]
  );
  if (existing.rows[0]) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const res = await pool.query<{ id: number; email: string; role: string }>(
    `
    INSERT INTO "public"."User" ("email", "passwordHash", "role")
    VALUES ($1, $2, 'USER')
    RETURNING "id", "email", "role"
    `,
    [email, passwordHash]
  );

  return res.rows[0];
}

export async function loginUser(email: string, password: string) {
  const res = await pool.query<{ id: number; email: string; role: string; passwordHash: string }>(
    `
    SELECT "id", "email", "role", "passwordHash"
    FROM "public"."User"
    WHERE "email" = $1
    LIMIT 1
    `,
    [email]
  );

  const user = res.rows[0];
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
  };
}
