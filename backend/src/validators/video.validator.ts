export interface VideoListQuery {
  limit: number;
  offset: number;
  category?: string;
  language?: string;
  q?: string;
}

export function parsePositiveInt(value: unknown, fieldName: string): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`${fieldName} must be a positive integer`);
  }
  return num;
}

export function parseVideoListQuery(query: Record<string, unknown>): VideoListQuery {
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 50;
  const rawOffset = query.offset !== undefined ? Number(query.offset) : 0;

  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 50;
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

  return {
    limit,
    offset,
    category: typeof query.category === 'string' && query.category.trim() ? query.category.trim() : undefined,
    language: typeof query.language === 'string' && query.language.trim() ? query.language.trim() : undefined,
    q: typeof query.q === 'string' && query.q.trim() ? query.q.trim() : undefined,
  };
}

export function parseProgressSeconds(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error('progressSec must be a non-negative number');
  }
  return Math.floor(num);
}
