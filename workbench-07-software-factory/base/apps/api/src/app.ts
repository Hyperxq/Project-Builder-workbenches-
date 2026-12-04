import express from 'express';
import { errorMiddleware } from './http/errors';
import { mattersRouter } from './modules/matters/matters.routes';
import { partiesRouter } from './modules/parties/parties.routes';

export function buildApp() {
  const app = express();
  app.use(express.json());
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/matters', mattersRouter);
  app.use('/api/parties', partiesRouter);
  app.use(errorMiddleware);
  return app;
}
