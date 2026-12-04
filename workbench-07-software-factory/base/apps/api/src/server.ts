import { buildApp } from './app';
import { logger } from './logging/logger';

const port = Number(process.env.PORT ?? 3000);
buildApp().listen(port, () => logger.info('server_started', { port }));
