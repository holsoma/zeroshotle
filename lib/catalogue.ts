import raw from "@/data/papers.json";
import schedules from "@/data/rotations.json";
import { z } from "zod";

export const paperSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    aliases: z.array(z.string()).min(1),
    initials: z.array(z.string()).min(1),
    domain: z.string(),
    coreConcept: z.string(),
    subfield: z.string(),
    year: z.number().int(),
    venue: z.string(),
    authors: z.array(z.string()).min(1),
    firstAuthor: z.string(),
    lastAuthor: z.string(),
    citationsLabel: z.string(),
    redactedAbstract: z.string(),
    tldr: z.string(),
    keyTakeaways: z.tuple([z.string(), z.string(), z.string()]),
    arxivUrl: z.url(),
    pdfUrl: z.url(),
  })
  .strict();
export type Paper = z.infer<typeof paperSchema>;
export const papers = raw as Paper[];
export const byId = new Map(papers.map((p) => [p.id, p]));
export function paperFor(round: number) {
  const schedule = schedules
    .slice()
    .reverse()
    .find((s) => s.from <= round);
  if (!schedule || !Number.isSafeInteger(round)) throw Error("Invalid round");
  return byId.get(
    schedule.papers[(round - schedule.from) % schedule.papers.length],
  )!;
}
export const site = {
  url: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://zeroshotle.vercel.app"
  ).replace(/\/+$/, ""),
  repo: "https://github.com/holsoma/zeroshotle",
};
