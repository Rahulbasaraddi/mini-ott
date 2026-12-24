import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { Router } from 'express';
import {
  createVideo,
  deleteVideo,
  getVideoById,
  listVideos,
  updateVideo,
} from '../services/video.service';
import { parsePositiveInt, parseVideoListQuery } from '../validators/video.validator';

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${file.fieldname}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB max
});

const videoUploadFields = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export const videosRouter = Router();

videosRouter.get('/', async (req, res, next) => {
  try {
    const query = parseVideoListQuery(req.query as Record<string, unknown>);
    const result = await listVideos(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

videosRouter.get('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, 'id');
    const video = await getVideoById(id);
    if (!video) {
      res.status(404).json({ error: 'Video not found' });
      return;
    }
    res.json(video);
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

// Import a video directly from a YouTube URL as an embed (no yt-dlp needed)
videosRouter.post('/import-youtube', async (req, res) => {
  try {
    const { url, category, language, title: customTitle } = req.body ?? {};
    if (!url || typeof url !== 'string' || !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url.trim())) {
      res.status(400).json({ error: 'Please provide a valid YouTube URL.' });
      return;
    }

    const cleanUrl = url.trim();
    const videoId = extractYouTubeId(cleanUrl);
    if (!videoId) {
      res.status(400).json({ error: 'Could not extract a YouTube video ID from that URL.' });
      return;
    }

    // Fetch real title & thumbnail via YouTube oEmbed (no API key or yt-dlp needed)
    let title = customTitle ? String(customTitle).trim() : `YouTube Video (${videoId})`;
    let thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`
      );
      if (oembedRes.ok) {
        const oembedData = (await oembedRes.json()) as { title?: string; thumbnail_url?: string };
        if (oembedData.title && !customTitle) title = oembedData.title.trim();
        if (oembedData.thumbnail_url) thumbnailUrl = oembedData.thumbnail_url;
      }
    } catch {
      // Fallback to default title/thumbnail if oEmbed is unreachable
    }

    const video = await createVideo({
      title,
      category: String(category || 'YouTube').trim(),
      language: String(language || 'English').trim(),
      durationSec: 60, // Placeholder since oEmbed does not return duration
      thumbnailUrl,
      videoKey: `https://www.youtube.com/embed/${videoId}`,
    });

    res.status(201).json(video);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to import YouTube video';
    res.status(500).json({ error: `YouTube import failed: ${message}` });
  }
});

videosRouter.post('/', videoUploadFields, async (req, res, next) => {
  try {
    const { title, category, language, durationSec, thumbnailUrl, videoKey } = req.body ?? {};
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const videoFile = files?.video?.[0];
    const thumbFile = files?.thumbnail?.[0];

    if (!title || !category || !language || !Number.isFinite(Number(durationSec)) || Number(durationSec) <= 0) {
      res.status(400).json({ error: 'title, category, language, and positive durationSec are required' });
      return;
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const finalVideoKey = videoFile
      ? `${baseUrl}/uploads/${videoFile.filename}`
      : videoKey ? String(videoKey).trim() : null;

    const finalThumbnailUrl = thumbFile
      ? `${baseUrl}/uploads/${thumbFile.filename}`
      : thumbnailUrl ? String(thumbnailUrl).trim() : null;

    const video = await createVideo({
      title: String(title).trim(),
      category: String(category).trim(),
      language: String(language).trim(),
      durationSec: Math.round(Number(durationSec)),
      thumbnailUrl: finalThumbnailUrl,
      videoKey: finalVideoKey,
    });
    res.status(201).json(video);
  } catch (err) {
    next(err);
  }
});

videosRouter.put('/:id', videoUploadFields, async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, 'id');
    const existing = await getVideoById(id);
    if (!existing) {
      res.status(404).json({ error: 'Video not found' });
      return;
    }

    const { title, category, language, durationSec, thumbnailUrl, videoKey } = req.body ?? {};
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const videoFile = files?.video?.[0];
    const thumbFile = files?.thumbnail?.[0];

    if (!title || !category || !language || !Number.isFinite(Number(durationSec)) || Number(durationSec) <= 0) {
      res.status(400).json({ error: 'title, category, language, and positive durationSec are required' });
      return;
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const finalVideoKey = videoFile
      ? `${baseUrl}/uploads/${videoFile.filename}`
      : videoKey !== undefined && String(videoKey).trim() !== ''
      ? String(videoKey).trim()
      : existing.videoKey;

    const finalThumbnailUrl = thumbFile
      ? `${baseUrl}/uploads/${thumbFile.filename}`
      : thumbnailUrl !== undefined && String(thumbnailUrl).trim() !== ''
      ? String(thumbnailUrl).trim()
      : existing.thumbnailUrl;

    const video = await updateVideo(id, {
      title: String(title).trim(),
      category: String(category).trim(),
      language: String(language).trim(),
      durationSec: Math.round(Number(durationSec)),
      thumbnailUrl: finalThumbnailUrl,
      videoKey: finalVideoKey,
    });
    res.json(video);
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

videosRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, 'id');
    const deleted = await deleteVideo(id);
    if (!deleted) {
      res.status(404).json({ error: 'Video not found' });
      return;
    }
    res.json({ deletedId: deleted.id });
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});
