"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getWatchlist, removeFromWatchlist } from "@/lib/api";
import { formatDuration } from "@/lib/format";
import type { User, WatchlistItem } from "@/lib/types";

export default function WatchlistPage() {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("mini_ott_user");
    const parsedUser = raw ? (JSON.parse(raw) as User) : null;
    setUser(parsedUser);

    if (!parsedUser) {
      setLoading(false);
      return;
    }

    getWatchlist(parsedUser.id)
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  async function handleRemove(videoId: number) {
    if (!user) return;
    await removeFromWatchlist(user.id, videoId);
    setItems((prev) => prev.filter((item) => item.videoId !== videoId));
  }

  if (loading) return <p className="text-sm text-zinc-400">Loading watchlist...</p>;

  if (!user) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
        <p className="text-sm text-zinc-300">Sign in to view your saved watchlist.</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold text-white">My Watchlist</h1>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-400">Your watchlist is empty.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.videoId}
              className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3"
            >
              <div>
                <Link href={`/watch/${item.videoId}`} className="font-medium text-white hover:text-indigo-400">
                  {item.title}
                </Link>
                <p className="text-xs text-zinc-400">
                  {item.category} · {item.language} ·{formatDuration(item.durationSec ?? 0)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.videoId)}
                className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
