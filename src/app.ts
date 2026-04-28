import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import v1Routes from './routes';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/v1', v1Routes);

app.use(errorHandler);

export default app;
