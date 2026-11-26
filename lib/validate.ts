import { z } from "zod";
import { byId } from "./catalogue";
import { dayRound, EPOCH, empty, play, type Progress } from "./game";
const stamp = z.number().int().min(EPOCH);
const flag = z.object({ value: z.boolean(), at: stamp });
const stored = z.object({
  version: z.literal(1),
  rounds: z.record(
    z.string().regex(/^[1-9]\d*$/),
    z.object({
      turns: z
        .array(z.object({ guess: z.string().nullable(), at: stamp }))
        .max(6),
    }),
  ),
  shelf: z.record(
    z.string(),
    z.object({ saved: flag.optional(), read: flag.optional() }),
  ),
});
export function validate(input: unknown, now = Date.now()): Progress | null {
  const parsed = stored.safeParse(input);
  if (!parsed.success) return null;
  let checked = empty();
  for (const [key, r] of Object.entries(parsed.data.rounds)) {
    const n = Number(key);
    if (!Number.isSafeInteger(n) || n > dayRound(now)) return null;
    for (const t of r.turns) {
      const prev = checked.rounds[n]?.turns.at(-1);
      if (t.at > now + 60000 || (prev && prev.at > t.at)) return null;
      const next = play(checked, n, t.guess, t.at);
      if (next === checked) return null;
      checked = next;
    }
  }
  for (const [id, e] of Object.entries(parsed.data.shelf)) {
    if (!byId.has(id) || [e.saved, e.read].some((f) => f && f.at > now + 60000))
      return null;
  }
  return { ...checked, shelf: parsed.data.shelf };
}
