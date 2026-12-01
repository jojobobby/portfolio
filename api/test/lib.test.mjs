import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateComment, clientIp, isAdmin, LIMITS } from '../lib.mjs';
import { parseDateText, collect, toPrune } from '../youtube.mjs';

const ok = { post: 'pvp-at-10-tps', name: ' Ralph ', body: 'Nice post', deviceId: 'abcdef12-3456', email: '' };

test('accepts a minimal comment and trims the name', () => {
  const r = validateComment(ok);
  assert.equal(r.ok, true);
  assert.equal(r.value.name, 'Ralph');
  assert.equal(r.value.email, null);
});
test('email is optional but must look like an email', () => {
  assert.equal(validateComment({ ...ok, email: 'A@B.co' }).value.email, 'a@b.co');
  assert.equal(validateComment({ ...ok, email: 'nope' }).ok, false);
});
test('rejects empty and over-long fields', () => {
  assert.equal(validateComment({ ...ok, name: '   ' }).ok, false);
  assert.equal(validateComment({ ...ok, body: '' }).ok, false);
  assert.equal(validateComment({ ...ok, name: 'x'.repeat(LIMITS.name + 1) }).ok, false);
  assert.equal(validateComment({ ...ok, body: 'x'.repeat(LIMITS.body + 1) }).ok, false);
});
test('rejects bad post slugs, device ids and parent ids', () => {
  assert.equal(validateComment({ ...ok, post: '../etc' }).ok, false);
  assert.equal(validateComment({ ...ok, deviceId: 'short' }).ok, false);
  assert.equal(validateComment({ ...ok, parentId: -3 }).ok, false);
  assert.equal(validateComment({ ...ok, parentId: 7 }).value.parentId, 7);
});
test('client ip is the last X-Forwarded-For entry (the one our ingress added)', () => {
  assert.equal(clientIp({ 'x-forwarded-for': '6.6.6.6, 203.0.113.9' }, '10.42.0.1'), '203.0.113.9');
  assert.equal(clientIp({}, '::ffff:198.51.100.4'), '198.51.100.4');
  assert.equal(clientIp({ 'x-forwarded-for': 'not-an-ip<script>' }, ''), null);
});

test('youtube date text becomes an ISO date', () => {
  assert.equal(parseDateText('Aug 19, 2023'), '2023-08-19');
  assert.equal(parseDateText('Premiered Jun 3, 2025'), '2025-06-03');
  assert.equal(parseDateText('Streamed live on Sep 28, 2026'), '2026-09-28');
  assert.equal(parseDateText('3 years ago'), null);
});
test('collect finds videos and the next-page token anywhere in the page data', () => {
  const page = { a: [{ richItemRenderer: { content: { videoRenderer: { videoId: 'abcdefghijk', title: { runs: [{ text: 'Hi' }] } } } } },
    { continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'T' } } } }] };
  const out = collect(page);
  assert.deepEqual(out.items, [{ id: 'abcdefghijk', title: 'Hi' }]);
  assert.equal(out.next, 'T');
});
test('prunes videos gone from the channel, never on a partial or short read', () => {
  const stored = ['a', 'b', 'c', 'd'];
  const items = (...ids) => ids.map((id) => ({ id, title: '' }));
  assert.deepEqual(toPrune(stored, { items: items('a', 'b', 'c', 'e'), complete: true }), ['d']);
  assert.deepEqual(toPrune(stored, { items: items('a', 'b', 'c'), complete: false }), []);
  assert.deepEqual(toPrune(stored, { items: [], complete: true }), []);
  assert.deepEqual(toPrune(stored, { items: items('a'), complete: true }), []);
});
test('strips control and invisible characters but keeps newlines', () => {
  const flip = String.fromCharCode(0x202e);
  const zw = String.fromCharCode(0x200b);
  const r = validateComment({ ...ok, name: `Ra${flip}lph${zw}`, body: `one\r\n\n\n\ntwo\u0007` });
  assert.equal(r.value.name, 'Ralph');
  assert.equal(r.value.body, 'one\n\ntwo');
  assert.equal(validateComment({ ...ok, name: flip + zw }).ok, false);
});
test('admin check needs the exact bearer token', () => {
  assert.equal(isAdmin('Bearer s3cret', 's3cret'), true);
  assert.equal(isAdmin('Bearer s3cre', 's3cret'), false);
  assert.equal(isAdmin(undefined, 's3cret'), false);
  assert.equal(isAdmin('Bearer ', ''), false);
});
