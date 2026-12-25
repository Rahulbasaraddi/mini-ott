import 'dotenv/config';
import path from 'path';

import cors from 'cors';
import express from 'express';
import { apiRouter } from './router';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const port = Number(process.env.PORT || 4000);
app.set('trust proxy', 1);

const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  'https://mini-ott.vercel.app,http://localhost:3000'
)
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/', apiRouter);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
