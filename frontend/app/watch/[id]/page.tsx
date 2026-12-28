"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  addToWatchlist,
  getComments,
  getLikeCount,
  getPlaybackProgress,
  getVideoById,
  getVideos,
  postComment,
  savePlaybackProgress,
  toggleLike,
} from "@/lib/api";
import type { User, Video, VideoComment } from "@/lib/types";

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  getCurrentTime: () => number;
  destroy: () => void;
}

function formatDuration(sec: number) {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function WatchPage() {
  const params = useParams();
  const videoId = Number(params?.id);

  const [user, setUser] = useState<User | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [upNext, setUpNext] = useState<Video[]>([]);
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {
      // ignore invalid localStorage
    }
  }, []);

  useEffect(() => {
    if (!Number.isFinite(videoId) || videoId <= 0) {
      setStatus("Invalid video ID.");
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setStatus(null);
      try {
        const [vid, all, likes, comm] = await Promise.all([
          getVideoById(videoId),
          getVideos(),
          getLikeCount(videoId),
          getComments(videoId),
        ]);
        setVideo(vid);
        setUpNext(all.items.filter((v) => v.id !== videoId));
        setLikeCount(likes.count);
        setComments(comm.items);
      } catch (err) {
        setStatus(err instanceof Error ? err.message : "Video not found.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [videoId]);

  useEffect(() => {
    if (!user || !Number.isFinite(videoId) || videoId <= 0) return;
    getPlaybackProgress(user.id, videoId)
      .then((res) => setProgressSec(res.progressSec ?? 0))
      .catch(() => {});
  }, [user, videoId]);

  // Track real playback time for YouTube embeds using the IFrame API
  useEffect(() => {
    if (!video?.videoKey) return;
    const ytId = extractYouTubeId(video.videoKey);
    if (!ytId || !ytContainerRef.current) return;

    let interval: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }

      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        videoId: ytId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            interval = setInterval(() => {
              const t = Math.floor(event.target.getCurrentTime?.() ?? 0);
              if (t > 0) setProgressSec(t);
            }, 1000);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
    }

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [video?.videoKey]);

  async function handleLike() {
    if (!user) {
      setStatus("Sign in first to like this video.");
      return;
    }
    const res = await toggleLike(user.id, videoId);
    setLiked(res.liked);
    setLikeCount(res.count);
  }

  async function handleWatchlist() {
    if (!user) {
      setStatus("Sign in first to save to watchlist.");
      return;
    }
    await addToWatchlist(user.id, videoId);
    setStatus("Saved to your watchlist.");
  }

  async function handleSaveProgress() {
    if (!user) {
      setStatus("Sign in first to save progress.");
      return;
    }
    const liveSec = Math.floor(ytPlayerRef.current?.getCurrentTime?.() ?? 0);
    const toSave = liveSec > 0 ? liveSec : progressSec > 0 ? progressSec : 1;
    setProgressSec(toSave);
    await savePlaybackProgress(user.id, videoId, toSave);
    setStatus(`Saved playback at ${formatDuration(toSave)}.`);
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setStatus("Sign in first to post a comment.");
      return;
    }
    if (!commentBody.trim()) return;
    await postComment(user.id, videoId, commentBody.trim());
    setCommentBody("");
    const refreshed = await getComments(videoId);
    setComments(refreshed.items);
    setStatus("Comment posted.");
  }

  if (loading) {
    return <p className="p-6 text-sm text-zinc-400">Loading video...</p>;
  }

  if (!video) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-sm text-red-300">{status || "Video not found."}</p>
        <Link href="/" className="text-sm text-indigo-400 hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const isYouTubeEmbed = video.videoKey?.includes("youtube.com/embed/");

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-6 text-white lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {video.videoKey ? (
          isYouTubeEmbed ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <div ref={ytContainerRef} className="h-full w-full" />
            </div>
          ) : (
            <video
              src={video.videoKey}
              poster={video.thumbnailUrl ?? undefined}
              controls
              onTimeUpdate={(e) =>
                setProgressSec(Math.floor(e.currentTarget.currentTime))
              }
              className="aspect-video w-full rounded-xl bg-black"
            />
          )
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-zinc-900 text-zinc-400">
            No video file attached yet
          </div>
        )}

        <div>
          <h1 className="text-xl font-bold">{video.title}</h1>
          <p className="text-sm text-zinc-400">
            {video.category}, {video.language} · {formatDuration(video.durationSec)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleLike}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              liked ? "bg-red-700" : "bg-red-600 hover:bg-red-500"
            }`}
          >
            ♥ Like ({likeCount})
          </button>
          <button
            onClick={handleWatchlist}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
          >
            + Add to Watchlist
          </button>
          <button
            onClick={handleSaveProgress}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
          >
            Save Progress ({formatDuration(progressSec)})
          </button>
        </div>

        {status && (
          <p className="rounded bg-zinc-900 px-3 py-2 text-sm text-zinc-200">
            {status}
          </p>
        )}

        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold">Comments ({comments.length})</h2>
          <form onSubmit={handlePostComment} className="flex gap-2">
            <input
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
            >
              Post
            </button>
          </form>

          <div className="space-y-2">
            {comments.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900 p-3 text-sm"
              >
                <p className="text-zinc-200">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Up Next
        </h2>
        {upNext.map((item) => (
          <Link
            key={item.id}
            href={`/watch/${item.id}`}
            className="block rounded-xl border border-zinc-800 bg-zinc-900 p-3 transition hover:border-zinc-600"
          >
            {item.thumbnailUrl ? (
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className="mb-2 aspect-video w-full rounded-lg object-cover"
              />
            ) : (
              <div className="mb-2 flex aspect-video w-full items-center justify-center rounded-lg bg-zinc-800 text-sm font-semibold text-white">
                {item.title}
              </div>
            )}
            <p className="font-medium text-white">{item.title}</p>
            <p className="text-xs text-zinc-400">
              {item.category}, {item.language} · {formatDuration(item.durationSec)}
            </p>
          </Link>
        ))}
      </aside>
    </div>
  );
}
