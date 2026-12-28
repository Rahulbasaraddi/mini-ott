import { Router } from 'express';
import crypto from 'crypto';
import { pool } from '../db/pool';

export const authRouter = Router();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return password === stored;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const passwordHash = hashPassword(String(password));

    const result = await pool.query(
      `
      INSERT INTO "public"."User" ("name", "email", "passwordHash")
      VALUES ($1, $2, $3)
     RETURNING "id", "name", "email", "role"

      `,
      [cleanName, cleanEmail, passwordHash]
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr?.code === '23505') {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const result = await pool.query(`
      SELECT "id", "name", "email", "passwordHash", "role"
      FROM "public"."User"
      WHERE "email" = $1
      LIMIT 1
      `,
      [cleanEmail]
    );

    const row = result.rows[0];
    if (!row || !verifyPassword(String(password), row.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

        res.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
      },
    });

  } catch (err) {
    next(err);
  }
});
