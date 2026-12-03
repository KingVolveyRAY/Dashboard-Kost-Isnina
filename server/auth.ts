import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { CLEAN_ROOMS, INITIAL_WIFI_ZONES, INITIAL_WHATSAPP_RECIPIENTS } from '../src/data/initialData.ts';
import type { StoredState } from './store.ts';

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

const placeholderHash = hashPassword(randomBytes(32).toString('hex'));

export function checkPassword(password: string, saved: string | undefined) {
  const [salt, hash] = (saved || placeholderHash).split(':');
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex')) && Boolean(saved);
}

export function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function seedState(env: NodeJS.ProcessEnv): StoredState {
  const state: StoredState = {
    revision: 0,
    data: {
      users: [], rooms: structuredClone(CLEAN_ROOMS), wifiZones: structuredClone(INITIAL_WIFI_ZONES),
      residents: [], occupancies: [], wifiReports: [], damageReports: [], notificationLogs: [],
      pendingApprovals: [], whatsAppRecipients: structuredClone(INITIAL_WHATSAPP_RECIPIENTS),
    },
    passwords: {}, sessions: {}, receipts: {}, loginFailures: {},
  };
  const managers = [
    { id: 'owner', role: 'PEMILIK', email: env.KOST_OWNER_EMAIL, password: env.KOST_OWNER_PASSWORD, name: 'Pemilik Kost' },
    { id: 'admin', role: 'ADMIN', email: env.KOST_ADMIN_EMAIL, password: env.KOST_ADMIN_PASSWORD, name: 'Pengelola Kost' },
  ] as const;
  for (const manager of managers) {
    if (!manager.email && !manager.password) continue;
    const email = manager.email?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !manager.password || manager.password.length < 12 || manager.password.length > 128) {
      throw new Error('Invalid manager bootstrap configuration. Provide an email and password of 12–128 characters.');
    }
    if (state.data.users.some((user) => user.email === email)) throw new Error('Manager emails must be distinct.');
    state.data.users.push({ id: manager.id, nama: manager.name, role: manager.role, email, no_hp: '' });
    state.passwords[manager.id] = hashPassword(manager.password);
  }
  if (!state.data.users.length) throw new Error('Configure a manager account before initializing the database.');
  return state;
}

export function sessionUser(state: StoredState, token: string | undefined) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = state.sessions[tokenHash(token)];
  return session && session.expiresAt > Date.now()
    ? state.data.users.find((user) => user.id === session.userId) ?? null
    : null;
}
