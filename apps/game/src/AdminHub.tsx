import { useEffect, useState } from "react";
import { api } from "./feedbackApi.ts";
import { Admin, ClubEditor } from "./Feedback.tsx";
import { Operations } from "./Operations.tsx";
import { Engagement } from "./Engagement.tsx";
import { Traffic } from "./Traffic.tsx";
import { Players } from "./Players.tsx";
import "./AdminHub.css";

const production = location.hostname === "footballplayersimulator.com";
const sections = [
  ["home", "Overview", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
  ["stats", "Player statistics", "M2 12h5l3-9 4 18 3-9h5"],
  ["reports", "Reports", "M4 4h16v13H9l-5 4z M8 9h8 M8 13h5"],
  [
    "players",
    "Players",
    "M15 21v-2a7 5 0 0 0-14 0v2 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4q6 3 0 7 M17 15q5 1 5 6",
  ],
  [
    "visitors",
    "Visitor statistics",
    "M2 12Q12 -3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  ],
  ["gameplay", "Gameplay & retention", "M4 20v-6 M10 20V9 M16 20V4 M22 20V8"],
  ["clubs", "Club identities", "M4 5l8-3 8 3v7q0 6-8 10-8-4-8-10z M12 3v18"],
  ["services", "Infrastructure", "M3 4h18v6H3z M3 14h18v6H3z M7 7h1 M7 17h1"],
  ["tools", "Sites & tools", "M13 4h7v7 M20 4L10 14 M9 5H4v15h15v-5"],
] as const;
const selected = () =>
  sections.find((s) => s[0] === location.hash.slice(1)) || sections[0];
type Live = {
  online: number;
  signed: number;
  guests: number;
  days: { day: string; peak: number; starts: number }[];
};
type Ops = {
  newReports: number;
  openBugs: number;
  accounts: number;
  slots: number;
  mode: string;
  stage: string;
};
type Links = Record<string, [string, string][]>;
function sites(base: string): [string, string][] {
  return [
    ["Website", base + "/"],
    ["Play", base + "/play"],
    ["Report dashboard", base + "/admin-reports"],
    ["Submit feedback", base + "/report"],
    ["Updates", base + "/updates"],
    ["Sitemap", base + "/sitemap.xml"],
    ["Indexing rules", base + "/robots.txt"],
  ];
}
export default function AdminHub({ signOut }: { signOut: () => void }) {
  const [[key, title], pick] = useState(selected);
  const [tools, allow] = useState<Links>(),
    [error, fail] = useState(""),
    [live, set] = useState<Live>(),
    [ops, show] = useState<Ops>(),
    [stamp, time] = useState("");
  const [refresh, reload] = useState(0);
  useEffect(() => {
    document.title = "Admin dashboard | FPS 27";
    const change = () => {
      pick(selected());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    let seq = 0;
    async function update() {
      if (document.hidden) return;
      const n = ++seq;
      try {
        const links = await api("board", { action: "tools" });
        if (n !== seq) return;
        if (location.pathname === "/play")
          history.replaceState(null, "", "/admin/" + location.hash);
        allow(links);
        fail("");
        if (key !== "home" && key !== "stats") return;
        const [a, b] = await Promise.all([
          api("board", { action: "stats" }),
          key === "home" ? api("operations", {}) : null,
        ]);
        if (n !== seq) return;
        if (b && b.stage !== (production ? "production" : "test")) throw 403;
        set(a);
        show(b);
        time(new Date().toLocaleTimeString("en-IE"));
      } catch (e) {
        if (n !== seq) return;
        set(undefined);
        show(undefined);
        if (e === 403) {
          allow(undefined);
          fail("This account does not have owner access.");
        } else fail("Could not refresh the dashboard. Check your connection.");
      }
    }
    const timer = setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    void update();
    return () => {
      seq++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [key, refresh]);
  async function changeAccount() {
    try {
      await api("logout", {});
      try {
        localStorage.setItem("fps.session", crypto.randomUUID());
      } catch {}
      signOut();
    } catch {
      fail("Could not sign out. Please retry.");
    }
  }
  const prompt = error && (
    <div role="alert">
      {error} <button onClick={() => reload((v) => v + 1)}>Retry</button>{" "}
      {!tools && (
        <button onClick={changeAccount}>Sign out and change account</button>
      )}
    </div>
  );
  const today = live?.days[0];
  const week = live?.days.slice(0, 7).reverse() || [];
  const max = Math.max(1, ...week.map((d) => d.peak));
  return (
    <div id="hub27" lang="en" dir="ltr">
      <header>
        <div>
          <b>
            FPS <i>27</i>
          </b>
          <strong>Admin dashboard</strong>
          <small>{production ? "PRODUCTION" : "TEST"}</small>
          <a href="/play">Open game ↗</a>
        </div>
      </header>
      {!tools ? (
        <article>{prompt || "Checking owner access…"}</article>
      ) : (
        <div className="work">
          <nav aria-label="Admin tools">
            {sections.map(([id, label, path]) => (
              <a
                href={"#" + id}
                key={id}
                aria-current={key === id ? "page" : undefined}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={path} />
                </svg>
                {label}
              </a>
            ))}
          </nav>
          <article>
            <div className="heading">
              <h1>{title}</h1>
              {["home", "stats"].includes(key) && (
                <button onClick={() => reload((v) => v + 1)}>Refresh</button>
              )}
            </div>
            {prompt}
            {key === "home" || key === "stats" ? (
              live ? (
                <>
                  <p>Updated {stamp} · Refreshes every 30 seconds</p>
                  <div className="figures">
                    {(
                      [
                        ["Players online", live.online, "stats"],
                        ["Guests", live.guests, "stats"],
                        ["Signed in", live.signed, "stats"],
                        ["Peak today", today?.peak, "stats"],
                      ] as const
                    ).map(([label, n, id]) => (
                      <a href={"#" + id} key={label}>
                        {label}
                        <b>{n}</b>
                      </a>
                    ))}
                  </div>
                  {key === "home" ? (
                    <>
                      <div className="columns">
                        <section>
                          <h2>Peak players online</h2>
                          <p>Last 7 days · Dublin time</p>
                          <div className="bars">
                            {week.map((d) => (
                              <div key={d.day}>
                                <b>{d.peak}</b>
                                <span
                                  style={{
                                    height: Math.max(3, (80 * d.peak) / max),
                                  }}
                                />
                                {d.day.slice(8)}/{d.day.slice(5, 7)}
                              </div>
                            ))}
                          </div>
                          <a href="#stats">30-day history ›</a>
                        </section>
                        <section>
                          <h2>At a glance</h2>
                          {[
                            ["Careers started today", today?.starts, "stats"],
                            ["New reports", ops?.newReports, "reports"],
                            ["Open bugs", ops?.openBugs, "reports"],
                            ["Accounts", ops?.accounts, "players"],
                            ["Cloud saves", ops?.slots, "services"],
                          ].map(([label, n, id]) => (
                            <a className="metric" key={label} href={"#" + id}>
                              {label}
                              <b>{n ?? "–"} ›</b>
                            </a>
                          ))}
                        </section>
                      </div>
                      <h2>Quick access</h2>
                      <div className="links">
                        {[
                          ["reports", "Review feedback"],
                          ["players", "Manage players"],
                          [
                            "clubs",
                            production
                              ? "Club editor · TEST"
                              : "Edit club identities",
                          ],
                          [
                            "services",
                            production
                              ? "Service checks"
                              : "Service checks & beta",
                          ],
                          ["gameplay", "Gameplay analytics"],
                          ["tools", "Cloudflare, Google & GitHub"],
                        ].map(([id, label]) => (
                          <a key={id} href={"#" + id}>
                            {label} <b>›</b>
                          </a>
                        ))}
                      </div>
                    </>
                  ) : (
                    <section>
                      <h2>Last 30 days · Dublin time</h2>
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Peak online</th>
                            <th>Careers started</th>
                          </tr>
                        </thead>
                        <tbody>
                          {live.days.map((d) => (
                            <tr key={d.day}>
                              <td>{d.day}</td>
                              <td>{d.peak}</td>
                              <td>{d.starts}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  )}
                </>
              ) : (
                !error && "Loading statistics…"
              )
            ) : key === "tools" ? (
              <>
                <p>
                  Links open in a new tab. Production tools affect the live
                  game.
                </p>
                {Object.entries({
                  TEST: sites("https://test.footballplayersimulator.com"),
                  ...tools,
                  Production: sites("https://footballplayersimulator.com"),
                }).map(([name, items]) => (
                  <section key={name}>
                    <h2>{name}</h2>
                    <div className="links">
                      {items.map(([label, href]) => (
                        <a
                          key={href}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {label}
                          <b>↗</b>
                        </a>
                      ))}
                    </div>
                  </section>
                ))}
              </>
            ) : key === "reports" ? (
              <Admin reportsOnly />
            ) : (
              <div key={key} className="tickets admin">
                {key === "services" && <Operations expanded />}
                {key === "clubs" &&
                  (production ? (
                    <section>
                      <h2>Club editor</h2>
                      <p>
                        Club edits are restricted to TEST. Live club data is
                        protected.
                      </p>
                      <a
                        href="https://test.footballplayersimulator.com/admin/#clubs"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open TEST editor ↗
                      </a>
                    </section>
                  ) : (
                    <ClubEditor expanded />
                  ))}
                {key === "visitors" && <Traffic expanded />}
                {key === "players" && <Players expanded />}
                {key === "gameplay" && <Engagement expanded />}
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
