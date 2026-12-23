import { tx } from "./language.ts";
import { FirstOffers } from "./FirstOffers.tsx";
import {
  modeFor,
  roles,
  shirts,
  positionNames,
  feet,
  builds,
  characters,
  childhoods,
  pathsByNation,
  canonical,
  countries as leagues,
  type Origin,
  type Slot,
} from "@fpls/simulator";
import { useState } from "react";
import { Avatar, base, styles, type Look } from "./Player.tsx";
import { countries } from "./countries.ts";
import "./creator.css";

const stages = [
  "Identity",
  "Football",
  "Appearance",
  "Kit",
  "Personality",
  "Offers",
];
const labels = {
  skin: "Skin tone",
  body: "Body shape",
  hair: "Hairstyle",
  hairColor: "Hair colour",
  shirt: "Shirt type",
  shorts: "Shorts length",
  boot: "Boot style",
  color: "Boot colour",
  accessory: "Accessory",
};
const shades = {
  skin: ["Fair", "Light", "Golden", "Tan", "Brown", "Deep"],
  hairColor: ["Black", "Brown", "Auburn", "Blond", "Silver", "Burgundy"],
  color: ["Lime", "White", "Coral", "Blue", "Pink", "Black"],
};
const questions = [
  {
    q: "You’re left out of the starting XI. What do you do?",
    answers: [
      ["Ask the coach for feedback", "Coachable"],
      ["Put in an extra session", "Driven"],
      ["Encourage the starter", "Supportive"],
    ],
  },
  {
    q: "It’s the last minute. Who takes the penalty?",
    answers: [
      ["I step up", "Confident"],
      ["I trust our usual taker", "Composed"],
      ["I ask who feels ready", "Collaborative"],
    ],
  },
  {
    q: "Two clubs offer you a contract. What matters most?",
    answers: [
      ["Regular first-team minutes", "Ambitious"],
      ["A club close to home", "Grounded"],
      ["A chance to win trophies", "Competitive"],
    ],
  },
];
export type Profile = {
  first: string;
  last: string;
  age: number;
  nation: string;
  look: Look;
  traits: string[];
};
const names: Record<string, string[][]> = {
  Ireland: [
    ["Cian", "Ronan", "Liam", "Finn"],
    ["Byrne", "Walsh", "O’Neill", "Kelly"],
  ],
  Türkiye: [
    ["Emre", "Can", "Arda", "Kerem"],
    ["Yılmaz", "Demir", "Öztürk", "Kaya"],
  ],
  Brazil: [
    ["Lucas", "Rafael", "João", "Pedro"],
    ["Silva", "Souza", "Santos", "Costa"],
  ],
  Spain: [
    ["Leo", "Pablo", "Hugo", "Carlos"],
    ["García", "Ruiz", "Torres", "Vega"],
  ],
  England: [
    ["Jack", "Elliot", "James", "Noah"],
    ["Walker", "Smith", "Reid", "Bennett"],
  ],
  France: [
    ["Enzo", "Jules", "Louis", "Théo"],
    ["Martin", "Roux", "Moreau", "Petit"],
  ],
};
const pick = (xs: string[]) => xs[Math.floor(Math.random() * xs.length)]!;
export function Creator({
  cancel,
  seedText,
  start,
}: {
  cancel: () => void;
  seedText: string;
  start: (slot: Slot) => void;
}) {
  const [step, go] = useState(0),
    [first, F] = useState(""),
    [last, L] = useState(""),
    [age, A] = useState("16"),
    [nation, N] = useState(""),
    [look, set] = useState(base),
    [traits, T] = useState(["", "", ""]);
  const [error, warn] = useState("");
  const [seed] = useState(() =>
    seedText === ""
      ? crypto.getRandomValues(new Uint32Array(1))[0]!
      : Number(seedText),
  );
  const [origin, update] = useState<Origin>({
    position: "ST",
    foot: "Right",
    childhood: "Street football",
    character: "Professional",
    build: "Explosive",
    height: 178,
    weight: 72,
    base: "",
  });
  const mapped = pathsByNation[canonical(nation)];
  const number = shirts[origin.position];
  function options<K extends "foot" | "childhood" | "character" | "build">(
    key: K,
    title: string,
    values: readonly Origin[K][],
  ) {
    return (
      <fieldset>
        <legend>{tx(String(title))}</legend>
        <div className="choices">
          {values.map((v) => (
            <button
              type="button"
              key={v}
              aria-pressed={origin[key] === v}
              onClick={() => {
                update({ ...origin, [key]: v });
                if (key === "build")
                  set({
                    ...look,
                    body:
                      v === "Tall and strong"
                        ? 2
                        : v === "Endless engine"
                          ? 0
                          : 1,
                  });
              }}
            >
              {tx(v)}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  function randomName() {
    const pool = names[nation] ?? names[pick(Object.keys(names))]!;
    let a = pick(pool[0]!),
      b = pick(pool[1]!);
    if (a === first && b === last)
      a = pick(pool[0]!.filter((x) => x !== first));
    F(a);
    L(b);
    warn("");
  }
  function regen() {
    const next = { ...look };
    for (const k of Object.keys(styles) as (keyof Look)[])
      next[k] = Math.floor(Math.random() * styles[k].length);
    if (next.hair === look.hair && next.skin === look.skin)
      next.skin = (look.skin + 1) % styles.skin.length;
    set(next);
  }
  function change(n: number) {
    warn("");
    go(n);
    window.scrollTo(0, 0);
  }
  function field(k: keyof Look) {
    const swatch = k === "skin" || k === "hairColor" || k === "color";
    return (
      <fieldset key={k}>
        <legend>
          {tx(String(labels[k]))}{" "}
          {swatch && <small>· {shades[k][look[k]]}</small>}
        </legend>
        <div className={swatch ? "swatches" : "choices"}>
          {styles[k].map((v, i) => {
            const text = swatch ? shades[k][i] : v;
            return (
              <button
                type="button"
                key={v}
                title={text}
                aria-label={text}
                aria-pressed={look[k] === i}
                onClick={() => set({ ...look, [k]: i })}
              >
                {swatch ? <i style={{ background: v }} /> : tx(v)}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }
  return (
    <div className="creator">
      <div className="spread creatorTop">
        <button
          type="button"
          className="logo"
          onClick={cancel}
          aria-label={tx("Main menu")}
        >
          FIRST <em>XI</em>
        </button>
        <button type="button" onClick={cancel}>
          {tx("Exit setup ×")}
        </button>
      </div>
      <div className="steps">
        {stages.map((s, i) => (
          <div
            key={s}
            aria-current={step === i ? "step" : undefined}
            className={i <= step ? "passed" : ""}
          >
            {i < step ? "✓" : i + 1} &nbsp;{tx(s)}
          </div>
        ))}
      </div>
      {step === 5 ? (
        <FirstOffers
          seed={seed}
          origin={origin}
          profile={{
            first: first.trim(),
            last: last.trim(),
            age: Number(age),
            nation,
            look,
            traits,
          }}
          back={() => change(4)}
          start={start}
        />
      ) : (
        <div className="bench">
          <aside>
            <div className="portrait">
              <div className="kitNo">{String(number).padStart(2, "0")}</div>
              <Avatar look={look} number={number} />
            </div>
            <div className="caption">
              <h2>
                {[first.trim(), last.trim()].join(" ").trim() ||
                  tx("Your player")}
              </h2>
              <small>
                {nation || tx("Nationality pending")} {tx("· Age")} {age || "—"}
              </small>
            </div>
            <button className="roll" type="button" onClick={regen}>
              ⟳ &nbsp; {tx("Randomise look")}
            </button>
          </aside>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!first.trim()) {
                warn("Enter a first name or use Random name.");
                return;
              }
              if (
                !nation ||
                !Number.isInteger(Number(age)) ||
                Number(age) < 16 ||
                Number(age) > 35
              ) {
                warn("Choose a nationality and a starting age from 16 to 35.");
                return;
              }
              if (step === 1 && !mapped && !origin.base)
                return warn("Choose where to begin your football career.");
              if (step < 4) return change(step + 1);
              if (traits.some((x) => !x))
                return warn("Choose one answer for each question.");
              change(5);
            }}
          >
            <div className="spread">
              <h2>
                {tx(
                  [
                    "Create your player",
                    "Football background",
                    "Player appearance",
                    "Matchday kit",
                    "Player personality",
                  ][step]!,
                )}
              </h2>
              {step === 0 && (
                <button type="button" className="link" onClick={randomName}>
                  ⚄ &nbsp; {tx("Random name")}
                </button>
              )}
            </div>
            {step === 0 && (
              <>
                <p>
                  {+age >= 16 && +age <= 35 && Number.isInteger(+age) ? (
                    <em>{tx(modeFor(+age))} · </em>
                  ) : null}
                  {tx("Your age and nationality shape your first offers.")}
                </p>
                <div className="fields">
                  <label>
                    {tx("First name")}
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      maxLength={20}
                      value={first}
                      placeholder={tx("First name")}
                      onChange={(e) => {
                        F(e.target.value);
                        warn("");
                      }}
                    />
                  </label>
                  <label>
                    {tx("Surname")} <small>{tx("(optional)")}</small>
                    <input
                      type="text"
                      maxLength={20}
                      autoComplete="off"
                      value={last}
                      placeholder={tx("Surname")}
                      onChange={(e) => L(e.target.value)}
                    />
                  </label>
                  <label>
                    {tx("Starting age")}
                    <input
                      type="number"
                      min={16}
                      max={35}
                      required
                      value={age}
                      onChange={(e) => A(e.target.value)}
                    />
                    <small>{tx("16 to 35 years")}</small>
                  </label>
                  <label>
                    {tx("Nationality")} <small>{tx("(required)")}</small>
                    <select
                      value={nation}
                      required
                      onChange={(e) => N(e.target.value)}
                    >
                      <option value="">{tx("Select nationality")}</option>
                      {countries.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <p>
                  {tx(modeFor(+age))} · {nation} {tx("· Age")} {age}
                </p>
                {!mapped && (
                  <div className="fields">
                    <label>
                      {tx("Football base")}
                      <select
                        required
                        value={origin.base}
                        onChange={(e) =>
                          update({ ...origin, base: e.target.value })
                        }
                      >
                        <option value="">{tx("Select league country")}</option>
                        {leagues.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <small>
                      Your nationality stays the same. Choose a starting league
                      because this nationality has no offer route yet.
                    </small>
                  </div>
                )}
                <fieldset>
                  <legend>
                    {tx("Position ·")} {positionNames[origin.position]}
                  </legend>
                  <div className="positionGrid">
                    {roles.map((pos) => (
                      <button
                        type="button"
                        key={pos}
                        title={tx(positionNames[pos])}
                        aria-pressed={origin.position === pos}
                        onClick={() => update({ ...origin, position: pos })}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                  {mapped && (
                    <small>
                      {tx("Natural positions in this game ·")} {mapped}
                    </small>
                  )}
                </fieldset>
                {options("foot", "Preferred foot", feet)}
                {options("childhood", "Childhood", childhoods)}
                {options("build", "Physical profile", builds)}
                <div className="fields">
                  {(["height", "weight"] as const).map((k) => (
                    <label key={k}>
                      {k === "height" ? "Height (cm)" : "Weight (kg)"}
                      <input
                        required
                        type="number"
                        min={1}
                        max={300}
                        value={origin[k] || ""}
                        onChange={(e) =>
                          update({ ...origin, [k]: Number(e.target.value) })
                        }
                      />
                    </label>
                  ))}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                {field("skin")}
                {field("body")}
                {field("hair")}
                {field("hairColor")}
              </>
            )}
            {step === 3 && (
              <>
                {field("shirt")}
                {field("shorts")}
                {field("boot")}
                {field("color")}
                {field("accessory")}
              </>
            )}
            {step === 4 && (
              <>
                {options("character", "Character", characters)}
                {questions.map(({ q, answers }, i) => (
                  <fieldset key={q}>
                    <legend>{tx(String(q))}</legend>
                    <div className="choices">
                      {answers.map(([answer, trait]) => (
                        <button
                          type="button"
                          key={trait}
                          aria-pressed={traits[i] === trait}
                          onClick={() => {
                            T(traits.map((x, j) => (i === j ? trait! : x)));
                            warn("");
                          }}
                        >
                          {tx(String(answer))}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <p className="traits">
                  {traits.filter(Boolean).join(" · ") ||
                    tx(
                      "Your answers shape the personality on your player profile.",
                    )}
                </p>
              </>
            )}
            {error && <p role="alert">{tx(error)}</p>}
            <div className="actions">
              <button
                type="button"
                onClick={() => (step ? change(step - 1) : cancel())}
              >
                {step ? tx("Back") : tx("Cancel")}
              </button>
              <button className="primary" type="submit">
                {step === 4 ? tx("View offers") : tx("Continue")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
