"use client";
import Fuse from "fuse.js";
import { useId, useState } from "react";
import { papers } from "@/lib/catalogue";
import { Icon } from "./Icon";
const index = new Fuse(papers, {
  keys: ["aliases", "title"],
  threshold: 0.37,
  ignoreLocation: true,
});
export function Guess({
  submit,
  disabled,
}: {
  submit: (id: string) => boolean;
  disabled: boolean;
}) {
  const id = useId(),
    [query, setQuery] = useState(""),
    [active, setActive] = useState(-1),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const matches = query.trim()
    ? index.search(query.trim(), { limit: 6 }).map((r) => r.item)
    : [];
  function choose(i: number) {
    const paper = matches[i];
    if (!paper) {
      setError("Choose a paper from the search results.");
      return;
    }
    if (submit(paper.id)) {
      setQuery("");
      setOpen(false);
      setActive(-1);
      setError("");
    } else {
      setError("You have already guessed that paper.");
    }
  }
  return (
    <div className="guessBox">
      <label htmlFor={id}>Your guess</label>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          choose(active >= 0 ? active : 0);
        }}
      >
        <div className="searchWrap">
          <Icon name="search" />
          <input
            id={id}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open && !!query.trim()}
            aria-controls={id + "-list"}
            aria-activedescendant={
              open && active >= 0 ? id + "-" + active : undefined
            }
            autoComplete="off"
            disabled={disabled}
            value={query}
            placeholder="Search a paper or acronym…"
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(-1);
              setOpen(true);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                setActive(-1);
              }
              if (
                (e.key === "ArrowDown" || e.key === "ArrowUp") &&
                matches.length
              ) {
                e.preventDefault();
                setOpen(true);
                setActive(
                  (i) =>
                    (i + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
                    matches.length,
                );
              }
            }}
          />
          <ul id={id + "-list"} role="listbox" hidden={!open || !query.trim()}>
            {matches.map((p, i) => (
              <li
                id={id + "-" + i}
                key={p.id}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
              >
                <strong>{p.aliases[0]}</strong>
                <span>{p.title}</span>
              </li>
            ))}
            {!matches.length && (
              <li role="presentation">No papers match this search.</li>
            )}
          </ul>
        </div>
        <button
          className="primary"
          disabled={disabled || !query.trim()}
          type="submit"
        >
          Guess <Icon name="arrow" size={16} />
        </button>
      </form>
      {error && <p role="status">{error}</p>}
    </div>
  );
}
