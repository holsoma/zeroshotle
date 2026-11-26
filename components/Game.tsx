"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { paperFor, byId, type Paper } from "@/lib/catalogue";
import {
  mark,
  play,
  result,
  roundDate,
  shareText,
  type Round,
} from "@/lib/game";
import { usePlayer } from "./Player";
import { Icon } from "./Icon";
import { Bar } from "./Bar";
import { Guess } from "./Guess";

const hints = [
  "Research task",
  "Publication year",
  "Venue",
  "Authors and citations",
  "Redacted abstract",
];
export function Game({ requested }: { requested: number | null }) {
  const { today } = usePlayer();
  const n = requested ?? today;
  if (n < 1 || n > today || !Number.isSafeInteger(n))
    return (
      <section className="shell prose">
        <h1>Round unavailable</h1>
        <p>Choose a round between 1 and {today}.</p>
        <Link className="action" href="/">
          Play today’s round
        </Link>
      </section>
    );
  return <RoundGame key={n} n={n} />;
}
function RoundGame({ n }: { n: number }) {
  const { data, ready, update, today, notice } = usePlayer(),
    paper = paperFor(n),
    r = data.rounds[n],
    { shots, done, won } = result(n, r);
  const [served, setServed] = useState(-1),
    reduced = useReducedMotion();
  const dossier = useRef<HTMLElement>(null),
    justFinished = useRef(false);
  const values = [
    paper.subfield,
    String(paper.year),
    paper.venue,
    paper.firstAuthor +
      " and " +
      paper.lastAuthor +
      " · " +
      paper.citationsLabel,
    paper.redactedAbstract,
  ];
  function submit(guess: string | null) {
    if (!ready || done || (guess && r?.turns.some((t) => t.guess === guess)))
      return false;
    if (guess !== paper.id) setServed(shots + 1);
    justFinished.current = guess === paper.id || shots === 5;
    update((p) => play(p, n, guess));
    return true;
  }
  useEffect(() => {
    if (done && justFinished.current) {
      justFinished.current = false;
      dossier.current?.focus({ preventScroll: true });
      dossier.current?.scrollIntoView({
        behavior: reduced ? "instant" : "smooth",
        block: "start",
      });
    }
  }, [done, reduced]);
  return (
    <div className="shell play">
      <div className="roundline">
        <span className="roundChip">
          <i />
          {n === today ? "Daily round" : "Practice round"} #
          {String(n).padStart(2, "0")}
        </span>
        <span className="date">
          <Icon name="calendar" size={15} />
          {roundDate(n)}
        </span>
      </div>
      <div className="stage">
        <section className="puzzle">
          <h1>
            Name that <em>paper.</em>
          </h1>
          <p className="lead">Guess the machine learning paper in six tries.</p>
          <span className="label initialsLabel">Title initials</span>
          <div
            className="tiles"
            role="group"
            aria-label={"Title initials: " + paper.initials.join(" ")}
          >
            {paper.initials.map((l, i) => (
              <span aria-hidden="true" key={i}>
                {l}
              </span>
            ))}
          </div>
          <div className="field">
            <span className="label">Field</span>
            <strong>{paper.domain}</strong>
          </div>
          <div className="concept">
            <span className="label">Core idea</span>
            <p>{paper.coreConcept}</p>
          </div>
        </section>
        <div className="counter">
          <Bar shots={shots} animateShot={served === shots} />
        </div>
      </div>
      {!done && (
        <section className="order">
          <Guess disabled={!ready} submit={submit} />
          <div className="skip">
            <button
              className="outline"
              disabled={!ready}
              onClick={() => submit(null)}
            >
              <Icon name="glass" size={18} />
              {shots === 5 ? "Take the last shot" : "Take a shot"}
            </button>
            <span>
              {shots === 5
                ? "Skip and reveal the paper"
                : "Skip and reveal a clue"}
            </span>
          </div>
        </section>
      )}
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <div className="live sr-only" aria-live="polite">
        {done
          ? won
            ? "Paper solved."
            : "Round finished."
          : shots
            ? "Shot " +
              shots +
              ". " +
              hints[shots - 1] +
              ". " +
              values[shots - 1]
            : "Zero shots poured."}
      </div>
      {done && r && (
        <section className="dossier" tabIndex={-1} ref={dossier}>
          <Dossier paper={paper} n={n} r={r} />
        </section>
      )}
      <section className="clues">
        <div className="sectionTitle">
          <h2>The clue menu</h2>
          <span className="count">{Math.min(shots, 5)} / 5 unlocked</span>
        </div>
        <ol>
          {hints.map((label, i) => (
            <li key={label} className={shots > i ? "unlocked" : ""}>
              <span className="clueNum">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <strong>{label}</strong>
                {shots > i && (
                  <motion.p
                    initial={
                      served === shots && !reduced
                        ? { opacity: 0, x: -6 }
                        : false
                    }
                    animate={{ opacity: 1, x: 0 }}
                  >
                    {values[i]}
                  </motion.p>
                )}
              </div>
              <Icon name={shots > i ? "check" : "lock"} size={15} />
            </li>
          ))}
        </ol>
      </section>
      {r && r.turns.length > 0 && (
        <details className="history">
          <summary>Your guesses ({r.turns.length})</summary>
          <ol>
            {r.turns.map((t, i) => (
              <li key={i}>
                {t.guess ? byId.get(t.guess)?.title : "Skipped for a shot"}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
function Dossier({ paper, n, r }: { paper: Paper; n: number; r: Round }) {
  const { data, update } = usePlayer(),
    { won, shots } = result(n, r),
    saved = !!data.shelf[paper.id]?.saved?.value;
  const [share, setShare] = useState(""),
    [copied, setCopied] = useState(false);
  async function copy() {
    const content = shareText(n, r);
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch {
      setShare(content);
    }
  }
  return (
    <>
      <div className="dossierTop">
        <span className="label">The nightcap</span>
        <strong>
          {won
            ? shots === 0
              ? "Zero-Shot Legend"
              : shots === 1
                ? "1-Shot Regular"
                : "Few-Shot Scholar"
            : "Closing Time"}{" "}
          · {shots} {shots === 1 ? "shot" : "shots"}
        </strong>
      </div>
      <h2>{paper.title}</h2>
      <p className="citation">
        {paper.venue} · {paper.year} · arXiv {paper.id}
      </p>
      {paper.authors.length <= 9 ? (
        <p className="authors">{paper.authors.join(", ")}</p>
      ) : (
        <details>
          <summary>
            {paper.firstAuthor} and {paper.authors.length - 1} co-authors
          </summary>
          <p>{paper.authors.join(", ")}</p>
        </details>
      )}
      <h3>Why it matters</h3>
      <p>{paper.tldr}</p>
      <h3>Three key takeaways</h3>
      <ul>
        {paper.keyTakeaways.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      <div className="actions">
        <a
          className="primary"
          href={paper.arxivUrl}
          target="_blank"
          rel="noreferrer"
        >
          Read on arXiv <Icon name="arrow" />
        </a>
        <a
          className="outline"
          href={paper.pdfUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open PDF
        </a>
        <button
          className="outline"
          aria-pressed={saved}
          onClick={() => update((p) => mark(p, paper.id, "saved", !saved))}
        >
          <Icon name="bookmark" />
          {saved ? "Bookmarked" : "Bookmark to reading tab"}
        </button>
        <button className="outline" onClick={copy}>
          <Icon name="share" />
          {copied ? "Copied" : "Share round"}
        </button>
      </div>
      {share && (
        <label>
          Copy your result
          <textarea readOnly value={share} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}
