import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { integer, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import { and, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { merge, type Progress } from "./game";

const players = pgTable("player_progress", {
  githubId: text("github_id").primaryKey(),
  revision: integer().notNull(),
  progress: jsonb().$type<Progress>().notNull(),
});
export async function synchronise(id: string, incoming: Progress) {
  const db = drizzle(neon(process.env.DATABASE_URL!));
  return saveProgress(db, id, incoming);
}

export async function saveProgress(
  db: PgDatabase<PgQueryResultHKT>,
  id: string,
  incoming: Progress,
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const [stored] = await db
      .select()
      .from(players)
      .where(eq(players.githubId, id));
    if (!stored) {
      const inserted = await db
        .insert(players)
        .values({ githubId: id, revision: 1, progress: incoming })
        .onConflictDoNothing()
        .returning();
      if (inserted.length) return incoming;
      continue;
    }
    const combined = merge(stored.progress, incoming);
    if (JSON.stringify(combined) === JSON.stringify(stored.progress))
      return stored.progress;
    const saved = await db
      .update(players)
      .set({ progress: combined, revision: stored.revision + 1 })
      .where(
        and(eq(players.githubId, id), eq(players.revision, stored.revision)),
      )
      .returning();
    if (saved.length) return combined;
  }
  throw Error("Please retry the sync");
}
