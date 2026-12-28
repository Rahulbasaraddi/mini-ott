"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getWatchlist, removeFromWatchlist } from "@/lib/api";
import type { User, WatchlistItem } from "@/lib/types";


function formatDuration(sec: number) {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export default function WatchlistPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [items, setItems] = useState<WatchlistItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {
      // ignore invalid localStorage
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(null);
    getWatchlist(user.id)
      .then((res) => setItems(res.items ?? []))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load watchlist.")
      )
      .finally(() => setLoading(false));
  }, [user]);

  async function handleRemove(videoId: number) {
    if (!user) return;
    try {
      await removeFromWatchlist(user.id, videoId);
      setItems((prev) => prev.filter((v) => v.id !== videoId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove video.");
    }
  }

  if (!authChecked) {
    return <p className="text-sm text-zinc-400">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 p-10 text-center">
        <p className="mb-4 text-sm text-zinc-300">
          Sign in to view your saved watchlist.
        </p>
        <Link
          href="/login"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-white">Your Watchlist</h1>

      {loading && <p className="text-sm text-zinc-400">Loading watchlist...</p>}
      {error && (
        <p className="rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {!loading && items.length === 0 && !error && (
        <p className="text-sm text-zinc-400">
          No videos saved yet. Open any video and click{" "}
          <span className="text-white">+ Add to Watchlist</span>.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((video) => (
          <div
            key={video.id}
            className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
          >
            <Link href={`/watch/${video.id}`} className="block">
              {video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-zinc-800 p-2 text-center text-sm font-semibold text-white">
                  {video.title}
                </div>
              )}
            </Link>
            <div className="space-y-2 p-3">
              <Link
                href={`/watch/${video.id}`}
                className="line-clamp-2 text-sm font-semibold text-white hover:text-red-400"
              >
                {video.title}
              </Link>
              <p className="text-xs text-zinc-400">
                {video.category}, {video.language} ·{" "}
                {formatDuration(video.durationSec ?? 0)}
              </p>
              <button
                onClick={() => video.id != null && handleRemove(video.id)}

                className="w-full rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
