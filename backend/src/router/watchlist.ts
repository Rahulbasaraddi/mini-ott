import { Router } from 'express';
import { addToWatchlist, getWatchlistForUser, removeFromWatchlist } from '../services/watchlist.service';
import { parsePositiveInt } from '../validators/video.validator';

export const watchlistRouter = Router();

watchlistRouter.get('/:userId', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.params.userId, 'userId');
    const items = await getWatchlistForUser(userId);
    res.json({ items });
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

watchlistRouter.post('/', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const videoId = parsePositiveInt(req.body?.videoId, 'videoId');
    const result = await addToWatchlist(userId, videoId);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

watchlistRouter.delete('/:userId/:videoId', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.params.userId, 'userId');
    const videoId = parsePositiveInt(req.params.videoId, 'videoId');
    const removed = await removeFromWatchlist(userId, videoId);
    if (!removed) {
      res.status(404).json({ error: 'Watchlist item not found' });
      return;
    }
    res.json({ removed });
  } catch (err) {
    if (err instanceof Error && err.message.includes('positive integer')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});
