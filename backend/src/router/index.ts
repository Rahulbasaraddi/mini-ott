import { Router } from 'express';
import { authRouter } from './auth';
import { commentsRouter } from './comments';
import { likesRouter } from './likes';
import { playbackRouter } from './playback';
import { playlistsRouter } from './playlists';
import { videosRouter } from './videos';
import { watchlistRouter } from './watchlist';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/videos', videosRouter);
apiRouter.use('/watchlist', watchlistRouter);
apiRouter.use('/playback', playbackRouter);
apiRouter.use('/playlists', playlistsRouter);
apiRouter.use('/comments', commentsRouter);
apiRouter.use('/likes', likesRouter);
