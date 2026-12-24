"use client";
import { useEffect, useState } from "react";
import { getPlaybackProgress, getVideos } from "@/lib/api";
import type { Video } from "@/lib/types";
import { VideoCard } from "./VideoCard";

export function Feed({ q = "", history = false }: { q?: string; history?: boolean }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [progress, setProgress] = useState<Record<number, number>>({});
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("new");
  const [message, setMessage] = useState("Loading…");

  useEffect(() => {
    (async () => {
      try {
        const { items } = await getVideos({ q });
        setVideos(items);
        const user = JSON.parse(localStorage.getItem("mini_ott_user") || "null");
        if (user) {
          const pairs = await Promise.all(items.map(async (v) => [v.id, (await getPlaybackProgress(user.id, v.id)).progressSec]));
          setProgress(Object.fromEntries(pairs));
        }
        setMessage("");
      } catch {
        setMessage("Cannot reach the backend. Start it on port 4000 and reload.");
      }
    })();
  }, [q]);

  const shown = videos
    .filter((v) => (category === "All" || v.category === category) && (!history || progress[v.id] > 0))
    .sort((a, b) => (sort === "title" ? a.title.localeCompare(b.title) : sort === "length" ? a.durationSec - b.durationSec : 0));

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {["All", ...new Set(videos.map((v) => v.category))].map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={`rounded-lg px-3 py-1 text-sm ${c === category ? "bg-white text-black" : "bg-zinc-800"}`}>{c}</button>
        ))}
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto rounded-lg bg-zinc-800 px-2 py-1 text-sm">
          <option value="new">Newest</option>
          <option value="title">Title</option>
          <option value="length">Shortest</option>
        </select>
      </div>
      {message || !shown.length ? (
        <p className="text-zinc-400">{message || (history ? "No watch history yet. Save progress on a video to see it here." : "No videos found.")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((v) => <VideoCard key={v.id} video={v} progress={progress[v.id]} />)}
        </div>
      )}
    </>
  );
}
