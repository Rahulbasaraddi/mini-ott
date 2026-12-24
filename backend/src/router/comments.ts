import { Router } from 'express';
import { createVideoComment, deleteVideoComment, getVideoComments } from '../services/comment.service';
import { parsePositiveInt } from '../validators/video.validator';

export const commentsRouter = Router();

commentsRouter.get('/video/:videoId', async (req, res, next) => {
  try {
    const videoId = parsePositiveInt(req.params.videoId, 'videoId');
    const items = await getVideoComments(videoId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

commentsRouter.post('/', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const videoId = parsePositiveInt(req.body?.videoId, 'videoId');
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!body) {
      res.status(400).json({ error: 'Comment body is required' });
      return;
    }
    const comment = await createVideoComment(userId, videoId, body);
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});

commentsRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, 'id');
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const deleted = await deleteVideoComment(id, userId);
    if (!deleted) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});
