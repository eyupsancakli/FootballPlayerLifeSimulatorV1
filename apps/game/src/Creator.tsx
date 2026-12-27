import {Welcome74} from "./DebutPanel.tsx"
import {read74,write74} from "./debut74.ts"
import {ux} from "./ux.ts";
import { Character31 } from "./Mail31.tsx";
import { Flag, Country } from "./Navigation.tsx";
import { countryName, localeTag } from "./language.ts";
import { tx } from "./language.ts";
import { FirstOffers } from "./FirstOffers.tsx";
import {
  modeFor,
  roles,
  shirts,
  positionNames,
  identityFor,
  feet,
  builds,
  characters,
  identity31,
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
const playable = countries.filter(
  (c) =>
    ![
      "Antarctica",
      "Bouvet Island",
      "United Kingdom",
      "Heard & McDonald Islands",
      "South Georgia & South Sandwich Islands",
      "U.S. Outlying Islands",
      "French Southern Territories",
      "British Indian Ocean Territory",
    ].includes(c),
);
const randomCountries = playable.filter(
  (c) => pathsByNation[canonical(c)] && identityFor(c, () => 0),
);
export function Creator({
  cancel,
  seedText,
  busy,
  error: startError,
  start,
}: {
  cancel: () => void;
  seedText: string;
  busy: boolean;
  error: string;
  start: (slot: Slot) => void;
}) {
  const [exit75,exit]=useState(false)
  const [welcome,show]=useState(()=>read74("fps74.skip")!=="yes")
  const [quick, shortcut] = useState(true);
  const [edited,edit]=useState(false)
  const [step, go] = useState(0),
    [first, F] = useState(""),
    [last, L] = useState(""),
    [age, A] = useState("16"),
    [nation, N] = useState(""),
    [look, set] = useState(base),
    [traits, T] = useState(["", "", ""]);
  const [identity, personality] = useState(["Professional", "Curious"]),
    [festival, celebrate] = useState("None");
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
    const options = randomCountries.filter((c) => c !== nation);
    const result = identityFor(
      options[Math.floor(Math.random() * options.length)]!,
    )!;
    edit(false);N(result.nation);
    update({ ...origin, base: "" });
    F(result.first);
    L(result.last);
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
  if(welcome)return <Welcome74 cancel={cancel} next={(q,skip)=>{if(skip)write74("fps74.skip","yes");shortcut(q);show(false);window.scrollTo(0,0)}}/>
  return (
    <div className={"creator"+(quick?" quick74":"")} inert={busy}>
      {exit75&&<section className="leave47" role="alert" tabIndex={-1} ref={el=>{if(el&&!el.contains(document.activeElement)){el.focus({preventScroll:true});el.scrollIntoView({block:"center"})}}}><p>{tx("Leave? Your player will be lost.")}</p><button onClick={()=>exit(false)}>{tx("Cancel")}</button><button onClick={cancel}>{tx("Exit setup")}</button></section>}
      <div className="spread creatorTop">
        <button
          type="button"
          className="logo"
          onClick={()=>{exit(true);window.scrollTo(0,0)}}
          aria-label={tx("Main menu")}
        >
          FPS<em>27</em>
        </button>
        <button type="button" onClick={()=>{exit(true);window.scrollTo(0,0)}}>
          {tx("Exit setup ×")}
        </button>
      </div>
      {step===0&&<button type="button" className="return74" onClick={()=>{write74("fps74.skip","");show(true)}}>‹ {tx("New career")}</button>}
      {step===0 && <div className="routes72">
  <button type="button" aria-pressed={quick} onClick={()=>{shortcut(true);warn("")}}>{ux("quick")}</button>
  <button type="button" aria-pressed={!quick} onClick={()=>{shortcut(false);warn("")}}>{ux("custom")}</button>
 </div>}
 <div className="steps" hidden={quick}>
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
          fast={quick} busy={busy}
          error={startError}
          seed={seed}
          origin={origin}
          profile={{
            first: first.trim(),
            last: last.trim(),
            age: Number(age),
            nation,
            look,
            traits: quick ? ["Coachable","Composed","Ambitious"] : traits,
          }}
          back={() => change(quick ? 0 : 4)}
          start={(slot) =>
            start({
              ...slot,
              stories: identity31(slot, identity, festival, false),
            })
          }
        />
      ) : (
        <div className="bench">
          <aside>
            {quick&&<img className="poster74" src="/debut74.webp" alt=""/>}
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
                <Flag name={nation} />
                {countryName(nation) || tx("Nationality pending")} {tx("· Age")}{" "}
                {age || "—"} · {origin.position} · #{number}
              </small>
            </div>
            <button className="roll" type="button" onClick={regen}>
              ⟳ &nbsp; {tx("Randomise look")}
            </button>
          </aside>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (quick && nation && !first.trim()) {
                const generated=identityFor(nation) ?? identityFor(randomCountries[0]!);
                if (!generated) return warn("Enter a first name or use Random name.");
                F(generated.first); if(!last.trim())L(generated.last)
              } else if (!quick && !first.trim()) {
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
              if (quick && (mapped || origin.base)) return change(5);
              if ((quick || step === 1) && !mapped && !origin.base)
                return warn("Choose where to begin your football career.");
              if (step === 4 && identity.length !== 2)
                return warn(tx("Choose two"));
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
                  {quick?ux("quickHint"):tx("Your age and nationality shape your first offers.")}
                </p>
                <div className="fields">
                  <label>
                    {tx("First name")}
                    <input
                      type="text"
                      required={!quick}
                      autoComplete="off"
                      maxLength={20}
                      pattern={"[\\p{L}\\p{M} ’'\\-]*"} value={first}
                      placeholder={tx("First name")}
                      onChange={(e) => {
                        edit(true);F(e.target.value);
                        warn("");
                      }}
                    /><small className="invalid75">{tx("Letters, spaces, hyphens and apostrophes only.")}</small>
                  </label>
                  <label>
                    {tx("Surname")} <small>{tx("(optional)")}</small>
                    <input
                      type="text"
                      maxLength={20}
                      autoComplete="off"
                      pattern={"[\\p{L}\\p{M} ’'\\-]*"} value={last}
                      placeholder={tx("Surname")}
                      onChange={(e) => {edit(true);L(e.target.value)}}
                    /><small className="invalid75">{tx("Letters, spaces, hyphens and apostrophes only.")}</small>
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
                  <div className="nationality34">
                    {tx("Nationality")} <small>{tx("(required)")}</small>
                    <Country
                      value={nation}
                      items={[...playable].sort((a, b) =>
                        countryName(a).localeCompare(
                          countryName(b),
                          localeTag(),
                        ),
                      )}
                      choose={(c) => {
                        N(c);
                        if(quick&&!edited){const g=identityFor(c); F(g?.first??"");L(g?.last??"")}
                        update({ ...origin, base: "" });
                      }}
                    />
                  </div>
                </div>
                {quick && <div className="fields">
                    <label>{tx("Position")}<select value={origin.position} onChange={e=>update({...origin,position:e.target.value as Origin["position"]})}>
                      {roles.map(pos=><option key={pos} value={pos}>{pos} · {tx(positionNames[pos])}</option>)}
                    </select></label>
                    {nation&&!mapped&&<label>{tx("Football base")}<select required value={origin.base} onChange={e=>update({...origin,base:e.target.value})}><option value="">{tx("Select league country")}</option>{leagues.map(n=><option key={n} value={n}>{countryName(n)}</option>)}</select></label>}
                    <button className="link" type="button" onClick={()=>shortcut(false)}>{tx("Change appearance")} ›</button>
                  </div>}
              </>
            )}
            {step === 1 && (
              <>
                <p>
                  {tx(modeFor(+age))} · <Flag name={nation} />
                  {countryName(nation)} {tx("· Age")} {age}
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
                          <option key={n} value={n}>
                            {countryName(n)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <small>
                      {tx(
                        "Choose a starting league. Your nationality stays the same.",
                      )}
                    </small>
                  </div>
                )}
                <fieldset>
                  <legend>
                    {tx("Position")} {tx(positionNames[origin.position])}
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
                </fieldset>
                {options("foot", "Preferred foot", feet)}
                {options("childhood", "Childhood", childhoods)}
                {options("build", "Physical profile", builds)}
                <div className="fields">
                  {(["height", "weight"] as const).map((k) => (
                    <label key={k}>
                      {tx(k === "height" ? "Height (cm)" : "Weight (kg)")}
                      <input
                        required
                        type="number"
                        min={k==="height"?140:40}
                        max={k==="height"?225:150}
                        value={origin[k] || ""}
                        onChange={(e) =>
                          update({ ...origin, [k]: Number(e.target.value) })
                        }
                      /><small>{k==="height"?"140–225 cm":"40–150 kg"}</small>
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
                <Character31
                  traits={identity}
                  festival={festival}
                  set={(t, f) => {
                    personality(t);
                    celebrate(f);
                    update({
                      ...origin,
                      character:
                        characters.find((k) => t.includes(k)) ?? "Professional",
                    });
                  }}
                />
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
                onClick={() => (step ? change(step - 1) : (exit(true),window.scrollTo(0,0)))}
              >
                {step ? tx("Back") : tx("Cancel")}
              </button>
              <button className="primary" type="submit">
                {quick || step === 4 ? tx("View offers") : tx("Continue")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
