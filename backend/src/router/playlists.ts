import { Router } from 'express';
import {
  addPlaylistItem,
  createPlaylist,
  getPlaylistItems,
  getUserPlaylists,
  removePlaylistItem,
} from '../services/playlist.service';
import { parsePositiveInt } from '../validators/video.validator';

export const playlistsRouter = Router();

playlistsRouter.get('/user/:userId', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.params.userId, 'userId');
    const items = await getUserPlaylists(userId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

playlistsRouter.get('/:playlistId/items', async (req, res, next) => {
  try {
    const playlistId = parsePositiveInt(req.params.playlistId, 'playlistId');
    const items = await getPlaylistItems(playlistId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

playlistsRouter.post('/', async (req, res, next) => {
  try {
    const userId = parsePositiveInt(req.body?.userId, 'userId');
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Playlist name is required' });
      return;
    }
    const playlist = await createPlaylist(userId, name);
    res.status(201).json(playlist);
  } catch (err) {
    next(err);
  }
});

playlistsRouter.post('/:playlistId/items', async (req, res, next) => {
  try {
    const playlistId = parsePositiveInt(req.params.playlistId, 'playlistId');
    const videoId = parsePositiveInt(req.body?.videoId, 'videoId');
    const result = await addPlaylistItem(playlistId, videoId);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

playlistsRouter.delete('/:playlistId/items/:videoId', async (req, res, next) => {
  try {
    const playlistId = parsePositiveInt(req.params.playlistId, 'playlistId');
    const videoId = parsePositiveInt(req.params.videoId, 'videoId');
    const removed = await removePlaylistItem(playlistId, videoId);
    if (!removed) {
      res.status(404).json({ error: 'Playlist item not found' });
      return;
    }
    res.json({ removed });
  } catch (err) {
    next(err);
  }
});
