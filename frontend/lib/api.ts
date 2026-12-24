import type {
  User,
  Video,
  VideoComment,
  VideoListResponse,
  WatchlistItem,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export function getVideos(params?: { category?: string; language?: string; q?: string }) {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.language) search.set("language", params.language);
  if (params?.q) search.set("q", params.q);
  const qs = search.toString();
  return request<VideoListResponse>(`/videos${qs ? `?${qs}` : ""}`);
}

export function getVideoById(id: number) {
  return request<Video>(`/videos/${id}`);
}

export function getWatchlist(userId: number) {
  return request<{ items: WatchlistItem[] }>(`/watchlist/${userId}`);
}

export function addToWatchlist(userId: number, videoId: number) {
  return request(`/watchlist`, {
    method: "POST",
    body: JSON.stringify({ userId, videoId }),
  });
}

export function removeFromWatchlist(userId: number, videoId: number) {
  return request(`/watchlist/${userId}/${videoId}`, {
    method: "DELETE",
  });
}

export function getPlaybackProgress(userId: number, videoId: number) {
  return request<{ userId: number; videoId: number; progressSec: number }>(
    `/playback/${userId}/${videoId}`
  );
}

export function savePlaybackProgress(userId: number, videoId: number, progressSec: number) {
  return request(`/playback`, {
    method: "PUT",
    body: JSON.stringify({ userId, videoId, progressSec }),
  });
}

export function getLikeCount(videoId: number) {
  return request<{ videoId: number; count: number }>(`/likes/video/${videoId}`);
}

export function toggleLike(userId: number, videoId: number) {
  return request<{ liked: boolean; count: number }>(`/likes/toggle`, {
    method: "POST",
    body: JSON.stringify({ userId, videoId }),
  });
}

export function getComments(videoId: number) {
  return request<{ items: VideoComment[] }>(`/comments/video/${videoId}`);
}

export function postComment(userId: number, videoId: number, body: string) {
  return request<VideoComment>(`/comments`, {
    method: "POST",
    body: JSON.stringify({ userId, videoId, body }),
  });
}

export function login(email: string, password: string) {
  return request<{ user: User }>(`/auth/login`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function register(name: string, email: string, password: string) {
  return request<{ user: User }>(`/auth/register`, {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function createVideo(payload: FormData) {
  return request<Video>(`/videos`, {
    method: "POST",
    body: payload,
  });
}

export function updateVideo(id: number, payload: FormData) {
  return request<Video>(`/videos/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteVideo(id: number) {
  return request<{ deletedId: number }>(`/videos/${id}`, {
    method: "DELETE",
  });
}
export function importYoutubeVideo(payload: {
  url: string;
  category?: string;
  language?: string;
}) {
  return request<Video>(`/videos/import-youtube`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
