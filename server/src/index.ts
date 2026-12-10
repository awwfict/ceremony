import { loadConfig } from './config.js';
import { createDatabase } from './database.js';
import { buildApp } from './app.js';

const config = loadConfig();
const database = createDatabase(config.DATABASE_URL);
const app = await buildApp({
  webOrigin: config.WEB_ORIGIN,
  logLevel: config.LOG_LEVEL,
  checkDatabase: database.checkConnection,
});

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Shutting down Ceremony API');
  await app.close();
  await database.close();
  process.exit(0);
};

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: config.HOST, port: config.PORT });
} catch (error) {
  app.log.error(error);
  await database.close();
  process.exit(1);
}
