import Link from "next/link";
import { formatDuration } from "@/lib/format";
import type { Video } from "@/lib/types";

const COLORS = ["#7f1d1d", "#1e3a8a", "#14532d", "#713f12", "#581c87"];

export function VideoCard({ video, progress = 0 }: { video: Video; progress?: number }) {
  return (
    <Link href={`/watch/${video.id}`} className="block">
      <div className="tilt relative aspect-video overflow-hidden rounded-xl" style={{ background: COLORS[video.id % COLORS.length] }}>
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center px-4 text-center text-xl font-bold">{video.title}</div>
        )}
        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 text-xs">{formatDuration(video.durationSec)}</span>
        {progress > 0 && <span className="absolute bottom-0 left-0 h-1 bg-red-600" style={{ width: `${Math.min(100, (progress / video.durationSec) * 100)}%` }} />}
      </div>
      <h3 className="mt-2 line-clamp-2 font-medium">{video.title}</h3>
      <p className="text-sm text-zinc-400">{video.category}, {video.language}</p>
    </Link>
  );
}
