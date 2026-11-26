import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { saveProgress } from "../lib/db";
import { dayRound, empty, EPOCH, DAY, play, mark } from "../lib/game";
import { paperFor } from "../lib/catalogue";

test("migrated PostgreSQL persists retries, merges simultaneous device saves and isolates GitHub accounts", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(await readFile("db/001_progress.sql", "utf8"));
    const db = drizzle(pg);
    const first = paperFor(1).id,
      second = paperFor(2).id;
    const guest = play(empty(), 1, first, EPOCH);
    await saveProgress(db, "account-A", guest);
    await saveProgress(db, "account-A", guest);
    await Promise.all([
      saveProgress(
        db,
        "account-A",
        mark(guest, first, "saved", true, EPOCH + DAY),
      ),
      saveProgress(db, "account-A", play(empty(), 2, second, EPOCH + DAY)),
    ]);
    const synced = await saveProgress(db, "account-A", empty());
    assert.deepEqual(Object.keys(synced.rounds), ["1", "2"]);
    assert.equal(synced.rounds[dayRound(EPOCH)].turns.length, 1);
    assert.equal(synced.shelf[first].saved?.value, true);
    assert.deepEqual(await saveProgress(db, "account-B", empty()), empty());
    const read = await saveProgress(
      db,
      "account-A",
      mark(empty(), first, "read", true, EPOCH + 2 * DAY),
    );
    assert.equal(read.shelf[first].read?.value, true);
    assert.equal(read.shelf[first].saved?.value, true);
  } finally {
    await pg.close();
  }
});
