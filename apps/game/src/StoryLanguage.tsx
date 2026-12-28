import {load48,lookup48,bundled48} from "./packs48.ts"
import {inbox47} from "./senders47.ts"
import { useEffect, useState } from "react";
import { interfaceText } from "./interfaceText.ts";
import { currentLanguage, tx } from "./language.ts";

type Engine = {
  translate: (s: string) => Promise<string>;
  destroy: () => void;
};
type Pair = { sourceLanguage: string; targetLanguage: string };
type Service = {
  availability: (pair: Pair) => Promise<string>;
  create: (pair: Pair) => Promise<Engine>;
};
const cache = new Map<string, string>();
// Keep translations outside save files. A translated label must never become an answer ID.
export function useStoryLanguage(strings: (string | undefined)[]) {
  const lang = currentLanguage();
  const [failed,fail]=useState("")
  const [loaded,done]=useState("")
  const builtIn=bundled48(lang)&&failed!==lang
  useEffect(()=>{
    if(!bundled48(lang))return
    let current=true
    load48(lang).then(()=>{if(current){done(lang);fail("")}},()=>{if(current)fail(lang)})
    return ()=>{current=false}
  },[lang])
  const api = builtIn?undefined:(globalThis as { Translator?: Service }).Translator;
  const [status, set] = useState("checking"),
    [engine, attach] = useState<{ lang: string; session: Engine }>(),
    [original, show] = useState(false),
    [, refresh] = useState(0);
  const pair = { sourceLanguage: "en", targetLanguage: lang };
  const [request, change] = useState<{ lang: string; job: Promise<Engine> }>();
  const job = request?.lang === lang ? request.job : null;
  function start() {
    if (!api) return;
    set("loading");
    try {
      change({ lang, job: api.create(pair) });
    } catch {
      set("unavailable");
    }
  }
  useEffect(() => {
    let alive = true;
    let session: Engine | undefined;
    if (request && request.lang !== lang) {
      change(undefined);
      attach(undefined);
      return;
    }
    if (lang === "en" || !api) {
      set("unavailable");
      return;
    }
    if (job) {
      job
        .then((result) => {
          if (!alive) {
            result.destroy();
            return;
          }
          session = result;
          attach({ lang, session });
          set("ready");
        })
        .catch(() => {
          if (alive) set("unavailable");
        });
    } else {
      set("checking");
      api
        .availability(pair)
        .then((state) => {
          if (!alive) return;
          if (state === "available" || state==="downloading" || (state==="downloadable"&&navigator.userActivation?.isActive)) start();
          else
            set(
              state === "downloadable" || state === "downloading"
                ? "download"
                : "unavailable",
            );
        })
        .catch(() => {
          if (alive) set("unavailable");
        });
    }
    return () => {
      alive = false;
      session?.destroy();
    };
  }, [lang, job, api, request]);
  // Some browsers require a fresh gesture for a model download.
  useEffect(()=>{
    if(status!=="download"||job||original||lang==="en"||!api)return
    function activate(e:Event){
      if(!e.isTrusted||!navigator.userActivation?.isActive||(e.target as HTMLElement)?.closest?.(".storyLang"))return
      start()
      remove()
    }
    function remove(){window.removeEventListener("click",activate,true);window.removeEventListener("keydown",activate,true)}
    window.addEventListener("click",activate,true);window.addEventListener("keydown",activate,true)
    return remove
  },[status,lang,job,original,api])
  const todo = new Set<string>();
  function local(text = "") {
    if (!text || lang === "en" || original) return text;
    const known = inbox47(text,lang)??tx(text);
    if (known !== text) return known;
    const packed=lookup48(lang,text)
    if(packed)return packed
    // Older saves store one or two consecutive reaction sentences.
    for (let i = text.indexOf(". "); i >= 0; i = text.indexOf(". ", i + 2)) {
      const a = text.slice(0, i + 1),
        b = text.slice(i + 2);
      if (interfaceText.has(a) && interfaceText.has(b))
        return tx(a) + " " + tx(b);
    }
    const translated = cache.get(lang + "|" + text);
    if (translated) return translated;

    return text;
  }
  if (lang !== "en" && !original)
    for (const value of strings)
      if (
        value &&
        !interfaceText.has(value) && !lookup48(lang,value) &&
        local(value) === value &&
        !cache.has(lang + "|" + value)
      )
        todo.add(value);
  const list = JSON.stringify([...todo]);
  useEffect(() => {
    if (original || engine?.lang !== lang || status !== "ready") return;
    let active = true;
    async function translate(session: Engine) {
      let count = 0;
      for (const value of todo) {
        if (!active) return;
        const key = lang + "|" + value;
        if (cache.has(key)) continue;
        try {
          const output = (await session.translate(value)).trim();
          if (!active) return;
          if (output) {
            if (cache.size >= 1500) cache.delete(cache.keys().next().value!);
            cache.set(key, output);
            if (++count % 8 === 0) refresh((x) => x + 1);
          }
        } catch {
          if (active) set("unavailable");
          return;
        }
      }
      if (count) refresh((x) => x + 1);
    }
    void translate(engine.session);
    return () => {
      active = false;
    };
  }, [lang, engine, status, original, list]);
  const controls =
    lang === "en" ? null : (
      <div className="storyLang">
        {builtIn&&loaded!==lang&&!original?tx("Loading…"):status === "download" && !original ? (
          <button onClick={start}>{tx("Download language pack")}</button>
        ) : status === "loading" ? (
          tx("Translating…")
        ) : status === "unavailable" && !original && todo.size>0 && (!builtIn||loaded===lang) ? (
          <small>{tx("Some questions are in English.")}</small>
        ) : null}
        <button className="vLink" onClick={() => show(!original)}>
          {tx(
            original ? "Translate questions on this device" : "Show originals",
          )}
        </button>
      </div>
    );
  return { local, controls };
}
