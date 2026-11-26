# Contributing

Open a GitHub issue for an incorrect clue, source or interaction. For a paper correction, give the arXiv ID and a primary source. Write authored copy in UK English. Keep paper titles and authors in their published form.

## Propose a paper

Prepare an entry matching the strict schema in `lib/catalogue.ts`. Give it a recognisable alias, a domain, a spoiler-free opening clue, a three-sentence summary and three distinct takeaways. Check publication year against the venue. Keep the redacted quotation short and mask identifying terms.

Run `npm run papers:check` to validate the existing collection against arXiv and Semantic Scholar. Run `npm run papers:check -- --append reviewed-paper.json` to validate and append your reviewed entry. The script checks identifiers, author order, links and citation thresholds. A curator reviews the editorial text and adds the next rotation at a future cycle boundary. Keep previous round assignments intact.

## Before a pull request

Run the lint, unit, build and browser commands in the README. Check a phone-sized viewport and reduced motion for visual changes. Use an isolated browser profile for screenshots. Keep credentials and player data out of the repository.
