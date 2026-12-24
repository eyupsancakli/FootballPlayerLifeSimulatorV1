import { it, expect, afterEach } from "vitest";
import { renderToStaticMarkup as render } from "react-dom/server";
import { setLanguage, languages, tx } from "./language.ts";
import { Flag, Tabs } from "./Navigation.tsx";
import flags from "./flagMap.ts";
import { interfaceText } from "./interfaceText.ts";
import { TrainingPanel } from "./Training.tsx";
import { Life } from "./Life.tsx";
import { Competitions } from "./Competitions.tsx";
import {
  nationList,
  prepare,
  signCareer,
  upgrade,
  encode,
  decode,
  step,
  type Origin,
} from "@fpls/simulator";
afterEach(() => setLanguage("en"));
it("covers every national association with an SVG", () => {
  expect(nationList.length).toBe(199);
  for (const name of nationList) {
    const src = (flags as Record<string, string>)[name];
    expect(render(<Flag name={name} alone />)).toContain("/flags/" + src);
  }
});
it("has a single selected tab in all supported languages", () => {
  for (const lang of Object.keys(languages)) {
    setLanguage(lang);
    for (const [key, row] of interfaceText) {
      expect(row.length).toBe(8);
      expect(tx(key)).toBeTruthy();
    }
    const markup = render(
      <Tabs
        names={["Table", "Your matches", "Continental", "National teams"]}
        value={2}
        choose={() => {}}
      />,
    );
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(markup).toContain(tx("National teams"));
  }
});
const origin: Origin = {
  position: "LW",
  foot: "Left",
  base: "Ireland",
  childhood: "Street football",
  character: "Leader",
  height: 177,
  weight: 75,
  build: "Explosive",
};
const profile = (age: number, nation: string) => ({
  first: "Ada",
  last: "",
  nation,
  age,
  traits: ["Driven"],
  look: {
    skin: 1,
    hair: 1,
    body: 1,
    hairColor: 1,
    shirt: 0,
    shorts: 1,
    boot: 1,
    color: 2,
    accessory: 2,
  },
});
function create(age = 16) {
  const p = profile(age, "Ireland");
  const offer = prepare(91, age, "Ireland", origin).offers.find(
    (o) => o.kind !== "One-week trial" && o.join <= age,
  )!;
  return signCareer("Ada", "x", 91, p, origin, offer.id);
}
for (const age of [16, 19, 24, 28, 33])
  it(
    "renders original and advanced careers without changing the saved state or next result at age " +
      age,
    () => {
      const old = create(age);
      for (const s of [old, upgrade(old)]) {
        const original = encode(s);
        const noop = () => {};
        const html = render(
          <>
            <TrainingPanel
              s={s}
              busy={false}
              send={noop}
              open={noop}
              coach={() => null}
            />
            <Life s={s} busy={false} send={noop} />
            <Competitions
              slot={s}
              continental={false}
              calendar={false}
              explore={noop}
              review={noop}
            />
          </>,
        );
        expect(html).toContain("My time");
        expect(html).toContain("This week");
        expect(encode(s)).toBe(original);
        const replay = (a: typeof s) => {
          const b = step(
            a,
            { kind: "advance", speed: "Match to match" },
            a.revision,
          );
          return step(b, { kind: "simulate" }, b.revision);
        };
        expect(replay(s)).toEqual(replay(decode(original)));
      }
    },
  );
