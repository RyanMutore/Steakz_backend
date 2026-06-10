import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import apiRouter from './routes/index.js';
import errorHandler from './middlewares/error.middleware.js';

const app = express();

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRouter);
app.get('/', (_req, res) => {
  res.json({ status: 'ok', name: 'Steakz Backend' });
});

app.use(errorHandler);

export default app;