/* FPS 27 club badges. One file, no other library. Every badge is drawn from data: colours + shirt pattern + a simple shape + three letters.
   No badge copies a real one, and no picture files are needed.
   ClubCrests.svg(club, {letters:true})   -> text of an <svg>
   ClubCrests.shirt(club, "9")            -> shirt in the club's pattern
   ClubCrests.kits(home, away)            -> {home:{main,ring,text}, away:{main,ring,text}, keeper} for the match, always easy to tell apart
   club = one entry of clubs.json: {colors:["#..","#.."], pattern:"stripes", shape:0-6, code:"GAL"} */
(function (root) {
  "use strict";
  const SH = [
    "M27 3 50 9v24c0 13-10 19-23 24C14 52 4 46 4 33V9z",
    "M27 3a27 27 0 1 1 0 54 27 27 0 0 1 0-54z",
    "M5 5h44v28c0 12-9 18-22 24C14 51 5 45 5 33z",
    "M27 3 50 16v28L27 57 4 44V16z",
    "M4 8c8 2 16 0 23-5 7 5 15 7 23 5v26c0 12-10 18-23 23C14 52 4 46 4 34z",
    "M27 3c14 0 22 10 22 27S41 57 27 57 5 47 5 30 13 3 27 3z",
    "M7 4h40l3 8v24L27 57 4 36V12z",
  ];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)),
    lum = (h) => {
      const [a, b, c] = rgb(h).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * a + 0.7152 * b + 0.0722 * c;
    },
    dist = (a, b) => {
      const x = rgb(a),
        y = rgb(b),
        m = (x[0] + y[0]) / 2;
      return Math.sqrt(
        (2 + m / 256) * (x[0] - y[0]) ** 2 +
          4 * (x[1] - y[1]) ** 2 +
          (2 + (255 - m) / 256) * (x[2] - y[2]) ** 2,
      );
    },
    mix = (a, b, t) =>
      "#" +
      rgb(a)
        .map((v, i) =>
          Math.round(v + (rgb(b)[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
  let n = 0;
  function fill(c, x, y, w, h) {
    const [a, b, d] = c.colors,
      e = d || b,
      R = (X, Y, W, H, f) =>
        `<rect x="${(x + X * w).toFixed(1)}" y="${(y + Y * h).toFixed(1)}" width="${(W * w).toFixed(1)}" height="${(H * h).toFixed(1)}" fill="${f}"/>`,
      P = (p, f) =>
        `<path d="M${p.map((q) => (x + q[0] * w).toFixed(1) + " " + (y + q[1] * h).toFixed(1)).join("L")}z" fill="${f}"/>`,
      all = R(0, 0, 1, 1, a);
    switch (c.pattern) {
      case "stripes":
        return (
          all +
          [0, 1, 2]
            .map((i) => R(0.143 + i * 0.286, 0, 0.143, 1, i === 1 ? e : b))
            .join("")
        );
      case "hoops":
        return (
          all +
          [0, 1, 2]
            .map((i) => R(0, 0.14 + i * 0.28, 1, 0.14, i === 1 ? e : b))
            .join("")
        );
      case "halves":
        return all + R(0.5, 0, 0.5, 1, b) + (d ? R(0.46, 0, 0.08, 1, d) : "");
      case "sash":
        return (
          all +
          P(
            [
              [-0.1, 0.1],
              [0.16, -0.12],
              [1.1, 0.8],
              [0.84, 1.05],
            ],
            b,
          )
        );
      case "chevron":
        return (
          all +
          P(
            [
              [0, 0.2],
              [0.5, 0.52],
              [1, 0.2],
              [1, 0.42],
              [0.5, 0.74],
              [0, 0.42],
            ],
            b,
          )
        );
      case "quarters":
        return all + R(0.5, 0, 0.5, 0.5, b) + R(0, 0.5, 0.5, 0.5, b);
      case "band":
        return all + R(0, 0.33, 1, 0.3, b) + (d ? R(0, 0.63, 1, 0.08, d) : "");
      case "centre":
        return (
          all +
          R(0.34, 0, 0.32, 1, b) +
          (d ? R(0.3, 0, 0.04, 1, d) + R(0.66, 0, 0.04, 1, d) : "")
        );
      case "cross":
        return all + R(0.4, 0, 0.2, 1, b) + R(0, 0.34, 1, 0.18, b);
      case "diagonal":
        return (
          all +
          P(
            [
              [1, 0],
              [1, 1],
              [0, 1],
            ],
            b,
          )
        );
      case "edge":
        return all + R(0, 0, 0.2, 1, b) + R(0.8, 0, 0.2, 1, b);
      default:
        return all + R(0, 0, 1, 0.2, b) + (d ? R(0, 0.2, 1, 0.07, d) : "");
    }
  }
  const line = (c) => {
    const k = [...c.colors].sort((a, b) => lum(b) - lum(a))[0];
    return lum(k) > 0.18 ? k : mix(k, "#ffffff", 0.6);
  };
  function svg(c, o = {}) {
    const id = "cc" + ++n,
      s = SH[c.shape % SH.length],
      k = line(c),
      dark = [...c.colors].sort((a, b) => lum(a) - lum(b))[0],
      bg = lum(dark) < 0.2 ? dark : "#13202e";
    return `<svg ${o.class ? `class="${o.class}" ` : ""}viewBox="0 0 54 60" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}><clipPath id="${id}"><path d="${s}"/></clipPath><g clip-path="url(#${id})">${fill(c, 3, 2, 48, 56)}${o.letters ? `<rect x="0" y="22.5" width="54" height="16.5" fill="${bg}"/><path d="M0 22.5h54M0 39h54" stroke="${k}" stroke-width="1.4"/><text x="27" y="35.6" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="${c.code.length > 3 ? 13 : 15}" letter-spacing=".6" fill="#fff">${c.code}</text>` : ""}</g><path d="${s}" fill="none" stroke="#07111b" stroke-width="5"/><path d="${s}" fill="none" stroke="${k}" stroke-width="${o.letters ? 2.6 : 3.6}"/></svg>`;
  }
  const BODY =
    "M34 20 18 29 10 47l14 7 3-6v34h46V48l3 6 14-7-8-18-16-9c-3 6-8 9-16 9s-13-3-16-9z";
  function shirt(c, t, o = {}) {
    const id = "cs" + ++n,
      a = c.colors[0],
      busy = !["plain", "edge", "band"].includes(c.pattern),
      tx = busy || lum(a) < 0.32 ? "#ffffff" : "#0b1622";
    return `<svg ${o.class ? `class="${o.class}" ` : ""}viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="10" fill="#0d1b29"/><clipPath id="${id}"><path d="${BODY}"/></clipPath><g clip-path="url(#${id})">${fill({ ...c, pattern: c.pattern === "plain" ? "none" : c.pattern, colors: c.colors }, 27, 18, 46, 64).replace(/^/, `<rect x="8" y="18" width="84" height="66" fill="${c.pattern === "edge" || c.pattern === "plain" ? c.colors[c.pattern === "edge" ? 1 : 0] : a}"/>`)}${c.pattern === "plain" ? `<rect x="27" y="18" width="46" height="66" fill="${a}"/><path d="M8 50l18 9M92 50l-18 9" stroke="${c.colors[1]}" stroke-width="5"/>` : ""}</g><path d="${BODY}" fill="none" stroke="${line(c)}" stroke-width="2"/><path d="M34 20c3 6 8 9 16 9s13-3 16-9" fill="none" stroke="${c.colors[1]}" stroke-width="3"/><text x="50" y="66" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="27" fill="${tx}" ${busy ? 'stroke="#0b1622" stroke-width="5" paint-order="stroke" stroke-linejoin="round"' : ""}>${t}</text></svg>`;
  }
  /* one colour that is always visible on the dark screen and on the pitch */
  const PITCH = "#14402e",
    ok = (c) => lum(c) > 0.09 && dist(c, PITCH) > 150;
const sat=h=>{const v=rgb(h);return Math.max(...v)-Math.min(...v)};
/* a dark club colour (claret, navy) is made lighter, so the shirt stays the club's first colour. Black shirts use the second colour */
function visible(c){const f=c.colors[0];if(ok(f))return f;if(sat(f)>60)for(const t of[.12,.2,.28,.36])if(ok(mix(f,"#ffffff",t)))return mix(f,"#ffffff",t);return c.colors.find(ok)||mix(f,"#ffffff",.55)}
  function kits(h, a) {
    const H = visible(h),
      ring = (c, m) => {
        const near = dist(m, PITCH) < 330;
        return (
          c.colors.find((x) => dist(x, m) > 120 && (!near || lum(x) > 0.3)) ||
          (near ? "#f4f7fa" : "#07111b")
        );
      },
      L = [visible(a),...a.colors.filter(ok), "#f4f7fa", "#ffd23f", "#8fd0ff"],
      A =
        L.find((x) => dist(x, H) > 210) ||
        L.sort((x, y) => dist(y, H) - dist(x, H))[0];
    const tx = (m, r) => (lum(m) > 0.3 ? "#07111b" : "#ffffff"),
      GK = ["#ffd23f", "#ff6ec7", "#39e0c0", "#ff8a3c", "#c9a2ff", "#e9eef2"]
        .map((k) => [k, Math.min(dist(k, H), dist(k, A), dist(k, PITCH) * 1.4)])
        .sort((x, y) => y[1] - x[1])[0][0];
    return {
      home: { main: H, ring: ring(h, H), text: tx(H) },
      away: { main: A, ring: ring(a, A), text: tx(A) },
      keeper: GK,
    };
  }
  root.ClubCrests = { fill, svg, shirt, kits, visible, lum, dist };
  if (typeof module !== "undefined") module.exports = root.ClubCrests;
})(typeof window !== "undefined" ? window : globalThis);
(function () {
  const api = async (op, body = {}) => {
    const r = await fetch("/api/career?op=" + op, {
      method: "POST",
      headers: { "X-First-XI": "1", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) throw Error("Request failed");
    return r.json();
  };
  const mode =
    "safe";
  const code = (c) =>
    mode === "nick"
      ? c.code
      : c.city
          .normalize("NFD")
          .replace(/[^a-zA-Z]/g, "")
          .slice(0, 3)
          .toUpperCase();
  async function asset(url, valid) {
    for(let i=0;;i++){
      try {
        const response=await fetch(url,{cache:i?"reload":"default",signal:AbortSignal.timeout?.(8000)});
        if(!response.ok) throw Error("Status "+response.status);
        const value=await response.json();
        if(!valid(value))throw Error("Invalid game file");
        return value;
      } catch(error) {
        if(i>=2)throw error;
        await new Promise(resolve=>setTimeout(resolve,300*(i+1)));
      }
    }
  }
  window.identityReady = Promise.all([
    asset("/engineText33.json", x=>!!x && Array.isArray(x["Weekly plan"])),
    asset("/clubs33.json",x=>x?.clubs?.length===736 && x?.guests?.length===51),
    api("identities").catch(() => ({})),
  ]).then(([text, source, changes]) => {
    const index = {},
      base = {},
      aliases = new Map();
    for (const c of [
      ...source.clubs,
      ...source.guests.map((x, i) => ({ ...x, id: 737 + i })),
    ]) {
      base[c.id] = c;
      const v = { ...c, ...changes.items?.[c.id] };
      index[c.id] = {
        ...v,
        code: code(v),
        name: mode === "nick" ? v.name : v.safe_name,
      };
      for (const s of [c.name, c.safe_name, v.name, v.safe_name])
        aliases.set(s, c.id);
    }
    if (Object.keys(index).length !== 787)
      throw Error("Incomplete club database");
    window.fpsIdentity = {
      text,
      index,
      base,
      aliases,
      changes: changes.items || {},
      mode,
      api,
    };
  });
  window.identityReady.catch(()=>{});
})();
window.editClubs = (box) => {
  const { index, api } = window.fpsIdentity;
  box.querySelector("button").remove();
  const add = (parent, tag, text = "") => {
    const e = document.createElement(tag);
    e.textContent = text;
    parent.append(e);
    return e;
  };
  const list = add(box, "select"),
    form = add(box, "div");
  for (const c of Object.values(index).slice(0, 736))
    add(list, "option", c.country + " · " + c.name).value = c.id;
  list.onchange = () => {
    form.replaceChildren();
    const c = index[list.value],
      draft = { ...c, colors: c.colors.slice() },
      preview = add(form, "div"),
      msg = add(form, "p");
    function paint() {
      preview.innerHTML =
        ClubCrests.svg(draft, { letters: true }) + ClubCrests.shirt(draft, "9");
      for (const e of preview.children) e.setAttribute("width", 90);
    }
    for (const k of [
      "name",
      "safe_name",
      "pattern",
      "shape",
      ...draft.colors.keys(),
    ]) {
      const options =
        k === "pattern"
          ? [...new Set(Object.values(index).map((x) => x.pattern))]
          : k === "shape"
            ? [0, 1, 2, 3, 4, 5, 6]
            : null;
      const el = add(
        add(form, "label", typeof k === "number" ? "Colour " + (k + 1) : k),
        options ? "select" : "input",
      );
      if (options) for (const t of options) add(el, "option", t);
      const obj = typeof k === "number" ? draft.colors : draft;
      if (obj === draft.colors) el.type = "color";
      el.value = obj[k];
      el.oninput = () => {
        obj[k] = k === "shape" ? +el.value : el.value;
        paint();
      };
    }
    paint();
    for (const action of ["save", "restore", "reset"]) {
      const b = add(form, "button", action);
      b.type = "button";
      b.onclick = async () => {
        if (!confirm(action + " changes for " + c.name + " on test?")) return;
        try {
          await api("editIdentity", { ...draft, action });
          msg.textContent = "Updated. Reload to see changes.";
        } catch {
          msg.textContent = "Update failed. Check names and permissions.";
        }
      };
    }
  };
  list.onchange();
};

