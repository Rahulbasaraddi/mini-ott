export interface CredentialsInput {
  email: string;
  password: string;
}

export function parseCredentials(body: Record<string, unknown> | undefined): CredentialsInput {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !email.includes('@')) {
    throw new Error('A valid email is required');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  return { email, password };
}
