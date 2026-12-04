import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkRecordStoreContract, createMemoryStore, queryRecords, StoreError, validateRecord, type CreativeRecord, type RecordStore } from './persistence';

const record = (overrides: Partial<CreativeRecord> = {}): CreativeRecord => ({
  id: 'r1', app: 'what-if', kind: 'world', title: 'A world', schemaVersion: 1, revision: 1, favorite: false,
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z', links: [], payload: { a: 1 }, ...overrides,
});

describe('record store', () => {
  it('the memory store satisfies the shared contract', async () => {
    assert.deepEqual(await checkRecordStoreContract(() => createMemoryStore()), []);
  });

  it('the contract checker detects a store that ignores revisions', async () => {
    const sloppy = (): RecordStore => {
      const base = createMemoryStore();
      return { ...base, put: (draft, _expected) => base.put(draft, null).catch(() => base.get(draft.id).then(current => base.put(draft, current!.revision))) };
    };
    const failures = await checkRecordStoreContract(sloppy);
    assert.ok(failures.length > 0);
    assert.ok(failures.some(f => /conflict|stale/.test(f)));
  });

  it('assigns revisions and timestamps itself and ignores caller-supplied values', async () => {
    let tick = 0;
    const store = createMemoryStore({ now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++)).toISOString() });
    const { revision: _r, updatedAt: _u, ...draft } = record();
    const saved = await store.put({ ...draft, revision: 99, updatedAt: 'x' } as never, null);
    assert.equal(saved.revision, 1);
    assert.equal(saved.updatedAt, '2026-01-01T00:00:00.000Z');
    const again = await store.put(draft, 1);
    assert.equal(again.revision, 2);
    assert.equal(again.updatedAt, '2026-01-01T00:00:01.000Z');
  });

  it('rejects invalid records and leaves the store unchanged', async () => {
    const store = createMemoryStore();
    const { revision: _r, updatedAt: _u, ...draft } = record();
    await assert.rejects(store.put({ ...draft, title: '' }, null), (e: unknown) => e instanceof StoreError && e.code === 'invalid-record');
    await assert.rejects(store.put({ ...draft, payload: undefined }, null), (e: unknown) => e instanceof StoreError && e.code === 'invalid-record');
    assert.deepEqual(await store.list(), []);
  });

  it('validates untrusted records without throwing', () => {
    assert.equal(validateRecord(record()).ok, true);
    for (const bad of [null, 5, {}, record({ id: '' }), record({ schemaVersion: 0 }), record({ revision: 1.5 }), record({ createdAt: 'nope' }),
      record({ links: [{ relation: 'owns' as never, targetId: 'x' }] }), record({ favorite: 'yes' as never }), record({ payload: 10n as never })]) {
      assert.equal(validateRecord(bad).ok, false);
    }
  });

  it('rejects payloads that JSON would silently discard or coerce', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    for (const payload of [() => 1, Symbol('value'), NaN, Infinity, { value: undefined }, [undefined], { value: () => 1 }, circular, 10n]) {
      assert.equal(validateRecord(record({ payload })).ok, false);
    }
    assert.equal(validateRecord(record({ payload: null })).ok, true);
  });

  it('returns coded invalid-record errors without changing existing data for non-JSON writes', async () => {
    const store = createMemoryStore();
    const { revision: _r, updatedAt: _u, ...draft } = record();
    const original = await store.put(draft, null);
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    for (const payload of [circular, 10n, () => 1, { value: NaN }, { value: undefined }]) {
      await assert.rejects(store.put({ ...draft, payload }, 1), (e: unknown) => e instanceof StoreError && e.code === 'invalid-record');
      assert.deepEqual(await store.get(draft.id), original);
      await assert.rejects(store.put({ ...draft, id: 'invalid-new-record', payload }, null), (e: unknown) => e instanceof StoreError && e.code === 'invalid-record');
      assert.equal(await store.get('invalid-new-record'), undefined);
    }
    const mutable = { ...draft, payload: { note: 'original' } };
    const saved = await store.put(mutable, 1);
    mutable.payload.note = 'tampered';
    assert.deepEqual(await store.get(draft.id), saved);
  });

  it('queries by app, kind, favorite and title, newest first, with a limit', () => {
    const list = [
      record({ id: 'a', app: 'what-if', updatedAt: '2026-01-01T00:00:00.000Z' }),
      record({ id: 'b', app: 'comic-lab', kind: 'comic', title: 'Moon Heist', favorite: true, updatedAt: '2026-01-03T00:00:00.000Z' }),
      record({ id: 'c', app: 'what-if', updatedAt: '2026-01-02T00:00:00.000Z' }),
    ];
    assert.deepEqual(queryRecords(list).map(r => r.id), ['b', 'c', 'a']);
    assert.deepEqual(queryRecords(list, { app: 'what-if' }).map(r => r.id), ['c', 'a']);
    assert.deepEqual(queryRecords(list, { kind: 'comic' }).map(r => r.id), ['b']);
    assert.deepEqual(queryRecords(list, { favorite: true, text: 'moon' }).map(r => r.id), ['b']);
    assert.deepEqual(queryRecords(list, { limit: 1 }).map(r => r.id), ['b']);
    assert.deepEqual(queryRecords(list, { limit: 0 }), []);
  });
});
