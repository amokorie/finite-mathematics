/* MTSC 125, made for Calculus for Business first. The same small engine for every interactive figure. A figure gives its controls and one function draw(values). */
const NAVY = "#1f3a6b", RED = "#c00000", GREEN = "#1b7a3d", GOLD = "#b36b00", GREY = "#6b7690";
const num = (v, d = 2) => { let [w, p = ""] = Math.abs(v).toFixed(d).split("."); p = p.replace(/0+$/, ""); const s = w.replace(/\B(?=(\d{3})+$)/g, ",") + (p ? "." + p : ""); return (v < 0 && +(w + "." + (p || 0)) !== 0 ? "\u2212" : "") + s; };
const usd = v => { const s = num(v, 2), i = s.indexOf("."); return i < 0 ? s : s.padEnd(i + 3, "0"); };          /* dollars: no cents, or two digits */
const curve = (f, a, b, o = {}) => { const n = o.n || 240, x = [], y = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; x.push(t); y.push(f(t)); }
  return Object.assign({ x, y, mode: "lines", line: { color: o.color || NAVY, width: o.width || 3, dash: o.dash || "solid" }, name: o.name || "", showlegend: !!o.name, hovertemplate: "x = %{x:.2f}<br>height = %{y:.2f}<extra></extra>" }, o.more || {}); };
const line = (x, y, o = {}) => ({ x, y, mode: "lines", line: { color: o.color || GREY, width: o.width || 2, dash: o.dash || "solid" }, name: o.name || "", showlegend: !!o.name, hoverinfo: "skip", ...(o.more || {}) });
const dot = (x, y, o = {}) => ({ x: [].concat(x), y: [].concat(y), mode: "markers", marker: { size: o.size || 13, color: o.open ? "#ffffff" : (o.color || RED), line: { color: o.color || RED, width: 2.5 } }, name: o.name || "", showlegend: !!o.name, hovertemplate: "(%{x:.3f}, %{y:.3f})<extra></extra>", ...(o.more || {}) });
const fill = (x, y, color, o = {}) => ({ x, y, mode: "lines", fill: "toself", fillcolor: color, line: { width: o.width || 0, color: o.edge || color }, name: o.name || "", showlegend: !!o.name, hoverinfo: "skip", ...(o.more || {}) });
const between = (f, g, a, b, color, o = {}) => { const x = [], y = [], n = 120; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; x.push(t); y.push(f(t)); } for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; x.push(t); y.push(g(t)); } return fill(x, y, color, o); };
const axis = (title, lo, hi, o = {}) => ({ title: { text: title, standoff: 6 }, range: [lo, hi], zeroline: true, zerolinecolor: "#333", zerolinewidth: 1.5, gridcolor: "#dfe3ea", automargin: "left", separatethousands: true, exponentformat: "none", ...o });
const second = (o = {}) => ({ xaxis: "x2", yaxis: "y2", ...o });
/* Half-plane a x + b y <= c: keeps the part of a polygon that satisfies it. */
const clip = (P, [a, b, c]) => { const R = [], v = p => a * p[0] + b * p[1] - c; P.forEach((p, i) => { const q = P[(i + 1) % P.length], s = v(p), t = v(q); if (s <= 1e-9) R.push(p); if ((s < -1e-9 && t > 1e-9) || (s > 1e-9 && t < -1e-9)) { const k = s / (s - t); R.push([p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]); } }); return R; };
const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const region = (P, color, o = {}) => P.length ? fill(P.concat([P[0]]).map(p => p[0]), P.concat([P[0]]).map(p => p[1]), color, o) : fill([], [], color, o);
const edge = ([a, b, c], lo, hi, o = {}) => b ? line([lo, hi], [(c - a * lo) / b, (c - a * hi) / b], o) : line([c / a, c / a], [-999, 999], o);
const tag = (x, y, text, o = {}) => ({ x, y, text, showarrow: false, xanchor: "left", yanchor: "bottom", bgcolor: "rgba(255,255,255,.8)", ...o });
/* A number as a fraction, when its denominator is small. */
const frac = v => { for (let d = 1; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-7) return (n < 0 ? "\u2212" : "") + Math.abs(n) + (d > 1 ? "/" + d : ""); } return num(v, 3); };
/* A matrix in brackets. bar: the column after which the vertical line stands. rule: the row above which a line stands. */
const mat = (M, o = {}) => "<table class='mat'>" + (o.head ? "<tr class='head'>" + (o.labels ? "<th></th>" : "") + "<th></th>" + o.head.map(h => "<th>" + h + "</th>").join("") + "</tr>" : "") + M.map((r, i) => "<tr" + (o.rule === i ? " class='rule'" : "") + ">" + (o.labels ? "<th>" + o.labels[i] + "</th>" : "") + (i ? "" : `<td class='l' rowspan='${M.length}'></td>`) + r.map((v, j) => "<td class='" + (o.bar === j ? "bar " : "") + (o.mark && o.mark(i, j) ? "mark" : "") + "'>" + (typeof v === "number" ? frac(v) : v) + "</td>").join("") + (i ? "" : `<td class='r' rowspan='${M.length}'></td>`) + "</tr>").join("") + "</table>";
const it = s => s.replace(/~([^~]+)~/g, "<i>$1</i>");          /* ~x~ becomes an italic variable */
function figure(spec) {
  document.title = "Section " + spec.section + ": " + spec.title.replace(/~/g, "");
  const el = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (h !== undefined) e.innerHTML = h; return e; };
  document.body.append(el("h1", {}, it(spec.title))); const box = el("div", { class: "controls" }); document.body.append(box);
  const get = {}, show = {};
  for (const c of spec.controls) {
    const w = el("div", { class: "control" }); let e;
    if (c.options) { w.append(el("label", { for: c.id }, it(c.label))); e = el("select", { id: c.id }); c.options.forEach((t, i) => e.append(el("option", { value: i }, t.replace(/~/g, "")))); w.append(e); get[c.id] = () => +e.value; e.addEventListener("change", () => { if (c.reset) c.reset(+e.value); draw(); }); }
    else if (c.check) { w.className = "control check"; const l = el("label", {}); e = el("input", { type: "checkbox", id: c.id }); l.append(e, " " + c.label.replace(/~/g, "")); w.append(l); get[c.id] = () => e.checked; e.addEventListener("change", draw); }
    else { const L = c.list, l = el("label", { for: c.id }, it(c.label) + ": "), o = el("output", { for: c.id }); l.append(o);
      e = el("input", { type: "range", id: c.id, min: L ? 0 : c.min, max: L ? L.length - 1 : c.max, step: L ? 1 : c.step }); e.value = L ? L.indexOf(c.value) : c.value; w.append(l, e);
      get[c.id] = () => L ? L[+e.value] : +e.value; show[c.id] = () => { const t = (c.format || (v => num(v, 3)))(get[c.id]()); o.textContent = t; e.setAttribute("aria-valuetext", t); }; e.addEventListener("input", draw); }
    box.append(w); }
  const plot = el("div", { id: "plot", role: "img", "aria-label": spec.about.replace(/~/g, "") }), read = el("div", { id: "read", "aria-live": "polite" }); if (spec.height) plot.style.height = spec.height + "px";
  document.body.append(plot, read, el("p", { class: "about" }, it(spec.about) + (spec.controls.some(c => c.min !== undefined || c.list) ? " Move a slider with the mouse, with a finger, or with the arrow keys." : " Choose from the list with the mouse, with a finger, or with the arrow keys.")));
  function draw() {
    const v = {}; for (const k in get) v[k] = get[k](); for (const k in show) show[k]();
    const r = spec.draw(v); r.read = r.read.map(it); window.STATE = r.read; for (const k of ["xaxis", "yaxis", "xaxis2", "yaxis2"]) if (r.layout[k] && r.layout[k].title) r.layout[k].title.text = it(r.layout[k].title.text); (r.layout.annotations || []).forEach(a => { a.text = it(a.text); }); r.traces.forEach(t => { if (t.name) t.name = it(t.name) + "\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0"; });
    Plotly.react(plot, r.traces, { margin: { l: 58, r: 14, t: 30, b: innerWidth < 600 ? 100 : 78 }, font: { family: "Source Sans 3, Segoe UI, Arial, sans-serif", size: 15, color: "#1b2233" }, paper_bgcolor: "#fff", plot_bgcolor: "#fff", dragmode: false, hovermode: "closest", uirevision: "keep" + (v.f || 0), showlegend: true, legend: { orientation: "h", x: 0, yref: "container", y: 0, yanchor: "bottom", font: { size: 14 } }, ...r.layout },
      { responsive: true, displaylogo: false, displayModeBar: true, modeBarButtons: [["zoomIn2d", "zoomOut2d", "resetScale2d"]] });
    read.innerHTML = r.read.map(t => "<div class='ln'>" + t + "</div>").join("");
    try { const F = window.frameElement, h = document.body.scrollHeight + 6; if (F && h > (F.offsetHeight || 0)) F.style.height = h + "px"; } catch (e) { }
  }
  window.SET = (o) => { for (const k in o) { const c = spec.controls.find(x => x.id === k), e = document.getElementById(k); if (c.check) e.checked = o[k]; else e.value = c.list ? c.list.indexOf(o[k]) : o[k]; if (!c.check && Math.abs((c.options ? +e.value : get[k]()) - o[k]) > 1e-9) throw k + " cannot be " + o[k]; } draw(); return window.STATE.join(" | ").replace(/<[^>]+>/g, ""); };
  draw();
}
