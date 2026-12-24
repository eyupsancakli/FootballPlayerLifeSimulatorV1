import { tx } from "./language.ts";
import { useState, useRef } from "react";
export function HubSearch({
  career,
  name,
  clubs,
  open,
  explore,
}: {
  career: boolean;
  name: string;
  clubs: string[];
  explore: (query: string) => void;
  open: (item: string) => void;
}) {
  const [query, update] = useState("");
  const [visible, toggle] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const items = [
    { title: name, detail: "Player details", panel: "Player details" },
    ...(career
      ? [
          {
            title: "Legacy",
            detail:
              "Career review · Retirement · Comeback · Timeline · Player-coach",
            panel: "Career review",
          },
          {
            title: "International",
            detail: "National team · Caps · U21 · World Cup · Qualifiers",
            panel: "International",
          },
          {
            title: "Awards",
            detail: "Golden Boot · Team of the Season · Records",
            panel: "Awards",
          },
          {
            title: "Media",
            detail:
              "News · Press · Interviews · Social · Fans · Reputation · Relationships",
            panel: "Media",
          },
          {
            title: "Finances",
            detail: "Wages · Lifestyle · Cars · Property · Investments",
            panel: "Finances",
          },
          {
            title: "Personal life",
            detail: "Family · Education · Friends · Experts · Questions",
            panel: "Personal life",
          },
          {
            title: "Medical",
            detail: "Injuries · Fitness · Recovery",
            panel: "Medical",
          },
          {
            title: "Transfers",
            detail: "Contract · Agent · Loan · Offers",
            panel: "Transfers",
          },
        ]
      : []),
    { title: "Fixtures", detail: "Match calendar", panel: "Fixtures" },
    ...[
      "Football world",
      "Account & cloud saves",
      "Save centre",
      "Career stats",
      "Results",
      "Training",
      "League",
      "Inbox",
      "Settings",
    ].map((title) => ({
      title,
      detail: title === "Settings" ? "Game speed" : "Career Hub",
      panel: title,
    })),
    ...clubs.map((title) => ({
      title,
      detail: "Club · Current league",
      panel: title,
    })),
  ];
  const results = items.filter((x) =>
    (x.title + " " + x.detail + " " + tx(x.title) + " " + tx(x.detail))
      .toLocaleLowerCase("tr-TR")
      .replaceAll("ı", "i")
      .includes(query.trim().toLocaleLowerCase("tr-TR").replaceAll("ı", "i")),
  );
  function findWorld() {
    input.current?.blur();
    toggle(false);
    update("");
    explore(query.trim());
  }
  function choose(panel: string) {
    input.current?.blur();
    toggle(false);
    update("");
    open(panel);
  }
  return (
    <div
      className="hubSearch"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          input.current?.blur();
        }
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6" />
      </svg>
      <input
        type="search"
        ref={input}
        aria-label={tx("Search career")}
        placeholder={tx("Search career…")}
        value={query}
        onFocus={() => toggle(true)}
        onChange={(e) => {
          update(e.target.value);
          toggle(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (results[0]) choose(results[0].panel);
            else findWorld();
          }
        }}
      />
      {visible && (
        <div className="hits">
          {results.map((x) => (
            <button
              key={x.panel}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(x.panel)}
            >
              {tx(x.title)}
              <small>{tx(x.detail)}</small>
            </button>
          ))}
          {query.trim() && (
            <button onMouseDown={(e) => e.preventDefault()} onClick={findWorld}>
              {tx("Search football world")}
              <small>{tx("Clubs & players ›")}</small>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
