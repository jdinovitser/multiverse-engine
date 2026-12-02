/**
 * Storage interface for creative work.
 *
 * The engine only defines what a saved creation looks like and how a store must
 * behave. Browser storage, an HTTP API or a file are adapters that live in the
 * application that owns them. Imports only `./core`.
 */
import { invalid, valid, type Validation } from './core';

export type LinkRelation = 'derived-from' | 'part-of' | 'features' | 'continues';
export interface RecordLink { relation: LinkRelation; targetId: string }

/** One saved creation, independent of which application made it. */
export interface CreativeRecord<Payload = unknown> {
  id: string;
  /** Owning application id, for example `what-if`, `make-it-weird` or `comic-lab`. */
  app: string;
  /** What this is within the application, for example `world`, `experiment`, `comic`. */
  kind: string;
  title: string;
  /** Version of the payload format, owned by the application. */
  schemaVersion: number;
  /** Starts at 1 and grows by 1 on every successful write. */
  revision: number;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  links: RecordLink[];
  /** JSON-serializable application data. */
  payload: Payload;
}

/** What a caller supplies when saving. The store assigns `revision` and `updatedAt`. */
export type RecordDraft<Payload = unknown> = Omit<CreativeRecord<Payload>, 'revision' | 'updatedAt'>;

export interface RecordQuery {
  app?: string;
  kind?: string;
  favorite?: boolean;
  /** Case-insensitive match on the title. */
  text?: string;
  limit?: number;
}

export type StoreErrorCode = 'conflict' | 'not-found' | 'invalid-record' | 'not-supported' | 'storage-failed';
export class StoreError extends Error {
  constructor(readonly code: StoreErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'StoreError';
  }
}

/**
 * Contract for every store.
 * - `list` returns newest `updatedAt` first.
 * - `put(draft, null)` creates and fails with `conflict` if the id exists.
 * - `put(draft, n)` replaces revision n and fails with `conflict` if the stored revision differs.
 * - `remove(id, n)` follows the same revision rule and fails with `not-found` for an unknown id.
 * - A read-only adapter implements `list` and `get` and rejects writes with `not-supported`.
 * - A failed write must leave the stored data unchanged and must say so.
 */
export interface RecordStore {
  list(query?: RecordQuery): Promise<CreativeRecord[]>;
  get(id: string): Promise<CreativeRecord | undefined>;
  put(draft: RecordDraft, expectedRevision: number | null): Promise<CreativeRecord>;
  remove(id: string, expectedRevision: number): Promise<void>;
}

const isoDate = (value: unknown) => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const RELATIONS: readonly LinkRelation[] = ['derived-from', 'part-of', 'features', 'continues'];

/** Check untrusted data (for example one stored entry). Never throws. */
export function validateRecord(raw: unknown): Validation<CreativeRecord> {
  if (!raw || typeof raw !== 'object') return invalid('A record must be an object.');
  const r = raw as Partial<CreativeRecord>;
  for (const key of ['id', 'app', 'kind', 'title'] as const) if (typeof r[key] !== 'string' || !r[key]) return invalid(`A record needs a non-empty "${key}".`);
  if (!Number.isInteger(r.schemaVersion) || r.schemaVersion! < 1) return invalid('A record needs a positive integer schemaVersion.');
  if (!Number.isInteger(r.revision) || r.revision! < 1) return invalid('A record needs a positive integer revision.');
  if (typeof r.favorite !== 'boolean') return invalid('A record needs a favorite flag.');
  if (!isoDate(r.createdAt) || !isoDate(r.updatedAt)) return invalid('A record needs valid createdAt and updatedAt dates.');
  if (!Array.isArray(r.links) || !r.links.every(l => l && typeof l.targetId === 'string' && RELATIONS.includes(l.relation))) return invalid('A record has an invalid link.');
  if (r.payload === undefined) return invalid('A record needs a payload.');
  try {
    JSON.stringify(r.payload, (_key, item: unknown) => {
      if (typeof item === 'undefined' || typeof item === 'function' || typeof item === 'symbol'
        || (typeof item === 'number' && !Number.isFinite(item))) {
        throw new TypeError('A payload contains a value that JSON would discard or coerce.');
      }
      return item;
    });
  } catch { return invalid('A record payload must be JSON-serializable.'); }
  return valid(r as CreativeRecord);
}

const matches = (record: CreativeRecord, query: RecordQuery) =>
  (query.app === undefined || record.app === query.app)
  && (query.kind === undefined || record.kind === query.kind)
  && (query.favorite === undefined || record.favorite === query.favorite)
  && (query.text === undefined || record.title.toLowerCase().includes(query.text.toLowerCase()));

/** Newest first, then apply the query. Shared by adapters so ordering is consistent. */
export function queryRecords(records: readonly CreativeRecord[], query: RecordQuery = {}): CreativeRecord[] {
  const found = records.filter(record => matches(record, query)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  return query.limit === undefined ? found : found.slice(0, Math.max(0, query.limit));
}

/** Reference store. Useful for tests, previews and as a template for adapters. */
export function createMemoryStore(options: { now?: () => string } = {}): RecordStore {
  const now = options.now ?? (() => new Date().toISOString());
  const records = new Map<string, CreativeRecord>();
  const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
  return {
    async list(query) { return clone(queryRecords([...records.values()], query)); },
    async get(id) { const found = records.get(id); return found ? clone(found) : undefined; },
    async put(draft, expectedRevision) {
      const current = records.get(draft.id);
      if (expectedRevision === null && current) throw new StoreError('conflict', `"${draft.id}" already exists. Nothing was changed.`);
      if (expectedRevision !== null && !current) throw new StoreError('not-found', `"${draft.id}" does not exist. Nothing was changed.`);
      if (current && current.revision !== expectedRevision) throw new StoreError('conflict', `"${draft.id}" changed elsewhere (revision ${current.revision}, expected ${expectedRevision}). Nothing was changed.`);
      const candidate = { ...draft, revision: (current?.revision ?? 0) + 1, updatedAt: now() };
      const checked = validateRecord(candidate);
      if (!checked.ok) throw new StoreError('invalid-record', `${checked.error} Nothing was changed.`);
      const saved = clone(candidate);
      records.set(saved.id, saved);
      return clone(saved);
    },
    async remove(id, expectedRevision) {
      const current = records.get(id);
      if (!current) throw new StoreError('not-found', `"${id}" does not exist.`);
      if (current.revision !== expectedRevision) throw new StoreError('conflict', `"${id}" changed elsewhere. Nothing was removed.`);
      records.delete(id);
    },
  };
}

const sampleDraft = (id: string, overrides: Partial<RecordDraft> = {}): RecordDraft => ({
  id, app: 'contract-test', kind: 'sample', title: `Sample ${id}`, schemaVersion: 1, favorite: false,
  createdAt: '2026-01-01T00:00:00.000Z', links: [], payload: { note: id }, ...overrides,
});

/**
 * Checks a writable store against the contract. It returns a list of failures, so it
 * works with any test runner. An empty list means the store conforms.
 * `factory` must return a new, empty store each time.
 */
export async function checkRecordStoreContract(factory: () => RecordStore | Promise<RecordStore>): Promise<string[]> {
  const failures: string[] = [];
  const check = async (name: string, body: (store: RecordStore) => Promise<void>) => {
    try { await body(await factory()); } catch (error) { failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`); }
  };
  const expectCode = async (name: string, code: StoreErrorCode, action: () => Promise<unknown>) => {
    try { await action(); } catch (error) { if (error instanceof StoreError && error.code === code) return; throw new Error(`${name} threw ${String(error)} instead of ${code}`); }
    throw new Error(`${name} did not fail`);
  };
  const assert = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };

  await check('create assigns revision 1', async store => {
    const saved = await store.put(sampleDraft('a'), null);
    assert(saved.revision === 1, `revision was ${saved.revision}`);
    assert((await store.get('a'))?.payload !== undefined, 'get did not return the record');
  });
  await check('update increments the revision', async store => {
    await store.put(sampleDraft('a'), null);
    const next = await store.put(sampleDraft('a', { title: 'Changed' }), 1);
    assert(next.revision === 2 && next.title === 'Changed', 'update did not apply');
  });
  await check('create over an existing id conflicts', async store => {
    await store.put(sampleDraft('a'), null);
    await expectCode('second create', 'conflict', () => store.put(sampleDraft('a'), null));
  });
  await check('stale revision conflicts and changes nothing', async store => {
    await store.put(sampleDraft('a'), null);
    await store.put(sampleDraft('a', { title: 'Second' }), 1);
    await expectCode('stale put', 'conflict', () => store.put(sampleDraft('a', { title: 'Stale' }), 1));
    assert((await store.get('a'))?.title === 'Second', 'a rejected write changed the record');
  });
  await check('updating an unknown id is not-found', async store => {
    await expectCode('put unknown', 'not-found', () => store.put(sampleDraft('missing'), 3));
  });
  await check('remove follows the revision rule', async store => {
    await store.put(sampleDraft('a'), null);
    await expectCode('stale remove', 'conflict', () => store.remove('a', 9));
    await store.remove('a', 1);
    assert((await store.get('a')) === undefined, 'record was not removed');
    await expectCode('remove unknown', 'not-found', () => store.remove('a', 1));
  });
  await check('list filters and orders newest first', async store => {
    await store.put(sampleDraft('a', { app: 'one', favorite: true }), null);
    await new Promise(resolve => setTimeout(resolve, 3));
    await store.put(sampleDraft('b', { app: 'two', title: 'Findable' }), null);
    const all = await store.list();
    assert(all.map(r => r.id).join() === 'b,a', `order was ${all.map(r => r.id).join()}`);
    assert((await store.list({ app: 'one' })).length === 1, 'app filter failed');
    assert((await store.list({ favorite: true })).length === 1, 'favorite filter failed');
    assert((await store.list({ text: 'findable' })).length === 1, 'text filter failed');
    assert((await store.list({ limit: 1 })).length === 1, 'limit failed');
  });
  await check('returned records are copies', async store => {
    await store.put(sampleDraft('a'), null);
    const fetched = (await store.get('a'))!;
    (fetched.payload as { note: string }).note = 'tampered';
    assert(((await store.get('a'))!.payload as { note: string }).note === 'a', 'the store exposed its internal state');
  });
  return failures;
}
