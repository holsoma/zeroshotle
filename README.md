<div align="center">

<a href="https://zeroshotle.vercel.app"><img src="public/brand/zeroshotle-github-icon.png" width="80" height="80" alt="A pixel-art shot glass filled with amber liquid"></a>

# zeroshotle

### Can you name the paper before the first pour?

Guess a landmark machine learning paper from its title initials, research field and central idea.

[![Checks](https://img.shields.io/github/actions/workflow/status/holsoma/zeroshotle/checks.yml?branch=main&style=flat&label=Checks&labelColor=282019&color=eeb25e)](https://github.com/holsoma/zeroshotle/actions/workflows/checks.yml)
[![60 papers](https://img.shields.io/badge/Papers-60-eeb25e?style=flat&labelColor=282019)](#the-papers)
[![Licence MIT](https://img.shields.io/badge/Licence-MIT-eeb25e?style=flat&labelColor=282019)](LICENSE)

[Play zeroshotle](https://zeroshotle.vercel.app) · [Features](#features) · [Setup guide](docs/SETUP.md) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/holsoma/zeroshotle/issues)

</div>

![The daily clues beside a pixel-art student bartender and six empty glasses](docs/screenshots/play.png)

<table><tr>
<td width="50%"><a href="docs/screenshots/dossier.png"><img width="100%" src="docs/screenshots/dossier.png" alt="A past round's paper dossier with its main findings and reading links"></a></td>
<td width="50%"><a href="docs/screenshots/shelf.png"><img width="100%" src="docs/screenshots/shelf.png" alt="The reading shelf with a saved paper and its round history"></a></td>
</tr></table>

## Why a bar?

You can know an acronym for years without reading the paper behind it. zeroshotle gives you a reason to open the original while the question is fresh. In machine learning, a zero-shot prompt provides no worked examples. At this bar, a first-guess solve leaves every glass empty. A missed guess buys another clue and the student bartender pours another shot.

## Features

| At the bar | What happens |
| --- | --- |
| Daily paper | Everyone gets the same puzzle at midnight GMT+8. Search by title or a familiar alias such as DDPM or ResNet. |
| Six guesses | Miss or skip to reveal the research task, year, venue, authors and citation tier, then a redacted abstract. A sixth miss reveals the paper. |
| The nightcap | Read a three-sentence summary, three takeaways and the complete citation. Open arXiv or the PDF, bookmark the paper or copy a spoiler-free result. |
| Your bar tab | See streaks, win rate, average shots and a solve distribution. Revisit papers and mark them as read. |
| Guest or account | The browser saves your game after every turn. GitHub sign-in merges guest progress and synchronises it across devices on a configured installation. |
| Practice | Open an earlier round from a share link. Practice adds papers to the shelf. Daily statistics use results completed on their scheduled GMT+8 date. |

## The papers

The catalogue covers language, vision, generative models, reinforcement learning, optimisation and computing systems. Titles and ordered authors come from arXiv. Citation tiers use a Semantic Scholar snapshot from 26 November 2026. Where the proceedings appeared after the preprint, the year clue uses the listed venue's publication year.

Round 1 opens on 26 November 2026. Round 60 opens on 24 January 2027. Round 61 serves the first paper again on 25 January with a new score and its existing bookmark.

## Get started

<details open><summary><strong>Run locally</strong></summary>

Install Node.js 22.13 or later and run these commands from the repository root.

```powershell
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Guest play works without account credentials or an internet connection after installation. The external paper links require internet access.

</details>

For GitHub sign-in and cross-device saving, configure a GitHub OAuth app, an Auth.js secret and a Neon database. The [setup guide](docs/SETUP.md) covers the environment variables, migration and Vercel deployment.

## Documentation

| Guide | Contents |
| --- | --- |
| [Setup and deployment](docs/SETUP.md) | Local play, GitHub OAuth, Neon and Vercel |
| [Architecture](docs/ARCHITECTURE.md) | Round clock, catalogue, scoring and account merging |
| [Design](DESIGN.md) | Pixel-art counter, typography and motion |
| [Contributing](CONTRIBUTING.md) | Checking metadata, running tests and proposing papers |

## Development checks

```powershell
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Built with

Next.js App Router, TypeScript and Tailwind CSS render the site. Framer Motion animates the original SVG bar scene. Auth.js handles GitHub OAuth. Drizzle writes progress to Neon PostgreSQL.

## Credits and licence

The application code, original summaries and pixel artwork use the [MIT licence](LICENSE). Fraunces and JetBrains Mono are distributed through Fontsource under the SIL Open Font Licence. Research papers and quoted abstract fragments retain their authors' rights. Each dossier links to its source.
