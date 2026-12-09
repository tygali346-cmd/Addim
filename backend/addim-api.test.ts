import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import test from 'node:test';
import { createApi, projectTokenSubject } from './addim-api';

const origin = 'https://addim.vercel.app';
const credentials = {
  NODE_ENV: 'production',
  ADDIM_FIREBASE_AUTH_API_KEY: 'unused-mock-only',
  GEMINI_API_KEY: 'unused-mock-only',
};
const bothEnabled = { ...credentials, ADDIM_ENABLE_GEMINI: 'true', ADDIM_ENABLE_TTS: 'true' };

async function fixture(options: { enabled?: boolean; answer?: string } = {}) {
  let providerCalls = 0;
  let authCalls = 0;
  const inputs: Array<{ value: string; locale: string }> = [];
  let now = 1_800_000_000_000;
  const app = createApi(options.enabled ? bothEnabled : credentials, {
    now: () => now,
    tokenEligible: token => token === 'fixture-session' || token === 'fixture-rejected',
    verifyToken: async token => { authCalls++; return token === 'fixture-session' ? 'fixture-user' : null; },
    answer: async (value, locale) => {
      providerCalls++;
      inputs.push({ value, locale });
      return options.answer ?? JSON.stringify({ text: 'Open the map.' });
    },
    speak: async (value, locale) => {
      providerCalls++;
      inputs.push({ value, locale });
      return Buffer.from('sample audio bytes');
    },
  });
  const server = await new Promise<Server>((resolve, reject) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
    listening.on('error', reject);
  });
  const address = server.address();
  assert(address && typeof address !== 'string');
  const url = `http://127.0.0.1:${address.port}`;
  return {
    url,
    call: (path: string, init?: RequestInit) => fetch(url + path, init),
    post: (path: string, body: object | string, headers: Record<string, string> = {}) => fetch(url + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, Authorization: 'Bearer fixture-session', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    inputs, stats: () => ({ providerCalls, authCalls }),
    tick: () => { now += 60_000; },
    close: () => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())),
  };
}

test('model and speech default off; diagnostics are absent', async () => {
  const f = await fixture();
  try {
    assert.equal((await f.post('/api/gemini', { prompt: 'Map guide' })).status, 503);
    assert.equal((await f.post('/api/tts', { text: 'Map guide' })).status, 503);
    assert.equal((await f.call('/api/gemini-diagnostics')).status, 404);
    assert.deepEqual(f.stats(), { providerCalls: 0, authCalls: 0 });
  } finally { await f.close(); }
});

test('CORS preflight allows only the canonical origin and POST', async () => {
  const f = await fixture({ enabled: true });
  try {
    const good = await f.call('/api/tts', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } });
    assert.equal(good.status, 204);
    assert.equal(good.headers.get('Access-Control-Allow-Origin'), origin);
    assert.match(good.headers.get('Vary') ?? '', /Origin/i);
    const other = await f.post('/api/gemini', { prompt: 'Map guide' }, { Origin: 'https://unrelated.example' });
    assert.equal(other.status, 403);
    assert.equal(other.headers.get('Access-Control-Allow-Origin'), null);
    const old = await f.call('/api/tts');
    assert.equal(old.status, 405);
    assert.deepEqual(f.stats(), { providerCalls: 0, authCalls: 0 });
  } finally { await f.close(); }
});

test('requires a verified account and purpose-bounded JSON before paid work', async () => {
  const f = await fixture({ enabled: true });
  try {
    assert.equal((await f.post('/api/gemini', { prompt: 'Map guide' }, { Authorization: '' })).status, 401);
    assert.equal((await f.post('/api/gemini', { prompt: 'Map guide' }, { Authorization: 'Bearer fixture-rejected' })).status, 401);
    assert.equal((await f.post('/api/gemini', { prompt: 'Map guide', extra: 'unneeded data' })).status, 400);
    assert.equal((await f.post('/api/gemini', { prompt: 'a'.repeat(2401) })).status, 400);
    assert.equal((await f.post('/api/gemini', { prompt: 'a'.repeat(9000) })).status, 413);
    assert.equal((await f.post('/api/gemini', { prompt: 'Map', locale: 'unsupported' })).status, 400);
    assert.equal((await f.post('/api/gemini', { prompt: 'Map' }, { 'Content-Type': 'text/plain' })).status, 415);
    assert.deepEqual(f.stats(), { providerCalls: 0, authCalls: 1 });
    assert.equal(projectTokenSubject('not-a-token', 'example', Date.now()), null);
  } finally { await f.close(); }
});

test('passes bounded localized input; sends structured chat and private POST audio', async () => {
  const f = await fixture({ enabled: true });
  try {
    const chat = await f.post('/api/gemini', { prompt: '  Map guide  ', locale: 'en' });
    assert.equal(chat.status, 200);
    assert.deepEqual(await chat.json(), { text: 'Open the map.', tone: 'rəsmi', mood: 'Məlumat' });
    const speech = await f.post('/api/tts', { text: 'Map guide', locale: 'en' });
    assert.equal(speech.status, 200);
    assert.match(speech.headers.get('Content-Type') ?? '', /^audio\/mpeg/);
    assert.match(speech.headers.get('Cache-Control') ?? '', /no-store/);
    assert.deepEqual(f.inputs, [{ value: 'Map guide', locale: 'en' }, { value: 'Map guide', locale: 'en' }]);
  } finally { await f.close(); }
});

test('rejects other provider output and bounds per-user use across routes', async () => {
  const f = await fixture({ enabled: true, answer: 'invalid response' });
  try {
    const bad = await f.post('/api/gemini', { prompt: 'Map guide' });
    assert.equal(bad.status, 502);
    assert.deepEqual(await bad.json(), { error: 'invalid_provider_response' });
    for (let i = 0; i < 7; i++) {
      assert.equal((await f.post('/api/tts', { text: 'Map guide' })).status, 200);
    }
    const capped = await f.post('/api/tts', { text: 'Map guide' });
    assert.equal(capped.status, 429);
    assert.ok(Number(capped.headers.get('Retry-After')) > 0);
    assert.equal(f.stats().providerCalls, 8);
    f.tick();
    assert.equal((await f.post('/api/tts', { text: 'Map guide' })).status, 200);
  } finally { await f.close(); }
});
