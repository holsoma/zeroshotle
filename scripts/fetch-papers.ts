import { readFile, rename, writeFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";
import { paperSchema, type Paper } from "../lib/catalogue";
import { z } from "zod";

async function main() {
  const path = "data/papers.json";
  const catalogue = z
    .array(paperSchema)
    .parse(JSON.parse(await readFile(path, "utf8")));
  const args = process.argv.slice(2);
  const adding = args[0] === "--append";
  if (args.length && (!adding || args.length !== 2))
    throw Error(
      "Use npm run papers:check or npm run papers:check -- --append reviewed-paper.json",
    );
  const selected: Paper[] = adding
    ? [paperSchema.parse(JSON.parse(await readFile(args[1], "utf8")))]
    : catalogue;
  if (
    adding &&
    catalogue.some(
      (p) => p.id === selected[0].id || p.slug === selected[0].slug,
    )
  )
    throw Error("The paper ID or slug is already in the catalogue");
  const xml = new XMLParser({
    isArray: (name) => ["entry", "author"].includes(name),
  });
  const tidy = (s: string) => s.trim().replace(/\s+/g, " ");
  const fields = "externalIds,citationCount";
  for (let start = 0; start < selected.length; start += 60) {
    if (start) await new Promise((r) => setTimeout(r, 3100));
    const group = selected.slice(start, start + 60);
    const source = await fetch(
      "https://export.arxiv.org/api/query?" +
        new URLSearchParams({
          id_list: group.map((p) => p.id).join(","),
          max_results: String(group.length),
        }),
    );
    if (!source.ok) throw Error("arXiv returned " + source.status);
    const entries = xml.parse(await source.text()).feed.entry as {
      id: string;
      title: string;
      author: { name: string }[];
    }[];
    const citations = await fetch(
      "https://api.semanticscholar.org/graph/v1/paper/batch?fields=" + fields,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: group.map((p) => "ARXIV:" + p.id) }),
      },
    );
    if (!citations.ok)
      throw Error(
        "Semantic Scholar returned " + citations.status + ". Retry later.",
      );
    const counts = (await citations.json()) as ({
      citationCount: number;
      externalIds: { ArXiv?: string };
    } | null)[];
    for (const [i, p] of group.entries()) {
      const e = entries.find(
        (record) => record.id.split("/").pop()?.replace(/v\d+$/, "") === p.id,
      );
      const names = e?.author.map((a) => tidy(a.name));
      if (
        !e ||
        tidy(e.title) !== p.title ||
        JSON.stringify(names) !== JSON.stringify(p.authors) ||
        p.firstAuthor !== p.authors[0] ||
        p.lastAuthor !== p.authors.at(-1)
      )
        throw Error("Check title and authors for " + p.id);
      if (
        p.arxivUrl !== "https://arxiv.org/abs/" + p.id ||
        p.pdfUrl !== "https://arxiv.org/pdf/" + p.id
      )
        throw Error("Check paper links for " + p.id);
      const c = counts[i];
      if (
        !c ||
        c.externalIds.ArXiv !== p.id ||
        !Number.isInteger(c.citationCount)
      )
        throw Error("Check Semantic Scholar record for " + p.id);
      const minimum = Number(
        p.citationsLabel.split("+")[0].replaceAll(",", ""),
      );
      if (!Number.isFinite(minimum) || c.citationCount < minimum)
        throw Error("Review citation tier for " + p.id);
      console.log(
        p.id +
          "  " +
          p.aliases[0] +
          "  " +
          c.citationCount.toLocaleString("en-GB") +
          " citations",
      );
    }
  }
  if (adding) {
    const next = path + ".tmp";
    await writeFile(
      next,
      JSON.stringify([...catalogue, ...selected], null, 2) + "\n",
      { flag: "wx" },
    );
    await rename(next, path);
    console.log("Appended. Schedule the paper at the next cycle boundary.");
  }
  console.log("Verified " + selected.length + " paper records.");
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
