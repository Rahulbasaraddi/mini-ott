import 'dotenv/config';
import path from 'path';

import cors from 'cors';
import express from 'express';
import { apiRouter } from './router';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const port = Number(process.env.PORT || 4000);
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: corsOrigin }));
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
