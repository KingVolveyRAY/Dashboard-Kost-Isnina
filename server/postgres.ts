import { Pool } from 'pg';
import type { Store, StoredState } from './store.ts';

export function postgresStore(connectionString: string, seed: () => StoredState): Store {
  const pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 8000, allowExitOnIdle: true });
  let setup: Promise<void> | undefined;

  function initialize() {
    if (!setup) {
      setup = (async () => {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          await client.query('SELECT pg_advisory_xact_lock(417215928)');
          await client.query(`
            CREATE TABLE IF NOT EXISTS kost_dashboard_state (
              id integer PRIMARY KEY CHECK (id = 1),
              body jsonb NOT NULL
            )
          `);
          const { rowCount } = await client.query('SELECT id FROM kost_dashboard_state WHERE id = 1');
          if (!rowCount) {
            await client.query('INSERT INTO kost_dashboard_state (id, body) VALUES (1, $1)', [seed()]);
          }
          await client.query('COMMIT');
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        } finally {
          client.release();
        }
      })().catch((error) => {
        setup = undefined;
        throw error;
      });
    }
    return setup;
  }

  return {
    storage: 'postgres',
    async read() {
      await initialize();
      const result = await pool.query<{ body: StoredState }>('SELECT body FROM kost_dashboard_state WHERE id = 1');
      return result.rows[0].body;
    },
    async write(change) {
      await initialize();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await client.query<{ body: StoredState }>(
          'SELECT body FROM kost_dashboard_state WHERE id = 1 FOR UPDATE'
        );
        const state = result.rows[0].body;
        const value = change(state);
        await client.query('UPDATE kost_dashboard_state SET body = $1 WHERE id = 1', [state]);
        await client.query('COMMIT');
        return value;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
