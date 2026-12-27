import { countryCode } from "./language.ts";
import {
  Component,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { tx, countryName } from "./language.ts";
import flags from "./flagMap.ts";
export const labelOf = (name: string) =>
  /^(Club|Player)\//.test(name)
    ? tx(name.split("/")[0]!)
    : tx(
        (
          {
            "Player details": "Player profile",
            "Personal life": "Life",
            Medical: "Health",
            Fixtures: "Your matches",
            Matchday: "Match day",
          } as Record<string, string>
        )[name] ||
          name ||
          "Career",
      );
export function usePage<T>(key: string, initial: T) {
  const remembered =
    ([
      "league",
      "roundTab",
      "tier",
      "country",
      "scope32",
      "kind32",
      "news32",
      "global35",
      "fixtureFilter",
      "young32",
      "cup32",
      "life",
      "training",
      "life34",
    ].includes(key) ||
      key.startsWith("euTab")) &&
    typeof window !== "undefined" &&
    window.history.state?.career &&
    window.history.state?.p !== "Fixtures";
  const storeKey = () => "fps34." + window.history.state?.career + "." + key;
  function previous() {
    try {
      if (remembered) {
        const v = JSON.parse(sessionStorage.getItem(storeKey()) ?? "null");
        if (typeof v === typeof initial && v !== null) return v as T;
      }
    } catch {}
    return initial;
  }
  const [value, set] = useState<T>(() =>
    typeof window === "undefined"
      ? initial
      : (window.history.state?.view?.[key] ?? previous()),
  );
  function update(v: T, nested?: string) {
    const h = window.history;
    if (nested) {
      h.replaceState({ ...h.state, y: window.scrollY }, "");
      h.pushState({ ...h.state, from: nested, y: 0 }, "");
      window.scrollTo(0, 0);
    }
    h.replaceState({ ...h.state, view: { ...h.state?.view, [key]: v } }, "");
    if (remembered)
      try {
        sessionStorage.setItem(storeKey(), JSON.stringify(v));
      } catch {}
    set(v);
  }
  return [value, update] as const;
}
export function useNavigation(
  hub: boolean,
  id: string,
  cancelMoment: () => void,
) {
  const [panel, show] = useState("");
  const history = window.history;
  const [serial, refresh] = useState(0);
  const h = () => history.state ?? {};
  function reset(p = "") {
    history.replaceState(
      { career: id, p, view: {} },
      "",
      window.location.pathname +
        window.location.search +
        (/^(Club|Player)\/\d+$/.test(p) ? "#" + encodeURIComponent(p) : ""),
    );
    show(p);
  }
  function open(p: string) {
    if (!hub || !p || panel === "Matchday") {
      if (hub && !p && panel && panel !== "Matchday") {
        history.replaceState({ ...h(), y: window.scrollY }, "");
        history.pushState(
          { career: id, p, view: {} },
          "",
          window.location.pathname +
            window.location.search +
            (/^(Club|Player)\/\d+$/.test(p) ? "#" + encodeURIComponent(p) : ""),
        );
        show(p);
        return;
      }
      reset(p);
      return;
    }
    if (h().p === p) return;
    const profile75=["Player details","Profile skills","Career stats","International","Awards","Career review","Medical","Profile contract"]
    if(profile75.includes(panel)&&profile75.includes(p)){
      history.replaceState({...h(),p,y:0},"","#"+encodeURIComponent(p))
      show(p)
      return
    }
    history.replaceState(
      { ...h(), career: id, y: window.scrollY, p: panel },
      "",
    );
    history.pushState(
      {
        career: id,
        p,
        from: panel,
        view: {},
        area: ["League", "Training", "Personal life", "Inbox"].includes(p)
          ? p
          : /^(Club|Player)\/|^(Settings|Account & cloud saves|Load career|Save centre)$/.test(
                p,
              )
            ? (h().area ?? panel)
            : undefined,
      },
      "",
      "#" + encodeURIComponent(p),
    );
    show(p);
  }
  function back() {
    if (hub && h().career === id && h().from !== undefined) history.back();
    else reset();
  }
  useEffect(() => {
    if (!hub) return;
    history.scrollRestoration = "manual";
    if (h().career !== id) reset(panel);
    const pop = () => {
      if (panel === "Matchday" && h().p !== "Matchday") {
        cancelMoment();
        return;
      }
      show(h().career === id ? h().p || "" : "");
      refresh((v) => v + 1);
    };
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      history.scrollRestoration = "auto";
    };
  }, [hub, id, panel, cancelMoment]);
  useLayoutEffect(() => {
    if (hub) {
      document
        .querySelector<HTMLElement>(".vPage h2")
        ?.focus({ preventScroll: true });
      window.scrollTo(0, h().y || 0);
    }
  }, [panel, serial, hub]);
  return { panel, setPanel: open, back, from: h().from || "", serial };
}
export function Flag({
  name,
  size = 24,
  alone = false,
}: {
  name?: string;
  size?: number;
  alone?: boolean;
}) {
  if (!name) return null;
  const svg75:Record<string,string>={RU:'<path fill="white" d="M0 0h30v18H0z"/><path fill="#0039a6" d="M0 6h30v6H0z"/><path fill="#d52b1e" d="M0 12h30v6H0z"/>',CD:'<path fill="#007fff" d="M0 0h30v18H0z"/><path stroke="#ffda00" stroke-width="7" d="M-1 19L31 -1"/><path stroke="#ce1021" stroke-width="5" d="M-1 19L31 -1"/><path fill="#ffda00" d="M5 1l1 3h3L6.5 6l1 3L5 7 2 9l1-3-2-2h3z"/>',PS:'<path d="M0 0h30v18H0z"/><path fill="white" d="M0 6h30v6H0z"/><path fill="#007a3d" d="M0 12h30v6H0z"/><path fill="#ce1126" d="M0 0l11 9L0 18z"/>'}
  const code75=countryCode(name)??""
  if(svg75[code75])return <svg role="img" aria-label={countryName(name)} className="vFlag" width={size} height={size*.75} viewBox="0 0 30 18" dangerouslySetInnerHTML={{__html:svg75[code75]!}}/>
  const file = (flags as Record<string, string>)[
    name === "United States" ? "USA" : name === "Türkiye" ? "Turkey" : name
  ];
  if (!file) {
    const code = countryCode(name);
    return code ? (
      <span className="vFlag" title={countryName(name)}>
        {Array.from(code, (c) =>
          String.fromCodePoint(c.charCodeAt(0) + 127397),
        ).join("")}
      </span>
    ) : alone ? (
      <>{countryName(name)}</>
    ) : null;
  }
  return (
    <img
      className="vFlag"
      decoding="async"
      loading="lazy"
      width={size}
      height={size * 0.75}
      alt={alone ? countryName(name) : ""}
      title={countryName(name)}
      src={"/flags/" + file}
      onError={(e) => {
        console.warn("Missing flag", name);
        if (!alone) e.currentTarget.hidden = true;
      }}
    />
  );
}
export function Tabs({
  names,
  value,
  choose,
}: {
  names: string[];
  value: number;
  choose: (n: number) => void;
}) {
  const selected = useRef<HTMLButtonElement>(null);
  const label = tx(names[value] ?? "");
  useLayoutEffect(() => {
    const el = selected.current,
      parent = el?.parentElement;
    if (!parent || !el || parent.scrollWidth <= parent.clientWidth) return;
    const a = el.getBoundingClientRect(),
      b = parent.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right)
      parent.scrollLeft += a.left - b.left + (a.width - b.width) / 2;
  }, [value, label]);
  return (
    <div
      className="vTabs"
      role="group"
      onKeyDown={(e) => {
        const list = Array.from(e.currentTarget.querySelectorAll("button"));
        const i = list.indexOf(e.target as HTMLButtonElement);
        if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
        const dir = document.documentElement.dir === "rtl" ? -1 : 1;
        const n =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? list.length - 1
              : e.key === "ArrowRight"
                ? i + dir
                : e.key === "ArrowLeft"
                  ? i - dir
                  : null;
        if (n === null) return;
        e.preventDefault();
        list[(n + list.length) % list.length]?.focus();
      }}
    >
      {names.map((name, i) => (
        <button
          type="button"
          ref={i === value ? selected : null}
          key={name}
          aria-pressed={value === i}
          onClick={() => choose(i)}
        >
          {tx(name)}
        </button>
      ))}
    </div>
  );
}
export function Country({
  items,
  value,
  choose,
}: {
  items: string[];
  value: string;
  choose: (c: string) => void;
}) {
  const [open, set] = useState(false),
    [query, type] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const aliases:Record<string,string>={TR:"turkey turkiye",US:"usa united states america",CI:"ivory coast cote d'ivoire",NL:"holland netherlands"}
  const norm=(x:string)=>x.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/ı/g,"i").trim()
  const options = items.filter((c) =>
    norm([countryName(c),c,aliases[countryCode(c)??""]].join(" ")).includes(norm(query)),
  );
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <div
      ref={root}
      className="vPicker"
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "Escape") {
          e.stopPropagation();
          set(false);
          root.current?.querySelector("button")?.focus();
        }
        const b = Array.from(
          root.current!.querySelectorAll<HTMLButtonElement>("section button"),
        );
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          b[
            (b.indexOf(document.activeElement as HTMLButtonElement) +
              (e.key === "ArrowDown" ? 1 : -1) +
              b.length) %
              b.length
          ]?.focus();
        }
        if (
          e.key === "Enter" &&
          !e.nativeEvent.isComposing &&
          e.target instanceof HTMLInputElement
        )
          {e.preventDefault();b[0]?.click();}
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          type("");
          set(!open);
        }}
      >
        {value && <Flag name={value} />}
        {value ? countryName(value) : tx("Select nationality")} ⌄
      </button>
      {open && (
        <section>
          <input
            autoFocus
            type="search"
            enterKeyHint="search"
            autoCapitalize="none"
            spellCheck={false}
            aria-label={tx("Search country")}
            placeholder={tx("Search country")}
            value={query}
            onChange={(e) => type(e.target.value)}
          />
          {options.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => {
                choose(c);
                set(false);
                root.current?.querySelector("button")?.focus();
              }}
            >
              <Flag name={c} />
              {countryName(c)}
            </button>
          ))}
          {!options.length && tx("No results")}
        </section>
      )}
    </div>
  );
}

export class ScreenBoundary extends Component<{
  children: ReactNode;
  leave: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="vPage" role="alert">
        <button className="vLink" onClick={this.props.leave}>
          ‹ {tx("Career")}
        </button>
        <button
          className="option"
          onClick={() => this.setState({ failed: false })}
        >
          {tx("Try again")}
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
