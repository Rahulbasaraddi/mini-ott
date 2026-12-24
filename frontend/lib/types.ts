export interface User {
  id: number;
  name?: string | null;
  email: string;
  role?: string;
}

export interface Video {
  id: number;
  title: string;
  category: string;
  language: string;
  durationSec: number;
  thumbnailUrl?: string | null;
  videoKey?: string | null;
  uploadedById?: number | null;
  createdAt?: string;
}

export interface VideoListResponse {
  items: Video[];
  total: number;
  limit: number;
  offset: number;
}

export interface WatchlistItem {
  id?: number;
  userId: number;
  videoId: number;
  video?: Video;
  title?: string;
  category?: string;
  language?: string;
  durationSec?: number;
  thumbnailUrl?: string | null;
}

export interface VideoComment {
  id: number;
  userId: number;
  videoId: number;
  body: string;
  createdAt?: string;
  user?: {
    id: number;
    name?: string | null;
    email: string;
  };
}
