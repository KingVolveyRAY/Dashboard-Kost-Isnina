import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { seedState } from '../server/auth.ts';
import { createHandler } from '../server/handler.ts';
import { postgresStore } from '../server/postgres.ts';
import { sqliteStore } from '../server/sqlite.ts';
import type { Command } from '../server/commands.ts';
import type { Snapshot } from '../src/types/sync.ts';

type Result = {
  status: number;
  cookie: string | null;
  body: { snapshot?: Snapshot; applicationId?: string; application?: { status: string; reason?: string }; error?: string };
};

test('API melaporkan setup akun pengelola yang belum lengkap', async (t) => {
  const server = createServer(createHandler({
    storage: 'postgres',
    read: async () => seedState({}),
    write: async (change) => change(seedState({})),
  }, {}, true));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const address = server.address();
  assert(address && typeof address === 'object');

  const response = await fetch('http://127.0.0.1:' + address.port + '/api/kost');
  assert.equal(response.status, 503);
  const body = await response.json();
  assert.equal(body.code, 'MANAGER_SETUP_REQUIRED');
  assert.match(body.error, /KOST_ADMIN_EMAIL dan KOST_ADMIN_PASSWORD/);
});

test('aplikasi, laporan, dan data kamar konsisten di sesi yang terpisah', async (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'kost-tests-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const env = {
    KOST_ADMIN_EMAIL: 'admin@example.test',
    KOST_ADMIN_PASSWORD: 'Test.Local.Only.2026',
    KOST_OWNER_EMAIL: 'owner@example.test',
    KOST_OWNER_PASSWORD: 'Test.Owner.Only.2026',
  };
  const db = join(temp, 'kost.sqlite');
  // A supplied PostgreSQL URL is for an empty, disposable test database.
  const testDatabase = process.env.KOST_TEST_DATABASE_URL;
  const openStore = () => testDatabase
    ? postgresStore(testDatabase, () => seedState(env))
    : sqliteStore(db, () => seedState(env));

  const store = openStore();
  const server = createServer(createHandler(store, env, false));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const address = server.address();
  assert(address && typeof address === 'object');
  const origin = 'http://127.0.0.1:' + address.port;

  async function request(body?: object, cookie?: string, headers?: HeadersInit): Promise<Result> {
    const res = await fetch(origin + '/api/kost', {
      method: body ? 'POST' : 'GET',
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0] ?? null, body: await res.json() };
  }

  const mutate = (command: Command, cookie?: string, requestId = randomUUID()) => request({ op: 'mutate', requestId, command }, cookie);
  async function login(identifier: string, password: string) {
    const result = await request({ op: 'login', identifier, password });
    assert.equal(result.status, 200);
    assert(result.cookie);
    return result.cookie;
  }
  async function get(cookie?: string) {
    const res = await request(undefined, cookie);
    assert.equal(res.status, 200);
    assert(res.body.snapshot);
    return res.body.snapshot;
  }

  const guest = await get();
  assert.equal(guest.data.rooms.length, 58);
  assert.equal(guest.data.users.length, 0);
  assert.equal(guest.data.residents.length, 0);
  assert.equal((await request({ op: 'login', identifier: env.KOST_ADMIN_EMAIL, password: 'wrong-password' })).status, 401);
  assert.equal((await request({ op: 'login', identifier: env.KOST_ADMIN_EMAIL, password: env.KOST_ADMIN_PASSWORD }, undefined,
    { origin: 'https://another.example.test' })).status, 403);
  const admin = await login(env.KOST_ADMIN_EMAIL, env.KOST_ADMIN_PASSWORD);
  const owner = await login(env.KOST_OWNER_EMAIL, env.KOST_OWNER_PASSWORD);

  const residentPassword = 'Applicant.Local.2026';
  async function apply(name: string, room: string, suffix: string) {
    const phone = '628000001' + suffix;
    const email = suffix + '@example.test';
    const command: Command = { type: 'application.create', data: {
      nama: name, email, no_hp: phone, jenis_kelamin: 'L', kampus_jurusan: 'Test',
      target_room_id: room, tipe: 'UTAMA', jenis_hunian: 'MENGHUNI', password: residentPassword,
    } };
    const requestId = randomUUID();
    const result = await mutate(command, undefined, requestId);
    assert.equal(result.status, 200);
    assert(result.body.applicationId);
    assert.equal(await mutate(command, undefined, requestId).then((value) => value.body.applicationId), result.body.applicationId);
    const id = result.body.applicationId;
    assert.equal((await request({ op: 'lookup', id, phone })).body.application?.status, 'PENDING');
    assert.equal((await request({ op: 'lookup', id, phone: '628000004444' })).status, 404);
    return { id, email, phone };
  }

  const first = await apply('Penghuni Satu', 'rm_01', '11');
  const second = await apply('Penghuni Dua', 'rm_02', '12');
  const rejected = await apply('Pengajuan Ditolak', 'rm_04', '14');
  const pending = await get(owner);
  assert.equal(pending.data.pendingApprovals.length, 3);
  assert(!JSON.stringify(pending).includes(residentPassword));
  const approvals = await Promise.all([
    mutate({ type: 'application.approve', id: first.id }, admin),
    mutate({ type: 'application.approve', id: first.id }, owner),
  ]);
  assert.deepEqual(approvals.map((item) => item.status).sort(), [200, 409]);
  assert.equal((await mutate({ type: 'application.approve', id: second.id }, owner)).status, 200);
  assert.equal((await mutate({ type: 'application.reject', id: rejected.id, reason: 'Konfirmasi ke pengelola' }, owner)).status, 200);
  assert.equal((await request({ op: 'lookup', id: rejected.id, phone: rejected.phone })).body.application?.reason, 'Konfirmasi ke pengelola');
  assert.equal((await request({ op: 'lookup', id: first.id, phone: first.phone })).body.application?.status, 'DISETUJUI');
  assert.equal((await get(owner)).occupiedSeats.rm_01, 1);
  const tenant = await login(first.email, residentPassword);
  const neighbor = await login(second.phone, residentPassword);
  assert.equal((await get(tenant)).user?.kamar_nomor, '01');
  assert.equal((await get(tenant)).data.residents.length, 1);
  assert.equal((await mutate({ type: 'wifi.create', zoneId: 'AB_LT2', kind: 'LAMBAT', description: 'Di luar zona' }, tenant)).status, 403);

  const wifi: Command = { type: 'wifi.create', zoneId: 'AB_LT1', kind: 'LAMBAT', description: 'Router lambat' };
  const wifiResults = await Promise.all([mutate(wifi, tenant), mutate(wifi, neighbor)]);
  assert.deepEqual(wifiResults.map((item) => item.status).sort(), [200, 409]);
  const wifiReport = (await get(admin)).data.wifiReports[0];
  const supporter = wifiReport.reporter_id === first.id ? neighbor : tenant;
  const support = await Promise.all([
    mutate({ type: 'wifi.support', id: wifiReport.id }, supporter),
    mutate({ type: 'wifi.support', id: wifiReport.id }, supporter),
  ]);
  assert.deepEqual(support.map((item) => item.status).sort(), [200, 409]);
  assert.equal((await get(owner)).data.wifiReports[0].dukungan_count, 1);
  assert.equal((await mutate({ type: 'wifi.status', id: wifiReport.id, status: 'SELESAI' }, tenant)).status, 403);
  assert.equal((await mutate({ type: 'wifi.status', id: wifiReport.id, status: 'SELESAI', expected: wifiReport.updated_at }, admin)).status, 200);
  assert.equal((await get(tenant)).data.wifiReports[0].status, 'SELESAI');

  const damage: Command = { type: 'damage.create', report: {
    lokasi_tipe: 'KAMAR', room_id: 'rm_01', block_code: 'AB', lokasi_detail: 'Dekat pintu',
    kategori: 'Kunci pintu', deskripsi: 'Kunci macet', urgensi: 'SEDANG',
  } };
  assert.equal((await mutate(damage, neighbor)).status, 403);
  assert.equal((await mutate(damage, tenant)).status, 200);
  assert.equal((await mutate(damage, tenant)).status, 409);
  const damaged = (await get(admin)).data.damageReports[0];
  assert.equal(damaged.room_nomor, '01');
  assert.equal((await get(neighbor)).data.damageReports.length, 0);
  assert.equal((await mutate({ type: 'damage.status', id: damaged.id, status: 'DIJADWALKAN' }, admin)).status, 409);
  assert.equal((await mutate({ type: 'damage.status', id: damaged.id, status: 'DIJADWALKAN',
    values: { jadwal_perbaikan: '2026-12-05', biaya: 0 } }, admin)).status, 200);
  assert.equal((await mutate({ type: 'damage.status', id: damaged.id, status: 'DITOLAK', expected: damaged.updated_at }, owner)).status, 409);
  assert.equal((await mutate({ type: 'damage.status', id: damaged.id, status: 'SELESAI' }, admin)).status, 200);
  const closed = (await get(tenant)).data.damageReports[0];
  assert.equal(closed.biaya, 0);
  assert(closed.resolved_at);
  assert.deepEqual(new Set((await get(owner)).data.notificationLogs.map((item) => item.status)), new Set(['ANTRI']));

  assert.equal((await mutate({ type: 'room.save', id: 'rm_01', values: { nomor_meter_listrik: '10123456789' } }, tenant)).status, 200);
  assert.equal((await get(neighbor)).data.rooms.find((room) => room.id === 'rm_01')?.nomor_meter_listrik, undefined);
  assert.equal((await mutate({ type: 'room.save', id: 'rm_02', values: { nomor_meter_listrik: '10123456789' } }, tenant)).status, 403);
  const record = (await get(admin)).data.residents.find((item) => item.user_id === first.id);
  assert(record);
  assert.equal((await mutate({ type: 'resident.move', id: record.id, roomId: 'rm_03' }, admin)).status, 200);
  assert.equal((await get(tenant)).user?.kamar_nomor, '03');
  assert.equal((await mutate({ type: 'resident.checkout', id: record.id }, admin)).status, 200);
  assert.equal((await get(tenant)).user?.kamar_nomor, undefined);

  const secondConnection = await openStore().read();
  assert.equal(secondConnection.data.damageReports[0].status, 'SELESAI');
  assert.equal(secondConnection.data.wifiReports[0].dukungan_count, 1);
  assert.equal((await request({ op: 'logout' }, tenant)).status, 200);
  assert.equal((await get(tenant)).user, null);
});
