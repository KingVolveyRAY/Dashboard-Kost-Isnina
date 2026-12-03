import { resolve } from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import { ManagerSetupError, seedState } from './auth.ts';
import { createHandler } from './handler.ts';
import { postgresStore } from './postgres.ts';
import { sqliteStore } from './sqlite.ts';

export function kostApi(env: NodeJS.ProcessEnv): Plugin {
  const middleware = (server: Pick<ViteDevServer, 'middlewares'>) => {
    const seed = () => seedState(env);
    let handler: ReturnType<typeof createHandler> | undefined;
    server.middlewares.use('/api/kost', (req, res) => {
      if (!handler) {
        try {
          const store = env.DATABASE_URL
            ? postgresStore(env.DATABASE_URL, seed)
            : sqliteStore(resolve(env.KOST_DB_PATH || '.local/kost.sqlite'), seed);
          handler = createHandler(store, env, false);
        } catch (error) {
          console.error('Kost API setup:', error instanceof Error ? error.message : 'unknown error');
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({
            error: error instanceof ManagerSetupError ? error.message : 'Konfigurasi penyimpanan belum siap.',
          }));
          return;
        }
      }
      void handler(req, res);
    });
  };
  return { name: 'kost-api', configureServer: middleware, configurePreviewServer: middleware };
}
