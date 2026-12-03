import type { IncomingMessage, ServerResponse } from 'node:http';
import { seedState } from '../server/auth.ts';
import { createHandler } from '../server/handler.ts';
import { postgresStore } from '../server/postgres.ts';

const url = process.env.DATABASE_URL;
const handler = url ? createHandler(postgresStore(url, () => seedState(process.env)), process.env, true) : undefined;

export default function kost(req: IncomingMessage, res: ServerResponse) {
  if (handler) return handler(req, res);
  res.statusCode = 503;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Database produksi belum dikonfigurasi.' }));
}
