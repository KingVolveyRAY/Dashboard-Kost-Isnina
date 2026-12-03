import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { checkPassword, ManagerSetupError, sessionUser, tokenHash } from './auth.ts';
import { loginSchema, lookupSchema, mutationSchema } from './commands.ts';
import { applyCommand, RequestError, snapshot } from './domain.ts';
import type { Store } from './store.ts';

const cookieName = 'kost_session';
const sessionAge = 60 * 60 * 24 * 7;
const requestLimit = 768 * 1024;
const databaseErrors = new Map([
  ['28P01', { code: 'DATABASE_AUTH_FAILED', error: 'PostgreSQL menolak kredensial koneksi yang dipakai server.' }],
  ['3D000', { code: 'DATABASE_NOT_FOUND', error: 'Database tujuan di DATABASE_URL tidak ditemukan.' }],
  ['42501', { code: 'DATABASE_PERMISSION_DENIED', error: 'Pengguna database tidak memiliki izin yang diperlukan aplikasi.' }],
]);

type Request = IncomingMessage & { body?: unknown };

function reply(res: ServerResponse, status: number, body: object) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function cookie(value: string, maxAge: number, secure: boolean) {
  return cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (secure ? '; Secure' : '');
}

function token(req: Request) {
  return req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
}

async function body(req: Request): Promise<unknown> {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new RequestError(415, 'Gunakan permintaan JSON.');
  }
  const length = Number(req.headers['content-length']);
  if (length > requestLimit) throw new RequestError(413, 'Ukuran data melebihi batas.');
  if (req.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > requestLimit) throw new RequestError(413, 'Ukuran data melebihi batas.');
    return req.body;
  }
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const part of req) {
    const chunk = Buffer.from(part);
    size += chunk.length;
    if (size > requestLimit) throw new RequestError(413, 'Ukuran data melebihi batas.');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'Data JSON tidak valid.');
  }
}

function readOrigin(req: Request, secure: boolean, siteUrl?: string) {
  // Vercel routes by Host. Trust only a same-host browser origin on write requests.
  const base = (secure ? 'https://' : 'http://') + req.headers.host;
  const origin = req.headers.origin;
  if (req.headers['sec-fetch-site'] === 'cross-site' || (origin && origin !== base)) {
    throw new RequestError(403, 'Asal permintaan tidak diizinkan.');
  }
  return siteUrl ? new URL(siteUrl).origin : new URL(base).origin;
}

function rejectInvalid(success: unknown): asserts success {
  if (!success) throw new RequestError(400, 'Periksa kembali format dan isi kolom yang diisi.');
}

export function createHandler(store: Store, env: NodeJS.ProcessEnv, secure: boolean) {
  return async (req: Request, res: ServerResponse) => {
    try {
      const sessionToken = token(req);
      if (req.method === 'GET') {
        const state = await store.read();
        return reply(res, 200, { snapshot: snapshot(state, sessionUser(state, sessionToken), store.storage) });
      }
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        return reply(res, 405, { error: 'Metode tidak didukung.' });
      }
      const siteUrl = readOrigin(req, secure, env.KOST_PUBLIC_URL);
      const input = await body(req);
      if (!input || typeof input !== 'object' || !('op' in input)) {
        throw new RequestError(400, 'Permintaan tidak valid.');
      }
      const now = new Date();
      const time = now.getTime();

      if (input.op === 'login') {
        const result = loginSchema.safeParse(input);
        rejectInvalid(result.success);
        const { identifier, password } = result.data;
        const query = identifier.toLowerCase();
        const phone = /^[+()\d\s.-]+$/.test(query) ? query.replace(/\D/g, '').replace(/^0/, '62') : '';
        const loginKey = tokenHash(query.includes('@') ? query : phone || query);
        const tokenValue = randomBytes(32).toString('hex');
        const response = await store.write((state) => {
          for (const [key, failure] of Object.entries(state.loginFailures)) {
            if (failure.expiresAt <= time) delete state.loginFailures[key];
          }
          const failure = state.loginFailures[loginKey];
          if (failure?.count >= 8) return { error: 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.', status: 429 };
          const accounts = state.data.users.filter((item) => item.email === query || Boolean(phone && item.no_hp === phone));
          const account = accounts.length === 1 ? accounts[0] : undefined;
          const valid = checkPassword(password, account ? state.passwords[account.id] : undefined);
          if (!account || !valid) {
            state.loginFailures[loginKey] = { count: (failure?.count ?? 0) + 1, expiresAt: failure?.expiresAt ?? time + 900000 };
            return { error: 'Email, nomor WhatsApp, atau kata sandi tidak cocok.', status: 401 };
          }
          delete state.loginFailures[loginKey];
          if (sessionToken) delete state.sessions[tokenHash(sessionToken)];
          for (const [key, session] of Object.entries(state.sessions)) {
            if (session.expiresAt <= time) delete state.sessions[key];
          }
          state.sessions[tokenHash(tokenValue)] = { userId: account.id, expiresAt: time + sessionAge * 1000 };
          return { snapshot: snapshot(state, account, store.storage) };
        });
        if (response.status) return reply(res, response.status, { error: response.error });
        res.setHeader('Set-Cookie', cookie(tokenValue, sessionAge, secure));
        return reply(res, 200, response);
      }

      if (input.op === 'logout') {
        if (sessionToken) await store.write((state) => { delete state.sessions[tokenHash(sessionToken)]; });
        res.setHeader('Set-Cookie', cookie('', 0, secure));
        return reply(res, 200, {});
      }

      if (input.op === 'lookup') {
        const result = lookupSchema.safeParse(input);
        rejectInvalid(result.success);
        const state = await store.read();
        const record = state.data.pendingApprovals.find((item) => item.id === result.data.id && item.no_hp === result.data.phone);
        if (!record) throw new RequestError(404, 'Pengajuan tidak ditemukan. Periksa kode dan nomor WhatsApp.');
        return reply(res, 200, {
          application: { roomNumber: record.target_room_nomor, status: record.status, reason: record.alasan_penolakan },
        });
      }

      if (input.op === 'testEmail') {
        const state = await store.read();
        const user = sessionUser(state, sessionToken);
        if (!user || user.role === 'PENGHUNI') throw new RequestError(403, 'Aksi ini hanya tersedia untuk pengelola.');
        if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) throw new RequestError(503, 'Atur BREVO_API_KEY dan BREVO_SENDER_EMAIL di server.');
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          signal: AbortSignal.timeout(8000),
          headers: { 'content-type': 'application/json', 'api-key': env.BREVO_API_KEY },
          body: JSON.stringify({
            sender: { email: env.BREVO_SENDER_EMAIL },
            to: [{ email: user.email }],
            subject: 'Uji email Dashboard Kost Isnina',
            textContent: 'Email uji dari Dashboard Kost Isnina.',
          }),
        }).catch(() => undefined);
        if (!response?.ok) throw new RequestError(502, 'Brevo tidak menerima email uji. Periksa konfigurasi pengirim di server.');
        return reply(res, 200, {});
      }

      if (input.op !== 'mutate') throw new RequestError(400, 'Aksi tidak dikenal.');
      const result = mutationSchema.safeParse(input);
      rejectInvalid(result.success);
      const { requestId, command } = result.data;
      const response = await store.write((state) => {
        const user = sessionUser(state, sessionToken);
        if (!user && command.type !== 'application.create') throw new RequestError(401, 'Sesi berakhir. Silakan masuk kembali.');
        const key = (user?.id ?? 'public') + ':' + requestId;
        const previous = state.receipts[key];
        if (previous && previous.expiresAt > time) {
          return { applicationId: previous.applicationId, snapshot: snapshot(state, user, store.storage) };
        }
        const value = applyCommand(state, command, user, now, siteUrl);
        for (const [id, receipt] of Object.entries(state.receipts)) {
          if (receipt.expiresAt <= time) delete state.receipts[id];
        }
        state.receipts[key] = { ...value, expiresAt: time + 600000 };
        state.revision++;
        return { ...value, snapshot: snapshot(state, user, store.storage) };
      });
      return reply(res, 200, response);
    } catch (error) {
      if (error instanceof RequestError) return reply(res, error.status, { error: error.message });
      if (error instanceof ManagerSetupError) {
        return reply(res, 503, { code: 'MANAGER_SETUP_REQUIRED', error: error.message });
      }
      // Database errors can include credential or user data, so retain only their error code.
      const errorCode = (error as { code?: string })?.code;
      console.error('Kost API storage failure', error instanceof Error ? error.name : 'UnknownError', errorCode);
      return reply(res, 503, databaseErrors.get(errorCode ?? '') ?? {
        code: 'STORAGE_UNAVAILABLE',
        error: 'Penyimpanan belum dapat diakses. Coba lagi atau hubungi pengelola.',
      });
    }
  };
}
