import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Store, StoredState } from './store.ts';

export function sqliteStore(path: string, seed: () => StoredState): Store {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL');
  db.exec('CREATE TABLE IF NOT EXISTS kost_dashboard_state (id INTEGER PRIMARY KEY CHECK (id = 1), body TEXT NOT NULL)');
  const select = db.prepare('SELECT body FROM kost_dashboard_state WHERE id = 1');
  const update = db.prepare('UPDATE kost_dashboard_state SET body = ? WHERE id = 1');

  if (!select.get()) {
    db.prepare('INSERT OR IGNORE INTO kost_dashboard_state (id, body) VALUES (1, ?)').run(JSON.stringify(seed()));
  }

  function read() {
    const row = select.get();
    if (!row) throw new Error('Database state is missing.');
    return JSON.parse(row.body as string) as StoredState;
  }

  return {
    storage: 'sqlite',
    async read() {
      return read();
    },
    async write(change) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const state = read();
        const result = change(state);
        update.run(JSON.stringify(state));
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
