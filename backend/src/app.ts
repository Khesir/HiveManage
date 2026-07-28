import express from 'express';
import cors from 'cors';

import log from '../lib/logger';
import { UPLOAD_DIR, UPLOAD_URL_PATH } from '../lib/storage.service';

import MessageResponse from './interfaces/MessageResponse';

import { AuthGuard } from './auth/auth.middleware';
import authRoute from './auth/auth.route';
import baseRoute from './api';
import * as middlewares from './middlewares';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(UPLOAD_URL_PATH, express.static(UPLOAD_DIR));

app.use('/auth', authRoute);

app.use('/api/v1', AuthGuard, baseRoute);
log.info('Api base route set');

app.get<object, MessageResponse>('/', (req, res) => {
  res.json({
    message: 'All systems working on root',
  });
});

app.use(middlewares.notFound);
app.use(middlewares.errorHandler);

export default app;
