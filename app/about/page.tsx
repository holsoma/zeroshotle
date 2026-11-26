import Link from "next/link";
import { site } from "@/lib/catalogue";
export const metadata = {
  title: "About the bar",
  description:
    "How zeroshotle works, where its name comes from and how to turn a missed guess into a reading habit.",
  alternates: { canonical: "/about" },
};
export default function About() {
  return (
    <article className="shell subpage menu">
      <div className="roundline">
        <span className="roundChip">
          <i />
          House rules
        </span>
      </div>
      <h1>
        About <em>the bar.</em>
      </h1>
      <section>
        <h2>From acronym to paper</h2>
        <p>
          You might recognise BERT, CLIP or LoRA before you could name the paper
          or explain its idea. zeroshotle starts in that gap. Guess a paper,
          discover what it changed, then open the original while the question is
          still fresh.
        </p>
      </section>
      <section>
        <h2>Why “zeroshotle”?</h2>
        <p>
          The name combines zero-shot learning with a Wordle-style daily puzzle.
          In machine learning, a zero-shot prompt asks for an answer without
          showing worked examples. Here, your opening clues are the initials,
          the field and the idea. Solve from those and the bartender leaves all
          six glasses empty.
        </p>
      </section>
      <section>
        <h2>How to play</h2>
        <ol>
          <li>
            Read the opening clues. Search by paper title or acronym, then
            submit your guess.
          </li>
          <li>
            A wrong guess or a skip pours one shot. The first five reveal the
            research task, year, venue, authors and citation tier, then a
            redacted abstract.
          </li>
          <li>
            Solve within six tries or finish the sixth glass to reveal the
            paper. Read it, bookmark it or share your result.
          </li>
        </ol>
      </section>
      <section>
        <h2>The house rankings</h2>
        <dl>
          {[
            ["Zero-Shot Legend", "Solve before the first pour."],
            ["1-Shot Regular", "Solve after one pour."],
            ["Few-Shot Scholar", "Solve after two to five pours."],
            ["Closing Time", "Reach six pours and meet the paper."],
          ].map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>When the round changes</h2>
        <p>
          A new round opens at midnight GMT+8. The 60-paper list starts again
          after its last paper. Previous rounds are available through shared
          links and count as practice. Only a solve on the scheduled day extends
          your streak.
        </p>
      </section>
      <div className="actions">
        <Link className="primary" href="/">
          Play today’s paper
        </Link>
        <a className="outline" href={site.repo}>
          View on GitHub
        </a>
      </div>
    </article>
  );
}
