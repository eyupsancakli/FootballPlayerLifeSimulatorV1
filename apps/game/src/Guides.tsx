import { buildNumber } from "./release.ts";
import { useState, type ReactNode } from "react";
import {
  articles,
  isArticle,
  localized,
  routes,
  type Article,
  type Guide,
} from "./sitePaths.ts";
import { siteText as t } from "./siteCopy.ts";
import { headline } from "./newsCopy.ts";
import { tx, localeTag } from "./language.ts";
import "./guides.css";
export const guides = {
  firstSeason: ["setup", "choosePath", "match", "a2"],
  goPro: ["offers", "academyTip", "trialTip"],
  skillsGuide: ["train", "sessionTip", "rotationTip"],
  minutesGuide: ["a4", "formTip", "rotationTip", "market"],
  movesGuide: ["market", "dealTip", "askTip", "signTip"],
  awardsGuide: ["awardTip", "barTip", "seasonTip"],
  energyGuide: ["rotationTip", "loadTip", "restTip", "train"],
  saveGuide: ["saveTip", "a2", "a3", "verifyTip"],
  capsGuide: ["callTip", "capTip", "world"],
} as const;
const labels = [
  "Start new career",
  "Offers",
  "Training",
  "Manager",
  "Transfers",
  "Awards",
  "International",
  "Training",
  "Load career",
];
function guideLabel(i:number) { return articles[i] === "saveGuide" ? t("account") : tx(labels[i]!); }
const versions = [
  [buildNumber, "phase772Release", "firstSeason"],
  ["17.7.1", "phase771Release", "firstSeason"],
  ["17.7.0", "phase770Release", "firstSeason"],
  ["17.6.8", "phase768Release", "saveGuide"],
  ["17.6.7", "phase767Release", "firstSeason"],
  ["17.6.6", "phase766Release", "firstSeason"],
  ["17.6.5", "phase765Release", "firstSeason"],
  ["17.6.4", "phase764Release", "firstSeason"],
  ["17.6.3", "dashboardRelease", "firstSeason"],
  ["17.6.2", "release76", "energyGuide"],
  ["17.5", "release75", "saveGuide"],
  ["17.4", "release74", "firstSeason"],
  ["17.3", "release73", "awardsGuide"],
  ["17.2", "release72", "features"],
  ["17.1", "release71", "guides"],
  ["2.0", "engineRelease", "skillsGuide"],
  ["0.29", "statsRelease", "policy"],
  ["0.28", "guideRelease", "guides"],
  ["0.27", "urlRelease", "features"],
  ["0.26", "supportRelease", "contact"],
  ["0.25", "feedbackRelease", "report"],
  ["0.24", "hubRelease", "how"],
] as const;
type Move = (key: Guide | "report") => void;
function Link({
  to,
  move,
  children,
}: {
  to: Guide | "report";
  move?: Move;
  children: ReactNode;
}) {
  return (
    <a
      href={to === "report" ? "/report" : localized(routes[to])}
      onClick={(e) => {
        if (move && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault();
          move(to);
        }
      }}
    >
      {children}
    </a>
  );
}
function Example({ award }: { award: boolean }) {
  const [value, set] = useState(award ? 25 : 90);
  return (
    <aside className="guideExample">
      <strong>{t("practiceExample")}</strong>
      <label>
        {tx("Minutes")} · {value}
        <input
          type="range"
          min={award ? 1 : 10}
          max={award ? 90 : 180}
          value={value}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output dir="ltr">
        {award ? (
          "90 + " +
          value +
          " = " +
          (90 + value) +
          (value >= 30 ? " ≥ 120 ✓" : " < 120")
        ) : (
          <span>
            {value}′ → {value > 100 ? 2 : 4} · {tx("Training")}
          </span>
        )}
      </output>
    </aside>
  );
}
function clean(s: string) {
  return s
    .toLocaleLowerCase(localeTag())
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}
export function Shelf({
  move,
  compact = false,
}: {
  move?: Move;
  compact?: boolean;
}) {
  const [q, set] = useState("");
  const items = articles.filter((key, i) =>
    clean(
      [t(key), guideLabel(i), ...guides[key].map((k) => t(k))].join(" "),
    ).includes(clean(q)),
  );
  return (
    <div className="guideBook">
      {compact ? (
        <h2>
          <Link to="guides">{t("guides")} ↗</Link>
        </h2>
      ) : (
        <>
          <p>{t("guideIndex")}</p>
          <label>
            {t("findGuide")}
            <input
              type="search"
              value={q}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        </>
      )}
      <div className="guideGrid">
        {items.map((key) => {
          const i = articles.indexOf(key);
          return (
            <Link key={key} to={key} move={move}>
              <small>
                0{i + 1} · {guideLabel(i)}
              </small>
              <strong>
                {t(key)} <span>↗</span>
              </strong>
              {!compact && <p>{t(guides[key][0])}</p>}
            </Link>
          );
        })}
      </div>
      {!items.length && <p role="status">{t("emptyGuide")}</p>}
    </div>
  );
}
export function Reading({ page, move }: { page: Guide; move?: Move }) {
  if (page === "guides") return <Shelf move={move} />;
  if (page === "news")
    return (
      <div className="guideBook">
        {versions.map(([version, text, link]) => (
          <article key={version}>
            <b dir="ltr">FPS27 / {version}</b>
            <h3>{headline(version)}</h3>
            <p>{t(text)}</p>
            <p>
              <Link to={link} move={move}>
                {t(link)} ↗
              </Link>
            </p>
          </article>
        ))}
      </div>
    );
  if (!isArticle(page)) return null;
  const i = articles.indexOf(page),
    next: Article = articles[(i + 1) % articles.length]!,
    related: Article = (["saveGuide","minutesGuide","energyGuide","skillsGuide","goPro","minutesGuide","awardsGuide","skillsGuide","firstSeason"] as const)[i]!;
  return (
    <article className="guideBook">
      <Link to="guides" move={move}>
        ‹ {t("guides")}
      </Link>
      <h3>{guideLabel(i)}</h3>
      {guides[page].map((key, j) => (
        <div className="guideStep" key={key}>
          <b>0{j + 1}</b>
          <p>{t(key)}</p>
        </div>
      ))}
      {(page === "skillsGuide" || page === "energyGuide" || page === "awardsGuide") && (
        <Example key={page} award={page === "awardsGuide"} />
      )}
      <p><Link to={related} move={move}>{t(related)} ↗</Link></p>
      <Link to={next} move={move}>
        {t("nextGuide")} · {t(next)} →
      </Link>
    </article>
  );
}
