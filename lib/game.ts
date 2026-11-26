import { byId, paperFor, site } from "./catalogue";

export const DAY = 86400000;
export const EPOCH = Date.parse("2026-11-26T00:00:00+08:00");
export const dayRound = (now = Date.now()) =>
  Math.floor((now - EPOCH) / DAY) + 1;
export const roundDate = (n: number) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(EPOCH + (n - 1) * DAY);
export type Turn = { guess: string | null; at: number };
export type Round = { turns: Turn[] };
export type Flag = { value: boolean; at: number };
export type Entry = { saved?: Flag; read?: Flag };
export type Progress = {
  version: 1;
  rounds: Record<string, Round>;
  shelf: Record<string, Entry>;
};
export const empty = (): Progress => ({ version: 1, rounds: {}, shelf: {} });

export function result(n: number, r?: Round) {
  const turns = r?.turns ?? [];
  const won =
    turns.length > 0 && turns[turns.length - 1].guess === paperFor(n).id;
  const shots = turns.length - Number(won);
  const done = won || shots === 6;
  const daily = done && dayRound(turns[turns.length - 1].at) === n;
  return { won, shots, done, daily };
}
export function play(
  p: Progress,
  n: number,
  id: string | null,
  at = Date.now(),
): Progress {
  if (
    !Number.isSafeInteger(n) ||
    n < 1 ||
    n > dayRound(at) ||
    (id !== null && !byId.has(id))
  )
    return p;
  const existing = p.rounds[n] ?? { turns: [] };
  if (
    result(n, existing).done ||
    (id && existing.turns.some((t) => t.guess === id))
  )
    return p;
  return {
    ...p,
    rounds: {
      ...p.rounds,
      [n]: { turns: [...existing.turns, { guess: id, at }] },
    },
  };
}
export function mark(
  p: Progress,
  id: string,
  field: keyof Entry,
  value: boolean,
  at = Date.now(),
): Progress {
  return {
    ...p,
    shelf: { ...p.shelf, [id]: { ...p.shelf[id], [field]: { value, at } } },
  };
}
function preferred(n: number, a: Round, b: Round) {
  const ar = result(n, a),
    br = result(n, b);
  if (ar.done !== br.done) return ar.done ? a : b;
  if (ar.done) {
    const diff = a.turns.at(-1)!.at - b.turns.at(-1)!.at;
    if (diff) return diff < 0 ? a : b;
  }
  if (a.turns.length !== b.turns.length)
    return a.turns.length > b.turns.length ? a : b;
  return JSON.stringify(a.turns) < JSON.stringify(b.turns) ? a : b;
}
export function merge(a: Progress, b: Progress): Progress {
  const out: Progress = {
    version: 1,
    rounds: { ...a.rounds },
    shelf: { ...a.shelf },
  };
  for (const [key, round] of Object.entries(b.rounds)) {
    out.rounds[key] = out.rounds[key]
      ? preferred(Number(key), out.rounds[key], round)
      : round;
  }
  for (const [id, entry] of Object.entries(b.shelf)) {
    const next = { ...out.shelf[id] };
    for (const field of ["saved", "read"] as const) {
      const old = next[field],
        incoming = entry[field];
      if (
        incoming &&
        (!old ||
          incoming.at > old.at ||
          (incoming.at === old.at && !incoming.value))
      )
        next[field] = incoming;
    }
    out.shelf[id] = next;
  }
  return out;
}
export function stats(p: Progress, today: number) {
  const bins = Array<number>(7).fill(0);
  let played = 0,
    won = 0,
    sum = 0,
    longest = 0,
    run = 0,
    lastWin = 0;
  for (const n of Object.keys(p.rounds)
    .map(Number)
    .sort((a, b) => a - b)) {
    const r = result(n, p.rounds[n]);
    if (!r.daily || n > today) continue;
    played++;
    bins[r.won ? r.shots : 6]++;
    if (r.won) {
      won++;
      sum += r.shots;
      run = n === lastWin + 1 ? run + 1 : 1;
      longest = Math.max(longest, run);
      lastWin = n;
    }
  }
  const lostToday =
    p.rounds[today] &&
    result(today, p.rounds[today]).done &&
    !result(today, p.rounds[today]).won;
  return {
    bins,
    played,
    won,
    longest,
    streak: lastWin >= today - 1 && !lostToday ? run : 0,
    rate: played ? Math.round((100 * won) / played) : 0,
    avg: won ? (sum / won).toFixed(1) : "0",
  };
}
export function shareText(n: number, r: Round) {
  const { won, shots, daily } = result(n, r);
  const cells = r.turns.map((t) => (t.guess === paperFor(n).id ? "✅" : "🥃"));
  return `zeroshotle #${String(n).padStart(2, "0")}${daily ? "" : " (practice)"} · ${won ? "Solved in " + shots + " shot" + (shots === 1 ? "" : "s") : "Closing time"}\n${[...cells, ...Array(6 - cells.length).fill("⬛")].join(" ")}\n${site.url}/?round=${n}`;
}
