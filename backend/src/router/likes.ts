import { Router } from 'express';
import { getVideoLikeCount, toggleVideoLike } from '../services/like.service';
import { parsePositiveInt } from '../validators/video.validator';

export const likesRouter = Router();

likesRouter.get('/video/:videoId', async (req, res, next) => {
  try {
    const videoId = parsePositiveInt(req.params.videoId, 'videoId');
    const count = await getVideoLikeCount(videoId);
    res.json({ videoId, count });
  } catch (err) {
    next(err);
  }
});

likesRouter.post('/toggle', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const videoId = parsePositiveInt(req.body?.videoId, 'videoId');
    const result = await toggleVideoLike(userId, videoId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
