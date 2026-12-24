import { release } from "./release.ts";
import { loadIdentity } from "./identity33.ts";
import { Engagement } from "./Engagement.tsx";
import { Players } from "./Players.tsx";
import { Operations } from "./Operations.tsx";
import { Traffic } from "./Traffic.tsx";
import { api } from "./feedbackApi.ts";
import { localized } from "./sitePaths.ts";
import { useEffect, useState, useRef } from "react";
import { siteText as t } from "./siteCopy.ts";
// Session counts only. No error content or automatic submission.
let failures = 0;
function countFailure() { failures = Math.min(999, failures + 1); }
if (typeof window !== "undefined") {
  window.addEventListener("error", countFailure);
  window.addEventListener("unhandledrejection", countFailure);
}
import "./feedback.css";
const reports = ["bug", "idea", "feedback"] as const,
  enquiries = ["general", "account", "rights"] as const;
const kinds = [...reports, ...enquiries] as const;
const stages = [
  "New",
  "Investigating",
  "In progress",
  "Testing",
  "Resolved",
  "Closed",
];
async function resize(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  )
    throw Error();
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.84, 0.65, 0.42]) {
      const src = canvas.toDataURL("image/jpeg", quality);
      if (src.startsWith("data:image/jpeg;") && src.length <= 700000)
        return src;
    }
    throw Error();
  } finally {
    bitmap.close();
  }
}
export function Feedback({
  screen = "Web",
  contact = false,
}: {
  contact?: boolean;
  screen?: string;
}) {
  const [kind, pick] = useState<string>(contact ? "general" : "bug"),
    [image, attach] = useState(""),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [id, done] = useState(""),
    [include, toggle] = useState(false);
  const [pilot, choose] = useState("");
  const prefix = pilot ? "[Beta 16.15.5 " + pilot + "] " : "";
  const [dimensions, measure] = useState("");
  useEffect(() => {
    if (!include) return;
    const update = () =>
      measure(window.innerWidth + " × " + window.innerHeight);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [include]);
  const diagnostics =
    include && !contact
      ? [
          "FPS27 " + release,
          document.documentElement.lang,
          screen.slice(0, 250),
          dimensions,
          "Errors: " + failures,
          navigator.userAgent.slice(0, 350),
        ].join(" · ")
      : "";
  const file = useRef<HTMLInputElement>(null);
  if (id)
    return (
      <section className="tickets" role="status">
        <h2>{t("received")}</h2>
        <strong dir="ltr">#{id}</strong>
        <button
          onClick={() => {
            done("");
            choose("");
            attach("");
            toggle(false);
          }}
        >
          {t(contact ? "contact" : "report")} +
        </button>
      </section>
    );
  return (
    <form
      method="post"
      className="tickets"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        if (pilot && String(fields.subject).length + prefix.length > 120) {
          warn(t("subject") + " · ≤ " + (120 - prefix.length));
          return;
        }
        wait(true);
        warn("");
        try {
          const response = await api("report", {
            ...fields,
            ...(pilot && !contact ? {subject: prefix + fields.subject} : {}),
            kind,
            image,
            diagnostics,
          });
          if (!response.id) throw Error();
          done(response.id);
        } catch (err) {
          warn(t(err === 429 ? "limit" : "failed"));
        } finally {
          wait(false);
        }
      }}
    >
      <p>
        {t("privacy")}{" "}
        <a
          href={localized("/privacy-policy")}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("policy")} ↗
        </a>
      </p>
      <label>
        {t(contact ? "contact" : "report")}
        <select value={kind} onChange={(e) => pick(e.target.value)}>
          {(contact ? enquiries : reports).map((k) => (
            <option key={k} value={k}>
              {t(k)}
            </option>
          ))}
        </select>
      </label>
      {!contact && globalThis.location?.hostname === "test.footballplayersimulator.com" && (
        <label>
          Beta 16.15.5 · {t("optional")}
          <select value={pilot} onChange={(e) => choose(e.target.value)}>
            <option value="">—</option>
            {["iPhone Safari", "Android Chrome", "Desktop"].flatMap(device =>
              t("pilotTasks").split(",").map(task =>
                <option key={device+task}>{device} · {task}</option>))}
          </select>
        </label>
      )}
      <label>
        {t("subject")}
        <input name="subject" required pattern=".*\S.*" maxLength={pilot ? 120 - prefix.length : 120} />
      </label>
      <label>
        {t("details")}
        <textarea
          name="description"
          onInput={(e) =>
            e.currentTarget.setCustomValidity(
              e.currentTarget.value.trim() ? "" : t("details"),
            )
          }
          rows={5}
          maxLength={3000}
          required
          placeholder={kind === "bug" ? t("steps") : ""}
        />
      </label>
      <label>
        Email {contact ? "*" : " · " + t("optional")}
        <input
          required={contact}
          type="email"
          name="email"
          maxLength={254}
          pattern=".+@.+\..+"
        />
      </label>
      {!contact && (
        <>
          {" "}
          <label>
            {t("shot")} · {t("optional")} (PNG, JPG, WebP ≤ 8 MB)
            <input
              type="file"
              ref={file}
              disabled={busy}
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const input = e.currentTarget,
                  f = input.files?.[0];
                attach("");
                warn("");
                if (!f) return;
                wait(true);
                try {
                  attach(await resize(f));
                } catch {
                  input.value = "";
                  warn(t("shot") + " ✕ · JPG / PNG / WebP ≤ 8 MB");
                } finally {
                  wait(false);
                }
              }}
            />
          </label>
          {image && (
            <>
              <img src={image} alt={t("shot")} />
              <button
                type="button"
                onClick={() => {
                  attach("");
                  file.current!.value = "";
                }}
              >
                × {t("shot")}
              </button>
            </>
          )}
          <label className="consent">
            <input
              type="checkbox"
              disabled={busy}
              checked={include}
              onChange={(e) => toggle(e.target.checked)}
            />
            {t("diag")}
          </label>
          {include && <small dir="ltr">{diagnostics}</small>}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="ticketSend" disabled={busy}>
        {busy ? "…" : t("send") + " ↗"}
      </button>
    </form>
  );
}
type Ticket = {
  id: string;
  created: number;
  kind: (typeof kinds)[number];
  subject: string;
  description: string;
  email: string;
  diagnostics: string;
  image: string;
  member: number;
  status: string;
  note: string;
  revision: number;
  attached: number;
};
type List = {
  items: Ticket[];
  more: boolean;
  counts: { status: string; total: number }[];
};
export function ClubEditor({expanded=false}={}) {
 if(location.hostname==="footballplayersimulator.com")return <a href="https://test.footballplayersimulator.com/admin/#clubs" target="_blank" rel="noopener noreferrer">Club editor · TEST ↗</a>
 return (          <details open={expanded}>
            <summary>Club identities</summary>
            <button
              onClick={async (e) => {
                const box = e.currentTarget.parentElement!;
                await loadIdentity();
                (window as any).editClubs(box);
              }}
            >
              Open editor
            </button>
          </details>)
}
export function Admin({reportsOnly=false}={}) {
  const [list, set] = useState<List>(),
    [detail, view] = useState<Ticket>(),
    [status, filter] = useState(""),
    [kind, type] = useState(""),
    [query, search] = useState(""),
    [offset, page] = useState(0),
    [refresh, reload] = useState(0),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [notice, say] = useState("");
  function fail(code: unknown) {
    if (code === 403) {
      set(undefined);
      view(undefined);
      warn("Sign in with the authorised Google account, then return here.");
    } else
      warn(
        code === 409
          ? "This report changed. Reopen it before saving."
          : "Unable to load or save reports. Try again.",
      );
  }
  useEffect(() => {
    let active = true;
    warn("");
    set(undefined);
    api("reports", { status, kind, query, offset })
      .then((data) => {
        if (active) set(data);
      })
      .catch((e) => {
        if (active) fail(e);
      });
    return () => {
      active = false;
    };
  }, [status, kind, query, offset, refresh]);
  async function open(id: string, update?: Ticket) {
    wait(true);
    warn("");
    say("");
    try {
      const entry = await api(
        update ? "review" : "ticket",
        update
          ? {
              id,
              status: update.status,
              note: update.note,
              revision: update.revision,
            }
          : { id },
      );
      view(entry);
      if (update) {
        say("Saved · " + entry.status);
        reload((n) => n + 1);
      }
    } catch (e) {
      fail(e);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="tickets admin" lang="en" dir="ltr">
      {!reportsOnly && <a href="/admin/">‹ Admin dashboard</a>}
      {error && (
        <p role="alert">
          {error} <a href="/play">Open game ↗</a>
        </p>
      )}
      {!reportsOnly && list && !detail && (
        <>
          <Operations />
          <ClubEditor/>
        </>
      )}
      {!reportsOnly && list && !detail && <><Players/><Engagement/><Traffic/></>}
      {detail ? (
        <>
          <button
            disabled={busy}
            onClick={() => {
              view(undefined);
              warn("");
              say("");
            }}
          >
            ‹ All reports
          </button>
          <small>
            #{detail.id} · {new Date(detail.created).toLocaleString()} ·{" "}
            {detail.member ? "Signed in" : "Guest"} · {detail.kind}
          </small>
          <h2>{detail.subject}</h2>
          <p>{detail.description}</p>
          {detail.email && <strong dir="ltr">{detail.email}</strong>}
          {detail.diagnostics && <small>{detail.diagnostics}</small>}
          {detail.image && <img src={detail.image} alt="Player screenshot" />}
          <label>
            Status
            <select
              disabled={busy}
              value={detail.status}
              onChange={(e) => {
                say("");
                view({ ...detail, status: e.target.value });
              }}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Internal notes
            <textarea
              disabled={busy}
              rows={4}
              maxLength={2000}
              value={detail.note}
              onChange={(e) => {
                say("");
                view({ ...detail, note: e.target.value });
              }}
            />
          </label>
          <button
            className="ticketSend"
            disabled={busy}
            onClick={() => open(detail.id, detail)}
          >
            Save changes
          </button>
          <strong role="status">{notice}</strong>
        </>
      ) : (
        <>
          <div className="ticketFilters">
            <select
              aria-label="Status"
              value={status}
              onChange={(e) => {
                filter(e.target.value);
                page(0);
              }}
            >
              <option value="">All statuses</option>
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s} ({list?.counts.find((c) => c.status === s)?.total ?? 0})
                </option>
              ))}
            </select>
            <select
              aria-label="Type"
              value={kind}
              onChange={(e) => {
                type(e.target.value);
                page(0);
              }}
            >
              <option value="">All categories</option>
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <form
            className="ticketFilters"
            onSubmit={(e) => {
              e.preventDefault();
              search(String(new FormData(e.currentTarget).get("q")));
              page(0);
              reload((n) => n + 1);
            }}
          >
            <input
              name="q"
              maxLength={120}
              placeholder="Reference or keywords"
              aria-label="Search reports"
            />
            <button>Search / refresh</button>
          </form>
          {!list && !error && "Loading…"}
          {list?.items.length === 0 && "No reports found."}
          {list?.items.map((r) => (
            <button
              className="ticketRow"
              key={r.id}
              disabled={busy}
              onClick={() => open(r.id)}
            >
              <small>
                {r.status} · {r.kind} · {new Date(r.created).toLocaleString()}{" "}
                {r.attached ? " · Image" : ""}
              </small>
              <b>{r.subject}</b>
              <small>#{r.id}</small>
            </button>
          ))}
          {offset > 0 && (
            <button onClick={() => page(offset - 20)}>Previous</button>
          )}
          {list?.more && (
            <button onClick={() => page(offset + 20)}>Next</button>
          )}
        </>
      )}
    </section>
  );
}

export function ReviewLink() {
  const [allowed, set] = useState(false);
  useEffect(() => {
    let active = true;
    api("reviewer", {})
      .then((value) => {
        if (active) set(value.admin === true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return allowed ? (
    <a href="/admin/" target="_blank" rel="noopener noreferrer">
      Admin dashboard ↗
    </a>
  ) : null;
}
