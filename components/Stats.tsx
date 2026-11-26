"use client";
import Link from "next/link";
import { paperFor, byId } from "@/lib/catalogue";
import { mark, result, stats, roundDate } from "@/lib/game";
import { usePlayer } from "./Player";
import { Icon } from "./Icon";
import { signIn } from "next-auth/react";
export function Stats() {
  const { data, today, user, configured, update, notice } = usePlayer(),
    s = stats(data, today);
  const played = new Map<string, number[]>();
  for (const n of Object.keys(data.rounds)
    .map(Number)
    .sort((a, b) => b - a)) {
    if (!result(n, data.rounds[n]).done) continue;
    const id = paperFor(n).id;
    played.set(id, [...(played.get(id) ?? []), n]);
  }
  const ids = [
    ...new Set([
      ...played.keys(),
      ...Object.keys(data.shelf).filter((id) => data.shelf[id].saved?.value),
    ]),
  ];
  return (
    <div className="shell subpage">
      <div className="roundline">
        <span className="roundChip">
          <i />
          {user ? "GitHub account" : "Guest account"}
        </span>
      </div>
      <h1>
        Your <em>bar tab.</em>
      </h1>
      <p className="lead">Daily results and the papers you’ve discovered.</p>
      <div className="metrics">
        {[
          ["Current streak", s.streak],
          ["Longest streak", s.longest],
          ["Win rate", s.rate + "%"],
          ["Shots per solve", s.avg],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <section className="distribution">
        <h2>Shot distribution</h2>
        {s.played ? (
          <p>Solves by number of shots poured. Past rounds are practice.</p>
        ) : (
          <p>Finish a daily round to see your shot distribution here.</p>
        )}
        {s.played > 0 && (
          <ul>
            {s.bins.map((count, i) => (
              <li key={i}>
                <span>
                  {i === 6
                    ? "Missed"
                    : i === 0
                      ? "Zero-Shot"
                      : i + " shot" + (i === 1 ? "" : "s")}
                </span>
                <div>
                  <i
                    style={{
                      width: (count / Math.max(1, ...s.bins)) * 100 + "%",
                    }}
                  />
                </div>
                <b>{count}</b>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="shelf">
        <h2>Your reading tab</h2>
        {!ids.length ? (
          <p>
            Finish a round to add its paper to your shelf.{" "}
            <Link className="shelfPlay" href="/">
              Play today’s paper <Icon name="arrow" size={15} />
            </Link>
          </p>
        ) : (
          <ul>
            {ids.map((id) => {
              const p = byId.get(id)!,
                rounds = played.get(id) ?? [],
                e = data.shelf[id];
              return (
                <li key={id}>
                  <div>
                    <span className="label">
                      {rounds.length ? roundDate(rounds[0]) : "Bookmarked"}
                    </span>
                    <h3>
                      <a href={p.arxivUrl}>{p.title}</a>
                    </h3>
                    <p>
                      {rounds.map((n) => (
                        <Link key={n} href={"/?round=" + n}>
                          #{n} ·{" "}
                          {result(n, data.rounds[n]).won ? "Solved" : "Missed"}
                          {result(n, data.rounds[n]).daily
                            ? ""
                            : " (practice)"}{" "}
                        </Link>
                      ))}
                    </p>
                  </div>
                  <div className="shelfActions">
                    <button
                      aria-pressed={!!e?.saved?.value}
                      onClick={() =>
                        update((v) => mark(v, id, "saved", !e?.saved?.value))
                      }
                    >
                      <Icon name="bookmark" />
                      {e?.saved?.value ? "Saved" : "Save"}
                    </button>
                    <button
                      aria-pressed={!!e?.read?.value}
                      onClick={() =>
                        update((v) => mark(v, id, "read", !e?.read?.value))
                      }
                    >
                      <Icon name="check" />
                      {e?.read?.value ? "Read" : "Mark as read"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {!user && (
        <p className="notice">
          {configured ? (
            <>
              <button onClick={() => void signIn("github")}>
                Sign in with GitHub
              </button>{" "}
              to keep this tab across devices.
            </>
          ) : (
            "Guest progress is saved in this browser. GitHub sync is unavailable on this installation."
          )}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}
