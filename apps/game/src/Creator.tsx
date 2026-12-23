import { useState } from "react";
import { Avatar, base, styles, type Look } from "./Player.tsx";
import { countries } from "./countries.ts";
import "./creator.css";

const stages = ["Identity", "Appearance", "Kit", "Personality"];
const labels = {
  skin: "Skin tone",
  body: "Body type",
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
      ["Encourage the starting striker", "Supportive"],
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
  start,
}: {
  cancel: () => void;
  start: (data: Profile) => void;
}) {
  const [step, go] = useState(0),
    [first, F] = useState(""),
    [last, L] = useState(""),
    [age, A] = useState("16"),
    [nation, N] = useState(""),
    [look, set] = useState(base),
    [traits, T] = useState(["", "", ""]);
  const [error, warn] = useState("");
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
          {labels[k]} {swatch && <small>· {shades[k][look[k]]}</small>}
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
                {swatch ? <i style={{ background: v }} /> : v}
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
          aria-label="Main menu"
        >
          FIRST <em>XI</em>
        </button>
        <button type="button" onClick={cancel}>
          Exit setup ×
        </button>
      </div>
      <div className="steps">
        {stages.map((s, i) => (
          <div
            key={s}
            aria-current={step === i ? "step" : undefined}
            className={i <= step ? "passed" : ""}
          >
            {i < step ? "✓" : i + 1} &nbsp;{s}
          </div>
        ))}
      </div>
      <div className="bench">
        <aside>
          <div className="portrait">
            <div className="kitNo">09</div>
            <Avatar look={look} />
          </div>
          <div className="caption">
            <h2>
              {[first.trim(), last.trim()].join(" ").trim() || "Your player"}
            </h2>
            <small>
              {nation || "Nationality pending"} · Age {age || "—"}
            </small>
          </div>
          <button className="roll" type="button" onClick={regen}>
            ⟳ &nbsp; Randomise look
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
            if (step < 3) return change(step + 1);
            if (traits.some((x) => !x))
              return warn("Choose one answer for each question.");
            start({
              first: first.trim(),
              last: last.trim(),
              age: Number(age),
              nation,
              look,
              traits,
            });
          }}
        >
          <div className="spread">
            <h2>
              {
                [
                  "Create your player",
                  "Player appearance",
                  "Matchday kit",
                  "Player personality",
                ][step]
              }
            </h2>
            {step === 0 && (
              <button type="button" className="link" onClick={randomName}>
                ⚄ &nbsp; Random name
              </button>
            )}
          </div>
          {step === 0 && (
            <>
              <p>Start your first season as Dublin Herons’ number 9.</p>
              <div className="fields">
                <label>
                  First name
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    maxLength={20}
                    value={first}
                    placeholder="First name"
                    onChange={(e) => {
                      F(e.target.value);
                      warn("");
                    }}
                  />
                </label>
                <label>
                  Surname <small>(optional)</small>
                  <input
                    type="text"
                    maxLength={20}
                    autoComplete="off"
                    value={last}
                    placeholder="Surname"
                    onChange={(e) => L(e.target.value)}
                  />
                </label>
                <label>
                  Starting age
                  <input
                    type="number"
                    min={16}
                    max={35}
                    required
                    value={age}
                    onChange={(e) => A(e.target.value)}
                  />
                  <small>16 to 35 years</small>
                </label>
                <label>
                  Nationality <small>(required)</small>
                  <select
                    value={nation}
                    required
                    onChange={(e) => N(e.target.value)}
                  >
                    <option value="">Select nationality</option>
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
              {field("skin")}
              {field("body")}
              {field("hair")}
              {field("hairColor")}
            </>
          )}
          {step === 2 && (
            <>
              {field("shirt")}
              {field("shorts")}
              {field("boot")}
              {field("color")}
              {field("accessory")}
            </>
          )}
          {step === 3 && (
            <>
              {questions.map(({ q, answers }, i) => (
                <fieldset key={q}>
                  <legend>{q}</legend>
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
                        {answer}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <p className="traits">
                {traits.filter(Boolean).join(" · ") ||
                  "Your answers shape the personality on your player profile."}
              </p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <button
              type="button"
              onClick={() => (step ? change(step - 1) : cancel())}
            >
              {step ? "Back" : "Cancel"}
            </button>
            <button className="primary" type="submit">
              {step === 3 ? "Start career" : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
