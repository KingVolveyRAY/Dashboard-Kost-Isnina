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

export class ManagerSetupError extends Error {
  readonly name = 'ManagerSetupError';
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
      throw new ManagerSetupError('Isi email valid dan kata sandi 12–128 karakter untuk setiap akun pengelola yang dikonfigurasi.');
    }
    if (state.data.users.some((user) => user.email === email)) {
      throw new ManagerSetupError('Gunakan alamat email yang berbeda untuk admin dan pemilik.');
    }
    state.data.users.push({ id: manager.id, nama: manager.name, role: manager.role, email, no_hp: '' });
    state.passwords[manager.id] = hashPassword(manager.password);
  }
  if (!state.data.users.length) {
    throw new ManagerSetupError('Akun pengelola awal belum diatur. Isi KOST_ADMIN_EMAIL dan KOST_ADMIN_PASSWORD di lingkungan server.');
  }
  return state;
}

export function sessionUser(state: StoredState, token: string | undefined) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = state.sessions[tokenHash(token)];
  return session && session.expiresAt > Date.now()
    ? state.data.users.find((user) => user.id === session.userId) ?? null
    : null;
}
