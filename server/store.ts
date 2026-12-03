import type { KostData } from '../src/types/sync.ts';

export interface StoredState {
  revision: number;
  data: KostData;
  passwords: Record<string, string>;
  sessions: Record<string, { userId: string; expiresAt: number }>;
  receipts: Record<string, { applicationId?: string; expiresAt: number }>;
  loginFailures: Record<string, { count: number; expiresAt: number }>;
}

export interface Store {
  storage: 'postgres' | 'sqlite';
  read(): Promise<StoredState>;
  write<T>(change: (state: StoredState) => T): Promise<T>;
}
