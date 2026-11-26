import test from "node:test";
import assert from "node:assert/strict";
import {
  EPOCH,
  DAY,
  dayRound,
  empty,
  play,
  result,
  stats,
  merge,
  mark,
  shareText,
  roundDate,
} from "../lib/game";
import { papers, paperSchema, paperFor } from "../lib/catalogue";
import { validate } from "../lib/validate";
test("midnight GMT+8 and the first repeat", () => {
  assert.equal(EPOCH, Date.parse("2026-11-25T16:00:00Z"));
  assert.equal(dayRound(EPOCH - 1), 0);
  assert.equal(dayRound(EPOCH), 1);
  assert.equal(dayRound(EPOCH + DAY - 1), 1);
  assert.equal(dayRound(EPOCH + DAY), 2);
  assert.equal(roundDate(61), "25 Jan 2027");
  assert.equal(paperFor(61).id, paperFor(1).id);
  assert.equal(paperFor(60).id, papers[59].id);
  assert.equal(paperFor(121).id, paperFor(1).id);
});
test("catalogue, all contributors and three takeaways", () => {
  assert.equal(papers.length, 60);
  assert.equal(new Set(papers.map((p) => p.id)).size, 60);
  for (const p of papers) {
    paperSchema.parse(p);
    assert.equal(p.firstAuthor, p.authors[0]);
    assert.equal(p.lastAuthor, p.authors.at(-1));
    assert.ok(p.redactedAbstract.includes("▧"));
    assert.ok(p.tldr.split(/(?<=\.)\s+/).length === 3, p.id);
  }
});
test("repeated guesses cost nothing, six misses finish", () => {
  let p = play(empty(), 1, paperFor(2).id, EPOCH);
  assert.equal(play(p, 1, paperFor(2).id, EPOCH), p);
  for (let i = 1; i < 6; i++) p = play(p, 1, null, EPOCH + i);
  assert.deepEqual(result(1, p.rounds[1]), {
    done: true,
    shots: 6,
    won: false,
    daily: true,
  });
  assert.equal(play(p, 1, paperFor(1).id, EPOCH + 10), p);
});
test("sixth attempt solve, archives, current and longest streak", () => {
  let p = empty();
  for (let i = 0; i < 5; i++) p = play(p, 1, null, EPOCH + i);
  p = play(p, 1, paperFor(1).id, EPOCH + 20);
  p = play(p, 2, paperFor(2).id, EPOCH + DAY);
  p = play(p, 3, paperFor(3).id, EPOCH + 4 * DAY);
  assert.equal(stats(p, 2).streak, 2);
  assert.equal(stats(p, 4).streak, 0);
  assert.equal(stats(p, 5).won, 2);
  assert.equal(stats(p, 5).avg, "2.5");
  assert.equal(stats(p, 5).longest, 2);
  assert.equal(stats(p, 5).bins[5], 1);
  const msg = shareText(1, p.rounds[1]);
  assert.match(msg, /Solved in 5 shots/);
  assert.ok(!msg.includes(paperFor(1).title));
  assert.match(shareText(3, p.rounds[3]), /practice/);
});
test("replays use separate round scores and a single bookmark", () => {
  const id = paperFor(1).id;
  let p = play(empty(), 1, id, EPOCH);
  p = mark(p, id, "saved", true, EPOCH);
  p = play(p, 61, id, EPOCH + 60 * DAY);
  assert.equal(Object.keys(p.rounds).length, 2);
  assert.equal(Object.keys(p.shelf).length, 1);
  assert.equal(stats(p, 61).won, 2);
  assert.deepEqual(validate(p, EPOCH + 60 * DAY), p);
});
test("sync retries, stale devices, conflicting finished rounds and read toggles", () => {
  const id = paperFor(1).id;
  const a = play(empty(), 1, id, EPOCH);
  let b = play(empty(), 1, null, EPOCH + 20);
  b = mark(b, id, "read", true, EPOCH + 30);
  const c = merge(a, b);
  assert.deepEqual(merge(c, b), c);
  assert.deepEqual(merge(b, a), c);
  const d = mark(c, id, "read", false, EPOCH + 40);
  assert.equal(merge(d, c).shelf[id].read?.value, false);
  const fork = play(b, 1, id, EPOCH + 50);
  assert.deepEqual(merge(a, fork).rounds[1], a.rounds[1]);
  assert.equal(
    validate(
      {
        version: 1,
        rounds: { "1": { turns: [{ guess: "bad", at: EPOCH }] } },
        shelf: {},
      },
      EPOCH,
    ),
    null,
  );
});
