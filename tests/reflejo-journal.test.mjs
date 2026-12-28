import test from "node:test";
import assert from "node:assert/strict";
import {
  DIMENSIONS, emptyDraft, hasText, journalStorageKey, parseJournal,
  serializeJournal, upsertEntry, exportText, draftFromEntry,
} from "../src/lib/reflejo-journal.ts";

const t1 = "2026-12-28T10:00:00.000Z";
const t2 = "2026-12-29T10:00:00.000Z";
const t3 = "2026-12-30T10:00:00.000Z";

test("five dimensions and empty drafts are independent", () => {
  assert.deepEqual(DIMENSIONS.map(d => d.name), ["Espíritu", "Aire", "Agua", "Fuego", "Tierra"]);
  const a = emptyDraft();
  const b = emptyDraft();
  assert.equal(hasText(a), false);
  a.answers.agua = "Texto ficticio";
  assert.equal(hasText(a), true);
  assert.equal(hasText(b), false);
  assert.throws(() => upsertEntry([], b, "a", t1));
});

test("profile storage keys isolate data and reject unsafe input", () => {
  assert.notEqual(journalStorageKey(), journalStorageKey("demo-tarot"));
  assert.notEqual(journalStorageKey("demo-tarot"), journalStorageKey("demo-astrologia"));
  assert.throws(() => journalStorageKey("name@example.com"));
  assert.throws(() => journalStorageKey(""));
});

test("chronological history preserves creation timestamp while editing", () => {
  const draft = { ...emptyDraft(), situation: "Una situación ficticia" };
  let records = upsertEntry([], draft, "a", t1);
  records = upsertEntry(records, draft, "b", t2);
  records = upsertEntry(records, { ...draft, situation: "Corrección ficticia" }, "a", t3);
  assert.deepEqual(records.map(e => e.id), ["b", "a"]);
  assert.equal(records[1].updatedAt, t3);
  assert.equal(records[1].createdAt, t1);
  assert.equal(draftFromEntry(records[1]).situation, "Corrección ficticia");
  assert.deepEqual(parseJournal(serializeJournal(records)), records);
  assert.match(exportText(records), /Corrección ficticia/);
});

test("bad storage is never treated as empty and unknown schema is rejected", () => {
  assert.deepEqual(parseJournal(null), []);
  for (const raw of ["", "not-json", "{}", '{"version":2,"entries":[]}', '{"version":1,"entries":[{}]}']) {
    assert.throws(() => parseJournal(raw));
  }
  const created = upsertEntry([], { ...emptyDraft(), situation: "Ejemplo" }, "a", t1);
  assert.throws(() => parseJournal(serializeJournal([...created, ...created])));
});
