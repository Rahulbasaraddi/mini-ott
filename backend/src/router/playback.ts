import { Router } from 'express';
import {
  getPlaybackHistory,
  getPlaybackProgress,
  upsertPlaybackProgress,
} from '../services/playback.service';
import { parsePositiveInt, parseProgressSeconds } from '../validators/video.validator';

export const playbackRouter = Router();

playbackRouter.get('/:userId', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.params.userId, 'userId');
    const items = await getPlaybackHistory(userId);
    res.json({ items });
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

playbackRouter.get('/:userId/:videoId', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.params.userId, 'userId');
    const videoId = parsePositiveInt(req.params.videoId, 'videoId');
    const progress = await getPlaybackProgress(userId, videoId);
    res.json(progress);
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

playbackRouter.put('/', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const videoId = parsePositiveInt(req.body?.videoId, 'videoId');
    const progressSec = parseProgressSeconds(req.body?.progressSec);
    const updated = await upsertPlaybackProgress(userId, videoId, progressSec);
    res.json(updated);
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('positive integer') || err.message.includes('non-negative'))
    ) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});
