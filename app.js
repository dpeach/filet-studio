/* Filet Studio — chart editor, name runner builder, instructions, saving. */
"use strict";
const $ = id => document.getElementById(id);
const API = "api.php";
const LIM = { wMin: 3, wMax: 200, hMin: 3, hMax: 150 };
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- Built-in designs and lettering ---------- */
const COFFEE = `XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
X......................................................X
X.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX.X
X.X..................................................X.X
X.X........X..X..X.............................XXX...X.X
X.X........X..X..X............................XX.X...X.X
X.X.......X..X..X............................XX......X.X
X.X......X..X..X..................XXXX......XX.......X.X
X.X......X..X..X................XXXXXXXX...XX........X.X
X.X.......X..X..X..............XXX..XXXXX.XX.........X.X
X.X...........................XXXXX..XXXXXX..........X.X
X.X....XXXXXXXXXXXXX..........X..XXXX.XXXX...........X.X
X.X....XXXXXXXXXXXXXXXX......XXXX..XXX.XXXX..........X.X
X.X....X...........X..XX.....XXXXX..XX..XXX..XX.XX...X.X
X.X....XXXXXXXXXXXXX..XX.....XX..XX..XX.XXX.XXXXXXX..X.X
X.X....XXXXXXXXXXXXX..XX.....XXX..XX.XXX.XX.XXXXXXX..X.X
X.X....XXXXXXXXXXXXX..XX......XXX..XX.XX.X...XXXXX...X.X
X.X....XXXXXXXXXXXXXXXX.......XXXX.XX.XXXX....XXX....X.X
X.X....XXXXXXXXXXXXX...........XXX.XX.XXX......X.....X.X
X.X.....XXXXXXXXXXX.............XXXXXXXXX.....X......X.X
X.X..XXXXXXXXXXXXXXXXX............XXXX...X...X.......X.X
X.X.......................................XXX........X.X
X.X..................................................X.X
X.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX.X
X......................................................X
XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`.split("\n");

const FONT = {
  A: ".###. #...# #...# ##### #...# #...# #...#", B: "####. #...# #...# ####. #...# #...# ####.",
  C: ".###. #...# #.... #.... #.... #...# .###.", D: "####. #...# #...# #...# #...# #...# ####.",
  E: "##### #.... #.... ####. #.... #.... #####", F: "##### #.... #.... ####. #.... #.... #....",
  G: ".###. #...# #.... #.### #...# #...# .####", H: "#...# #...# #...# ##### #...# #...# #...#",
  I: "### .#. .#. .#. .#. .#. ###",               J: "..### ...#. ...#. ...#. ...#. #..#. .##..",
  K: "#...# #..#. #.#.. ##... #.#.. #..#. #...#", L: "#.... #.... #.... #.... #.... #.... #####",
  M: "#...# ##.## #.#.# #.#.# #...# #...# #...#", N: "#...# #...# ##..# #.#.# #..## #...# #...#",
  O: ".###. #...# #...# #...# #...# #...# .###.", P: "####. #...# #...# ####. #.... #.... #....",
  Q: ".###. #...# #...# #...# #.#.# #..#. .##.#", R: "####. #...# #...# ####. #.#.. #..#. #...#",
  S: ".#### #.... #.... .###. ....# ....# ####.", T: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
  U: "#...# #...# #...# #...# #...# #...# .###.", V: "#...# #...# #...# #...# #...# .#.#. ..#..",
  W: "#...# #...# #...# #.#.# #.#.# #.#.# .#.#.", X: "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
  Y: "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..", Z: "##### ....# ...#. ..#.. .#... #.... #####",
  0: ".###. #...# #..## #.#.# ##..# #...# .###.", 1: ".#. ##. .#. .#. .#. .#. ###",
  2: ".###. #...# ....# ...#. ..#.. .#... #####", 3: "####. ....# ....# .###. ....# ....# ####.",
  4: "...#. ..##. .#.#. #..#. ##### ...#. ...#.", 5: "##### #.... ####. ....# ....# #...# .###.",
  6: "..##. .#... #.... ####. #...# #...# .###.", 7: "##### ....# ...#. ..#.. .#... .#... .#...",
  8: ".###. #...# #...# .###. #...# #...# .###.", 9: ".###. #...# #...# .#### ....# ...#. .##..",
  "&": ".##.. #..#. #.#.. .#... #.#.# #..#. .##.#", "'": "# # . . . . .",
  "-": "... ... ... ### ... ... ...", ".": ". . . . . . #", ",": ".. .. .. .. .. .# #.",
  "!": "# # # # # . #", " ": "... ... ... ... ... ... ...",
};
const MOTIFS = {
  heart: ".##.##. ####### ####### .#####. ..###.. ...#...",
  star: "...#... ...#... ####### .#####. ..###.. .##.##. #.....#",
  cross: "..#.. ..#.. ##### ..#.. ..#.. ..#.. ..#..",
  tree: "...#... ..###.. .#####. ..###.. .#####. ####### ...#...",
  snowflake: "#..#..# .#.#.#. ..###.. ####### ..###.. .#.#.#. #..#..#",
  diamond: "...#... ..###.. .#####. ####### .#####. ..###.. ...#...",
  flower: "...#... .#.#.#. ..###.. ###.### ..###.. .#.#.#. ...#...",
  bell: "...#... ..###.. .#####. .#####. .#####. ####### ...#...",
  rings: ".###.###. #..#.#..# #..#.#..# #..#.#..# .###.###.",
  anchor: "...#... ..#.#.. ...#... ####### ...#... #..#..# .#.#.#. ..###..",
  note: "..### ..#.# ..#.# ..#.. ..#.. ###.. ###..",
  cake: "..#.#.. ..#.#.. ####### #.#.#.# ####### ####### #######",
  pumpkin: "...#... .##.##. ####### ####### ####### .#####.",
  house: "...#... ..###.. .#####. ####### .##.##. .##.##. .##.##.",
  candle: ".#. .#. ... ### ### ### ### ###",
};
const MOTIF_NAMES = { heart: "Heart", star: "Star", cross: "Cross", tree: "Tree", snowflake: "Snowflake", diamond: "Diamond",
  flower: "Flower", bell: "Bell", rings: "Wedding rings", anchor: "Anchor", note: "Music note", cake: "Birthday cake",
  pumpkin: "Pumpkin", house: "House", candle: "Candle" };
const LOWER = {
  a: "..... ..... .###. ....# .#### #...# .####", b: "#.... #.... #.##. ##..# #...# #...# ####.",
  c: "..... ..... .###. #.... #.... #...# .###.", d: "....# ....# .##.# #..## #...# #...# .####",
  e: "..... ..... .###. #...# ##### #.... .###.", f: "..## .#.. .#.. ###. .#.. .#.. .#..",
  g: "..... ..... .#### #...# #...# #...# .#### ....# .###.", h: "#.... #.... #.##. ##..# #...# #...# #...#",
  i: ".#. ... ##. .#. .#. .#. ###", j: "...# .... ..## ...# ...# ...# ...# #..# .##.",
  k: "#... #... #..# #.#. ##.. #.#. #..#", l: "##. .#. .#. .#. .#. .#. ###",
  m: "..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#", n: "..... ..... #.##. ##..# #...# #...# #...#",
  o: "..... ..... .###. #...# #...# #...# .###.", p: "..... ..... ####. #...# #...# #...# ####. #.... #....",
  q: "..... ..... .#### #...# #...# #...# .#### ....# ....#", r: "..... ..... #.##. ##..# #.... #.... #....",
  s: "..... ..... .#### #.... .###. ....# ####.", t: ".#.. .#.. ###. .#.. .#.. .#.# ..#.",
  u: "..... ..... #...# #...# #...# #..## .##.#", v: "..... ..... #...# #...# #...# .#.#. ..#..",
  w: "..... ..... #...# #...# #.#.# #.#.# .#.#.", x: "..... ..... #...# .#.#. ..#.. .#.#. #...#",
  y: "..... ..... #...# #...# #...# #...# .#### ....# .###.", z: "..... ..... ##### ...#. ..#.. .#... #####",
};
const SYMBOLS = { "♥": "....... .##.##. ####### ####### .#####. ..###.. ...#...", "★": "...#... ...#... ####### .#####. ..###.. .##.##. #.....#",
  "✝": "..#.. ..#.. ##### ..#.. ..#.. ..#.. ..#..", "✿": "...#... .#.#.#. ..###.. ###.### ..###.. .#.#.#. ...#..." };
const glyph = s => s.split(" ").map(r => r.replace(/#/g, "X"));

/* ---------- State ---------- */
let D = null;          // current design (grid is an array of char arrays)
let id = null;         // edit id, null until saved
let vid = null;        // view-only share id
let viewOnly = false;  // opened from a share link
let dirty = false, editing = false;
let undoStack = [];
let curRow = 1;
const GAUGE0 = { spi: 1.57, rpi: 1.57 };   // Light (3) yarn, 5 mm hook, standard math (see gauge model)

function makeDesign(title, rows, from) {
  const p = from || D || {};
  return { v: 1, title, w: rows[0].length, h: rows.length, grid: rows.map(r => r.split("")),
    spi: p.spi || GAUGE0.spi, rpi: p.rpi || GAUGE0.rpi, thread: p.thread || "ecru", bg: p.bg || "wood", edge: p.edge || "none", notes: "",
    yarn: p.yarn || "y3", hook: p.hook || 5, gsrc: p.gsrc || "est" };
}
function serialize() {
  return { v: 1, title: D.title, w: D.w, h: D.h, rows: D.grid.map(r => r.join("")),
    spi: D.spi, rpi: D.rpi, thread: D.thread, bg: D.bg, edge: D.edge || "none", notes: D.notes,
    yarn: D.yarn, hook: D.hook, gsrc: D.gsrc };
}
function validDesign(o) {
  if (!o || typeof o !== "object") return null;
  const w = o.w | 0, h = o.h | 0;
  if (w < LIM.wMin || w > LIM.wMax || h < LIM.hMin || h > LIM.hMax) return null;
  if (!Array.isArray(o.rows) || o.rows.length !== h) return null;
  if (!o.rows.every(r => typeof r === "string" && r.length === w && /^[X.]+$/.test(r))) return null;
  const num = (v, d) => (typeof v === "number" && v >= 0.5 && v <= 20) ? v : d;
  return { v: 1, title: String(o.title || "Untitled").slice(0, 80), w, h, grid: o.rows.map(r => r.split("")),
    spi: num(o.spi, GAUGE0.spi), rpi: num(o.rpi, GAUGE0.rpi),
    thread: THREADS[o.thread] ? o.thread : "ecru", bg: ["wood", "navy", "black", "linen"].includes(o.bg) ? o.bg : "wood",
    edge: EDGES[o.edge] ? o.edge : "none", notes: String(o.notes || "").slice(0, 5000), ...gaugeFields(o) };
}
const draftKey = () => "filet-draft-" + (id || "new");
const rowKey = () => "filet-row-" + (id || (viewOnly ? "v" + vid : "new"));

/* ---------- Status, toast ---------- */
function setStatus(t, bad) { const s = $("status"); s.textContent = t; s.classList.toggle("dirty", !!bad); }
let toastT;
function toast(t) {
  let el = document.querySelector(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2600);
}
function okToReplace() {
  return !(dirty && !id) || confirm("Replace your unsaved design? Save it first if you want to keep it.");
}
function markDirty() {
  if (viewOnly) { setStatus("View only: changes here aren't saved", true); return; }
  dirty = true;
  setStatus(id ? "Unsaved changes" : "Not saved yet", true);
  LS.set(draftKey(), { ts: Date.now(), design: serialize() });
}

/* ---------- Load a design into the page ---------- */
function load(design, newId, opts = {}) {
  cmClose(); sel = null; pasting = false; ghost = null; $("verPanel").hidden = true;
  D = design; id = newId || null; undoStack = []; $("undoBtn").disabled = true;
  vid = opts.vid || null; viewOnly = !!opts.view;
  applyEst();
  dirty = !viewOnly && !!opts.dirty;
  $("title").value = D.title; $("notes").value = D.notes || "";
  $("title").readOnly = $("notes").readOnly = viewOnly;
  $("spi").value = D.spi; $("rpi").value = D.rpi; $("thread").value = D.thread; $("bg").value = D.bg;
  document.body.classList.toggle("viewing", viewOnly); $("viewBar").hidden = !viewOnly;
  const want = viewOnly ? "view-" + vid : id;
  if (want) { if (location.hash.slice(1) !== want) history.replaceState(null, "", "#" + want); }
  else if (location.hash) history.replaceState(null, "", location.pathname);
  curRow = Math.min(Math.max(localRow().n, 1), D.h);
  setEditing(!viewOnly && !!opts.edit);
  showLink(opts.fresh);
  setStatus(opts.status || (viewOnly ? "View only" : id ? (dirty ? "Unsaved changes" : "Saved") : "Not saved yet"), !viewOnly && (dirty || !id));
  if (dirty) LS.set(draftKey(), { ts: Date.now(), design: serialize() });
  buildRowList(); refreshAll(); renderMine();
}
function refreshAll() { drawChart(); refreshRows(); renderSteps(); renderSize(); renderHowto(); renderEdge(); renderYarn(); schedulePhoto(); cmRender(); }

/* ---------- Chart (canvas) ---------- */
const chart = $("chart"), cctx = chart.getContext("2d");
let geo = { c: 14, x0: 30, y0: 8 };
function drawChart() {
  const w = D.w, h = D.h, M = 30;
  const avail = Math.max(300, $("chartScroll").clientWidth - 18);
  const c = Math.max(9, Math.min(22, Math.floor((avail - 2 * M) / w)));
  const cw = w * c + 2 * M, ch = h * c + 8 + 24;
  const dpr = window.devicePixelRatio || 1;
  chart.width = cw * dpr; chart.height = ch * dpr; chart.style.width = cw + "px"; chart.style.height = ch + "px";
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  geo = { c, x0: M, y0: 8 };
  cctx.fillStyle = "#fff"; cctx.fillRect(0, 0, cw, ch);
  const hlI = D.h - curRow;
  for (let i = 0; i < h; i++) for (let x = 0; x < w; x++) {
    const f = D.grid[i][x] === "X";
    cctx.fillStyle = f ? (i === hlI ? "#A0441F" : "#1E2423") : (i === hlI ? "#F6DCCB" : "#FBF9F3");
    cctx.fillRect(M + x * c, 8 + i * c, c, c);
  }
  cctx.lineWidth = 1;
  for (let x = 0; x <= w; x++) {
    cctx.strokeStyle = x % 10 === 0 ? "#59605C" : "#D6CFBD";
    cctx.beginPath(); cctx.moveTo(M + x * c + .5, 8); cctx.lineTo(M + x * c + .5, 8 + h * c); cctx.stroke();
  }
  for (let i = 0; i <= h; i++) {
    cctx.strokeStyle = (h - i) % 10 === 0 ? "#59605C" : "#D6CFBD";
    cctx.beginPath(); cctx.moveTo(M, 8 + i * c + .5); cctx.lineTo(M + w * c, 8 + i * c + .5); cctx.stroke();
  }
  cctx.font = `${Math.min(11, c - 1)}px "IBM Plex Mono", monospace`; cctx.textBaseline = "middle";
  for (let i = 0; i < h; i++) {
    const n = h - i, y = 8 + i * c + c / 2;
    cctx.fillStyle = n === curRow ? "#A0441F" : "#59605C";
    if (RL(n)) { cctx.textAlign = "left"; cctx.fillText(n, M + w * c + 5, y); }
    else { cctx.textAlign = "right"; cctx.fillText(n, M - 5, y); }
  }
  cctx.fillStyle = "#59605C"; cctx.textAlign = "center";
  for (let x = 10; x <= w; x += 10) cctx.fillText(x, M + x * c, 8 + h * c + 12);
  if (editing && mirror !== "off") {
    cctx.save(); cctx.strokeStyle = "#A0441F"; cctx.lineWidth = 2; cctx.setLineDash([6, 4]);
    if (mirror === "lr" || mirror === "both") { cctx.beginPath(); cctx.moveTo(M + w * c / 2, 2); cctx.lineTo(M + w * c / 2, 8 + h * c + 6); cctx.stroke(); }
    if (mirror === "tb" || mirror === "both") { cctx.beginPath(); cctx.moveTo(M - 6, 8 + h * c / 2); cctx.lineTo(M + w * c + 6, 8 + h * c / 2); cctx.stroke(); }
    cctx.restore();
  }
  drawSelOverlay();
}
function cellAt(e) {
  const r = chart.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left - geo.x0) / geo.c), i = Math.floor((e.clientY - r.top - geo.y0) / geo.c);
  return (x >= 0 && x < D.w && i >= 0 && i < D.h) ? [i, x] : null;
}
let painting = false, paintVal = "X";
function paintCell(i, x) {
  if (D.grid[i][x] === paintVal) return;
  D.grid[i][x] = paintVal;
  const c = geo.c;
  cctx.fillStyle = paintVal === "X" ? "#1E2423" : "#FBF9F3";
  cctx.fillRect(geo.x0 + x * c + 1, geo.y0 + i * c + 1, c - 1, c - 1);
}
chart.addEventListener("pointerdown", e => {
  if (!editing) return;
  const hit = cellAt(e); if (!hit) return;
  e.preventDefault(); chart.setPointerCapture(e.pointerId);
  if (tool === "select") {
    if (pasting) { pasteAt(hit[0], hit[1]); return; }
    selDrag = hit; sel = normSel(hit, hit); updSelUI(); drawChart(); return;
  }
  pushUndo();
  if (tool === "stamp") { stampAt(hit[0], hit[1]); afterEdit(); return; }
  painting = true;
  paintVal = D.grid[hit[0]][hit[1]] === "X" ? "." : "X";
  paintAt(hit[0], hit[1]);
});
chart.addEventListener("pointermove", e => {
  if (painting) { const hit = cellAt(e); if (hit) paintAt(hit[0], hit[1]); return; }
  if (selDrag) { const hit = cellAt(e); if (hit) { sel = normSel(selDrag, hit); updSelUI(); drawChart(); } return; }
  if (pasting) { const hit = cellAt(e); if (String(hit) !== String(ghost)) { ghost = hit; drawChart(); } }
});
chart.addEventListener("pointerleave", () => { if (pasting && ghost) { ghost = null; drawChart(); } });
const endPaint = () => { selDrag = null; if (!painting) return; painting = false; afterEdit(); };
chart.addEventListener("pointerup", endPaint); chart.addEventListener("pointercancel", endPaint);
window.addEventListener("resize", () => { clearTimeout(window._rz); window._rz = setTimeout(drawChart, 120); });

function setEditing(on) {
  editing = on;
  document.querySelector(".chart-card").classList.toggle("editing", on);
  $("editBtn").textContent = on ? "Done editing" : "Edit design";
  $("lockPill").textContent = on ? "Editing" : "Locked"; $("lockPill").classList.toggle("on", on);
  $("editTools").hidden = !on;
  if (!on) { sel = null; pasting = false; ghost = null; }
  updSelUI();
  $("rsW").value = D.w; $("rsH").value = D.h;
  if (D) drawChart();
}
$("editBtn").addEventListener("click", () => setEditing(!editing));

function pushUndo() {
  undoStack.push({ w: D.w, h: D.h, rows: D.grid.map(r => r.join("")) });
  if (undoStack.length > 60) undoStack.shift();
  $("undoBtn").disabled = false;
}
$("undoBtn").addEventListener("click", () => {
  const u = undoStack.pop(); if (!u) return;
  D.w = u.w; D.h = u.h; D.grid = u.rows.map(r => r.split(""));
  $("undoBtn").disabled = !undoStack.length;
  $("rsW").value = D.w; $("rsH").value = D.h;
  curRow = Math.min(curRow, D.h);
  markDirty(); buildRowList(); refreshAll();
});
$("rsGo").addEventListener("click", () => {
  const w = Math.min(LIM.wMax, Math.max(LIM.wMin, $("rsW").value | 0)), h = Math.min(LIM.hMax, Math.max(LIM.hMin, $("rsH").value | 0));
  if (w === D.w && h === D.h) return;
  pushUndo();
  const ox = Math.floor((w - D.w) / 2), oy = Math.floor((h - D.h) / 2);
  const g = Array.from({ length: h }, () => Array(w).fill("."));
  for (let i = 0; i < D.h; i++) for (let x = 0; x < D.w; x++) {
    const ni = i + oy, nx = x + ox;
    if (ni >= 0 && ni < h && nx >= 0 && nx < w) g[ni][nx] = D.grid[i][x];
  }
  D.grid = g; D.w = w; D.h = h; $("rsW").value = w; $("rsH").value = h;
  curRow = Math.min(curRow, h);
  markDirty(); buildRowList(); refreshAll();
});
$("clearBtn").addEventListener("click", () => {
  pushUndo(); D.grid = D.grid.map(r => r.map(() => ".")); markDirty(); refreshAll();
  toast("Cleared. Undo brings it back.");
});

/* ---------- Instructions ---------- */
function workingOrder(n) { const r = D.grid[D.h - n].slice(); if (RL(n)) r.reverse(); return r; }
function runs(n) {
  const s = workingOrder(n);
  if (s.every(c => c === "X")) return `${D.w} filled (solid row)`;
  if (s.every(c => c === ".")) return `${D.w} open (all mesh)`;
  const out = []; let cur = s[0], k = 0;
  const word = c => c === "X" ? "filled" : "open";
  for (const ch of s) { if (ch === cur) k++; else { out.push(`${k} ${word(cur)}`); cur = ch; k = 1; } }
  out.push(`${k} ${word(cur)}`);
  return out.join(" · ");
}
function buildRowList() {
  const list = $("rows"); list.textContent = "";
  for (let n = 1; n <= D.h; n++) {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.dataset.n = n;
    b.innerHTML = `<span class="n">Row ${n}<span class="dir">${RL(n) ? "right → left" : "left → right"}</span></span><span><span class="seq"></span><span class="turn"></span></span>`;
    b.addEventListener("click", () => selectRow(n));
    li.appendChild(b); list.appendChild(li);
  }
}
function refreshRows() {
  const btns = $("rows").querySelectorAll("button");
  btns.forEach(b => {
    const n = +b.dataset.n;
    b.querySelector(".seq").textContent = runs(n);
    const first = workingOrder(n)[0];
    b.querySelector(".turn").textContent = n === 1 ? "into the foundation chain" : (first === "." ? T("starts open: ch 5 to turn") : "");
    b.setAttribute("aria-current", n === curRow ? "true" : "false");
  });
}
function selectRow(n) { curRow = n; LS.set(rowKey(), { n, t: Date.now() }); drawChart(); refreshRows(); syncProgress(); cmRender(); }

function renderSteps() {
  const w = D.w, r1 = workingOrder(1), firstFilled = r1[0] === "X";
  const ch = firstFilled ? 3 * w + 3 : 3 * w + 5;
  const allFilled = r1.every(c => c === "X");
  const steps = [
    `<b>Chain ${ch}.</b> (${w} squares × 3, plus ${firstFilled ? 3 : 5} because Row 1 starts with ${firstFilled ? "a filled" : "an open"} square.)`,
    firstFilled
      ? `<b>Row 1:</b> skip the first 3 chains (they count as the first dc) and dc in the 4th chain from the hook and the next 2 chains. That is the first filled square.`
      : `<b>Row 1:</b> dc in the 8th chain from the hook. The skipped chains make the first dc and the first open square.`,
    allFilled
      ? `Then dc in every remaining chain back to the slip knot. Row 1 is solid: ${3 * w + 1} stitches counting the skipped chains.`
      : `Then follow Row 1 in the list. Filled square: dc in the next 3 chains. Open square: ch 2, skip 2 chains, dc in the next chain.`,
    `<b>Turning.</b> A row that starts filled: ch 3 and turn. The ch 3 is the first dc, so skip the stitch at its base and dc in the next 3. A row that starts open: ch 5 and turn (the first dc plus ch 2), skip 2, dc in the next dc. The list marks rows that start open.`,
    `<b>No counting at the end of a row.</b> On the last run of squares, keep repeating until the stitches run out. The final dc goes into the top of the turning chain below.`,
    `<b>Every row</b> is ${w} squares, or ${3 * w + 1} stitches if every square were filled. Block to about ${(w / D.spi).toFixed(1)} × ${(D.h / D.rpi).toFixed(1)} in when finished.`,
  ];
  steps.splice(1, 0, `Row 1 is worked <b>${RL(1) ? "right to left" : "left to right"}</b>, starting at the ${RL(1) ? "right" : "left"} edge of the bottom row of the chart.`);
  $("startSteps").innerHTML = steps.map(s => `<li>${T(s)}</li>`).join("");
}
function renderSize() {
  const wi = D.w / D.spi, hi = D.h / D.rpi;
  $("sizeOut").innerHTML = `${D.w} × ${D.h} squares ≈ ${wi.toFixed(1)} × ${hi.toFixed(1)} in<small>${(wi * 2.54).toFixed(0)} × ${(hi * 2.54).toFixed(0)} cm · width to height ${(wi / hi).toFixed(2)} : 1</small>`;
  $("printMeta").textContent = `${D.w} × ${D.h} squares · about ${wi.toFixed(1)} × ${hi.toFixed(1)} in at ${D.spi} squares and ${D.rpi} rows per inch`;
}

/* ---------- Name runner ---------- */
function glyphFor(ch, caps) {
  const s = SYMBOLS[ch] || (!caps && LOWER[ch]) || FONT[ch.toUpperCase()];
  if (!s) return null;
  const r = glyph(s), w = r[0].length;
  while (r.length < 9) r.push(".".repeat(w));
  return r;
}
const dilate = rows => rows.map(r => (r + ".").split("").map((c, k) => (c === "X" || (k > 0 && r[k - 1] === "X")) ? "X" : ".").join(""));
const stretch = rows => rows.flatMap((r, k) => (k === 1 || k === 5) ? [r, r] : [r]);
const hollow = rows => rows.map((r, i) => r.split("").map((c, x) => {
  if (c !== "X") return ".";
  const on = (a, b) => rows[a] !== undefined && rows[a][b] === "X";
  return (on(i - 1, x) && on(i + 1, x) && on(i, x - 1) && on(i, x + 1)) ? "." : "X";
}).join(""));
function textBlock(str, font = "classic", caps = false) {
  const gs = [...str.replace(/<3/g, "♥")].map(ch => glyphFor(ch, caps)).filter(Boolean);
  if (!gs.length) return null;
  const gl = font === "bold" ? gs.map(dilate) : gs;
  let rows = Array(9).fill("");
  gl.forEach((g, k) => { for (let r = 0; r < 9; r++) rows[r] += (k ? "." : "") + g[r]; });
  const desc = rows[7].includes("X") || rows[8].includes("X");
  if (font === "tall") rows = stretch(rows.slice(0, 7)).concat(rows.slice(7));
  if (!desc) rows = rows.slice(0, rows.length - 2);
  if (font === "outline") rows = hollow(scale(rows, 3));
  return rows;
}
const scale = (rows, s) => s === 1 ? rows : rows.flatMap(r => Array(s).fill(r.split("").map(c => c.repeat(s)).join("")));
function buildRunner() {
  const s = +$("nSize").value;
  const font = $("nFont").value, caps = $("nCaps").checked;
  const lines = [$("nLine1").value.trim(), $("nLine2").value.trim()].filter(Boolean).map(t => textBlock(t, font, caps)).filter(Boolean).map(b => scale(b, s));
  if (!lines.length) { toast("Type a name using letters or numbers."); return; }
  if (!okToReplace()) return;
  const tw = Math.max(...lines.map(l => l[0].length));
  const text = [];
  lines.forEach((l, k) => {
    if (k) for (let g = 0; g < 2 * s; g++) text.push(".".repeat(tw));
    const left = Math.floor((tw - l[0].length) / 2);
    l.forEach(r => text.push(".".repeat(left) + r + ".".repeat(tw - left - r.length)));
  });
  const motif = $("nMotif").value === "none" ? null : scale(glyph(MOTIFS[$("nMotif").value]), s);
  const mw = motif ? motif[0].length : 0, mh = motif ? motif.length : 0;
  const bstyle = $("nBorder").value, bsides = $("nSides").value, ins = borderInsets(bstyle, bsides);
  const pad = 2 * s, gap0 = motif ? 3 * s : 0;
  const ch = Math.max(text.length, mh);
  let W = ins.left + ins.right + 2 * pad + 2 * mw + 2 * gap0 + tw;
  const H = ins.top + ins.bottom + 2 * pad + ch;
  let gapL = gap0, gapR = gap0, padL = pad, padR = pad;
  const len = parseFloat($("nLength").value);
  if (len > 0) {
    const target = Math.round(len * D.spi);
    if (target > W) {
      let extra = Math.min(target, LIM.wMax) - W;
      if (motif) { gapL += Math.floor(extra / 2); gapR += Math.ceil(extra / 2); } else { padL += Math.floor(extra / 2); padR += Math.ceil(extra / 2); }
      W += extra;
    } else if (target < W) toast(`That length fits only ${target} squares; the text needs ${W}. Using ${W}.`);
  }
  if (W > LIM.wMax) { toast(`Too long for one runner (${W} squares, max ${LIM.wMax}). Try normal size, another lettering, or a shorter line.`); return; }
  if (H > LIM.hMax) { toast(`Too tall (${H} rows, max ${LIM.hMax}). Try normal size or one line.`); return; }
  const g = Array.from({ length: H }, () => Array(W).fill("."));
  drawBorder(g, W, H, bstyle, bsides);
  const top = ins.top + pad;
  const put = (rows, x0, y0) => rows.forEach((r, i) => r.split("").forEach((c, x) => { if (c === "X") g[y0 + i][x0 + x] = "X"; }));
  const ty = top + Math.floor((ch - text.length) / 2);
  const tx = ins.left + padL + mw + gapL;
  put(text, tx, ty);
  if (motif) {
    const my = top + Math.floor((ch - mh) / 2);
    put(motif, ins.left + padL, my); put(motif, tx + tw + gapR, my);
  }
  const title = ($("nLine1").value.trim() || "Name") + " runner";
  load(makeDesign(title, g.map(r => r.join(""))), null, { dirty: true, status: "Not saved yet" });
  document.querySelector(".chart-card").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("nameForm").addEventListener("submit", e => { e.preventDefault(); buildRunner(); });

/* ---------- Finished look ---------- */
const THREADS = { ecru: [245, 240, 226], white: [252, 252, 250], yellow: [246, 206, 52], red: [190, 40, 45], green: [44, 122, 72], navy: [38, 50, 112] };
let photoT;
function schedulePhoto() { clearTimeout(photoT); photoT = setTimeout(renderPhoto, 160); }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function renderPhoto() {
  const W = D.w, H = D.h;
  const SX = Math.max(6, Math.min(26, Math.floor(1800 / W)));
  const SY = SX * D.spi / D.rpi, M = SX * 2.5, BAND = SY * 0.27;
  const cw = Math.round(W * SX + 2 * M), chh = Math.round(H * SY + 2 * M + BAND);
  const cv = $("photo"); cv.width = cw; cv.height = chh;
  const ctx = cv.getContext("2d"), R = rng(7), base = THREADS[D.thread];
  const col = (k, a = 1) => `rgba(${base.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",")},${a})`;
  const img = ctx.createImageData(cw, chh), d = img.data;
  const bgBase = { navy: [24, 32, 78], black: [22, 22, 26], wood: [158, 112, 66], linen: [214, 205, 186] }[D.bg];
  for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) {
    let k;
    if (D.bg === "wood") {
      const g = Math.sin((y + Math.sin(x * 0.006 + y * 0.002) * 18) * 0.11 + Math.sin(x * 0.0021) * 3);
      k = 0.86 + g * 0.08 + (R() - 0.5) * 0.06 + (Math.floor(y / 140) % 2 ? 0.04 : 0);
    } else if (D.bg === "linen") k = 0.95 + ((x % 3 === 0) ? 0.03 : 0) - ((y % 3 === 0) ? 0.03 : 0) + (R() - 0.5) * 0.08;
    else k = 1 + (R() - 0.5) * 0.22;
    const o = (y * cw + x) * 4;
    d[o] = bgBase[0] * k; d[o + 1] = bgBase[1] * k; d[o + 2] = bgBase[2] * k; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const lay = document.createElement("canvas"); lay.width = cw; lay.height = chh;
  const t = lay.getContext("2d"), step = SX / 3;
  function post(x, y0, y1) {
    const w = SX * 0.21 * (0.9 + R() * 0.2); x += (R() - 0.5) * SX * 0.05;
    const g = t.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, col(0.55)); g.addColorStop(0.35, col(1.04)); g.addColorStop(0.65, col(0.92)); g.addColorStop(1, col(0.5));
    t.fillStyle = g; t.beginPath();
    if (t.roundRect) t.roundRect(x - w / 2, y0, w, y1 - y0, w / 2); else t.rect(x - w / 2, y0, w, y1 - y0);
    t.fill(); t.save(); t.clip();
    t.strokeStyle = col(0.45, 0.45); t.lineWidth = Math.max(0.6, SX / 20);
    for (let yy = y0 - w; yy < y1; yy += w * 0.85) { t.beginPath(); t.moveTo(x - w / 2, yy); t.lineTo(x + w / 2, yy + w * 0.7); t.stroke(); }
    t.restore();
  }
  function band(y) {
    for (let p = 0; p < 3 * W; p++) {
      const cx = M + (p + 0.5) * step + (R() - 0.5) * SX * 0.04, rx = step * 0.62, ry = BAND / 2 * (0.9 + R() * 0.2);
      const g = t.createRadialGradient(cx - rx * 0.3, y - ry * 0.4, 0.5, cx, y, rx * 1.1);
      g.addColorStop(0, col(1.06)); g.addColorStop(0.6, col(0.9)); g.addColorStop(1, col(0.55));
      t.fillStyle = g; t.beginPath(); t.ellipse(cx, y, rx, ry, (R() - 0.5) * 0.2, 0, Math.PI * 2); t.fill();
      t.fillStyle = col(0.35, 0.45); t.beginPath(); t.ellipse(cx + rx * 0.1, y + ry * 0.05, rx * 0.4, ry * 0.28, 0, 0, Math.PI * 2); t.fill();
    }
  }
  for (let i = 0; i < H; i++) {
    const top = M + i * SY;
    for (let p = 0; p <= 3 * W; p++) {
      const sq = Math.min(Math.floor(p / 3), W - 1);
      if (p % 3 === 0 || D.grid[i][sq] === "X") post(M + p * step, top + BAND * 0.3, top + SY + BAND * 0.3);
    }
  }
  for (let i = 0; i <= H; i++) band(M + i * SY);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = Math.max(2, SX / 5); ctx.shadowOffsetX = SX / 12; ctx.shadowOffsetY = SX / 6;
  ctx.drawImage(lay, 0, 0); ctx.restore();
  const lg = ctx.createRadialGradient(cw * 0.3, chh * 0.2, 0, cw * 0.5, chh * 0.5, cw * 0.75);
  lg.addColorStop(0, "rgba(255,245,225,0.12)"); lg.addColorStop(0.6, "rgba(0,0,0,0)"); lg.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = lg; ctx.fillRect(0, 0, cw, chh);
}

/* ---------- Field bindings ---------- */
$("title").addEventListener("input", () => { D.title = $("title").value.slice(0, 80) || "Untitled"; markDirty(); });
$("notes").addEventListener("input", () => { D.notes = $("notes").value.slice(0, 5000); markDirty(); });
["spi", "rpi"].forEach(k => $(k).addEventListener("input", () => {
  const v = parseFloat($(k).value); if (!(v >= 0.5 && v <= 20)) return;
  D[k] = v; D.gsrc = "own"; markDirty(); renderSize(); renderSteps(); renderYarn(); schedulePhoto();
}));
$("thread").addEventListener("change", () => { D.thread = $("thread").value; markDirty(); schedulePhoto(); });
$("bg").addEventListener("change", () => { D.bg = $("bg").value; markDirty(); schedulePhoto(); });

/* ---------- Starts ---------- */
document.querySelectorAll("[data-start]").forEach(b => b.addEventListener("click", () => {
  const k = b.dataset.start;
  $("namePanel").hidden = k !== "name"; $("blankForm").hidden = k !== "blank";
  if (k === "name") { $("namePanel").scrollIntoView({ behavior: "smooth", block: "start" }); $("nLine1").focus({ preventScroll: true }); }
  if (k === "coffee" && okToReplace()) { load(makeDesign("Coffee and Crochet", COFFEE), null, { dirty: true }); toast("Coffee and Crochet loaded as a new design."); }
}));
$("blankGo").addEventListener("click", () => {
  if (!okToReplace()) return;
  const w = Math.min(LIM.wMax, Math.max(LIM.wMin, $("blankW").value | 0)), h = Math.min(LIM.hMax, Math.max(LIM.hMin, $("blankH").value | 0));
  load(makeDesign("Untitled design", Array(h).fill(".".repeat(w))), null, { dirty: true, edit: true });
  $("blankForm").hidden = true;
  document.querySelector(".chart-card").scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------- Saving ---------- */
async function api(action, body) {
  const opt = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
  const r = await fetch(`${API}?a=${action}`, opt);
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(j.error || `server said ${r.status}`);
  return j;
}
async function save(asCopy) {
  const oldKey = draftKey();
  if (asCopy) { D.title = (D.title + " (copy)").slice(0, 80); $("title").value = D.title; }
  setStatus("Saving…");
  $("saveBtn").disabled = true;
  try {
    const j = await api("save", { id: asCopy ? null : id, design: serialize() });
    const wasNew = !id || asCopy;
    LS.del(oldKey);
    const oldRow = LS.get(rowKey(), 1);
    id = j.id; vid = j.vid || null; dirty = false;
    if (wasNew) LS.set(rowKey(), oldRow);
    history.replaceState(null, "", "#" + id);
    remember();
    setStatus("Saved " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    showLink(wasNew);
    if (wasNew) $("linkLine").scrollIntoView({ behavior: "smooth", block: "nearest" });
    toast(asCopy ? "Copy saved with its own links." : wasNew ? "Saved. Keep your edit link somewhere safe." : "Saved.");
  } catch (e) {
    setStatus("Not saved: " + e.message, true);
  } finally { $("saveBtn").disabled = false; }
}
$("saveBtn").addEventListener("click", () => save(false));
$("copyBtn").addEventListener("click", () => save(true));
function linkFor(x) { return location.origin + location.pathname + "#" + x; }
function showLink(fresh) {
  qrClose();
  $("linkLine").hidden = !id || viewOnly;
  if (!id || viewOnly) return;
  $("linkOut").value = linkFor(id);
  $("viewOut").value = vid ? linkFor("view-" + vid) : "Save once more to create a share link";
  $("viewBtn").disabled = !vid; document.querySelector('[data-qr="view"]').disabled = !vid;
  $("keepNote").classList.toggle("quiet", !fresh);
  const body = `My Filet Studio design "${D.title}"\n\nEdit link (keep private):\n${linkFor(id)}\n` + (vid ? `\nShare link (view only):\n${linkFor("view-" + vid)}\n` : "");
  $("mailLink").href = "mailto:?subject=" + encodeURIComponent("Filet Studio: " + D.title) + "&body=" + encodeURIComponent(body);
}
async function copyField(el, what) {
  try { await navigator.clipboard.writeText(el.value); toast(what + " copied."); }
  catch (e) { el.focus(); el.select(); toast("Select the link and copy it."); }
}
$("linkBtn").addEventListener("click", () => copyField($("linkOut"), "Edit link"));
$("viewBtn").addEventListener("click", () => copyField($("viewOut"), "Share link"));
$("linkOut").addEventListener("focus", e => e.target.select());
$("viewOut").addEventListener("focus", e => e.target.select());
/* ---------- QR codes for the links ---------- */
// Drawn in the browser by qrcode.js (Kazuhiko Arase, MIT), hosted with the app, so the links never go to another site.
function loadQR() {
  if (window.qrcode) return Promise.resolve();
  return new Promise((ok, bad) => {
    const sc = document.createElement("script"); sc.src = "qrcode.js"; sc.onload = ok;
    sc.onerror = () => bad(new Error("Couldn't load the QR code maker."));
    document.head.appendChild(sc);
  });
}
function qrCanvas(text, px) {
  const q = qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(), quiet = 4, sc = Math.max(2, Math.floor(px / (n + 2 * quiet))), size = (n + 2 * quiet) * sc;
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, size, size); x.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + quiet) * sc, (r + quiet) * sc, sc, sc);
  return cv;
}
const qrPop = document.createElement("div");
qrPop.className = "qrpop"; qrPop.hidden = true; qrPop.setAttribute("role", "dialog"); qrPop.setAttribute("aria-label", "QR code for the link");
document.body.appendChild(qrPop);
let qrFor = null;
function qrClose() { qrPop.hidden = true; if (qrFor) qrFor.setAttribute("aria-expanded", "false"); qrFor = null; }
async function qrOpen(btn) {
  const edit = btn.dataset.qr === "edit", url = edit ? (id && linkFor(id)) : (vid && linkFor("view-" + vid));
  if (!url) return;
  try { await loadQR(); } catch (e) { toast(e.message); return; }
  qrClose(); qrFor = btn; btn.setAttribute("aria-expanded", "true");
  qrPop.textContent = "";
  const head = document.createElement("p"); head.className = "qrhead";
  head.innerHTML = edit ? "<b>Edit link.</b> Anyone who scans this can change or delete the design. Keep it private."
    : "<b>Share link</b> (view only). Point a phone camera at it to open the design.";
  const cv = qrCanvas(url, 600); cv.className = "qrimg"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "QR code for the " + (edit ? "edit" : "share") + " link");
  const row = document.createElement("div"); row.className = "row";
  const dl = document.createElement("button"); dl.type = "button"; dl.className = "btn"; dl.textContent = "Download image";
  dl.addEventListener("click", () => {
    const a = document.createElement("a"); a.href = cv.toDataURL("image/png");
    a.download = (D.title.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "design") + (edit ? "-edit" : "-share") + "-qr.png";
    document.body.appendChild(a); a.click(); a.remove();
  });
  const cl = document.createElement("button"); cl.type = "button"; cl.className = "btn"; cl.textContent = "Close";
  cl.addEventListener("click", () => { const b = qrFor; qrClose(); if (b) b.focus(); });
  row.append(dl, cl); qrPop.append(head, cv, row);
  qrPop.hidden = false; qrPlace(); cl.focus();
}
function qrPlace() {
  if (!qrFor) return;
  const r = qrFor.getBoundingClientRect(), w = qrPop.offsetWidth, h = qrPop.offsetHeight;
  const left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8));
  const below = r.bottom + 8 + h <= innerHeight || r.top - 8 - h < 0;
  qrPop.style.left = (left + scrollX) + "px";
  qrPop.style.top = ((below ? r.bottom + 8 : r.top - 8 - h) + scrollY) + "px";
}
document.querySelectorAll(".qr-btn").forEach(b => b.addEventListener("click", e => {
  e.stopPropagation();
  if (qrFor === b) qrClose(); else qrOpen(b);
}));
document.addEventListener("click", e => { if (qrFor && !qrPop.contains(e.target)) qrClose(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && qrFor) { const b = qrFor; qrClose(); b.focus(); } });
window.addEventListener("resize", qrPlace);   // phones resize when the address bar hides; keep it open

$("ownCopyBtn").addEventListener("click", () => {
  if (LS.get("filet-draft-new", null) && !confirm("You have an unsaved design on this device. Replace it with this copy?")) return;
  const copy = validDesign(serialize());
  load(copy, null, { dirty: true, status: "Your copy, not saved yet" });
  toast("This copy is yours to change. Click Save to get your own links.");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- My designs (this device) ---------- */
const mineKey = m => m.view ? "v:" + m.vid : m.id;
const curKey = () => viewOnly ? "v:" + vid : id;
function remember() {
  const entry = viewOnly ? { view: true, vid } : { id, vid };
  const mine = LS.get("filet-mine", []).filter(m => mineKey(m) !== curKey());
  mine.unshift({ ...entry, title: D.title, size: `${D.w}×${D.h}`, t: Date.now() });
  LS.set("filet-mine", mine.slice(0, 100));
  renderMine();
}
function renderMine() {
  const ul = $("mine"), mine = LS.get("filet-mine", []);
  ul.textContent = "";
  if (!mine.length) { ul.innerHTML = `<li class="empty">Nothing saved on this device yet. Click <b>Save</b> to keep a design.</li>`; return; }
  mine.forEach(m => {
    const li = document.createElement("li"); if (mineKey(m) === curKey()) li.className = "cur";
    const a = document.createElement("a"); a.href = m.view ? "#view-" + m.vid : "#" + m.id; a.textContent = m.title || "Untitled";
    const meta = document.createElement("span"); meta.className = "meta";
    meta.textContent = `${m.view ? "view only · " : ""}${m.size} · ${new Date(m.t).toLocaleDateString()}`;
    const x = document.createElement("button"); x.type = "button"; x.className = "x"; x.textContent = "remove";
    x.title = "Remove from this list or delete";
    x.addEventListener("click", () => confirmRemove(li, m));
    const left = document.createElement("div"); left.append(a, document.createElement("br"), meta);
    li.append(left, x); ul.appendChild(li);
  });
}
function confirmRemove(li, m) {
  li.lastChild.remove();
  const box = document.createElement("span"); box.className = "meta";
  box.innerHTML = `<button type="button" class="x" data-k="list">from list</button> ` + (m.view ? "" : `<button type="button" class="x" data-k="del">delete for good</button> `) + `<button type="button" class="x" data-k="no">cancel</button>`;
  li.appendChild(box);
  box.addEventListener("click", async e => {
    const k = e.target.dataset.k; if (!k) return;
    if (k === "no") return renderMine();
    if (k === "del") {
      try { await api("delete", { id: m.id }); toast("Deleted. The link no longer works."); }
      catch (err) { toast("Couldn't delete: " + err.message); return; }
      if (m.id === id) { id = null; vid = null; dirty = true; history.replaceState(null, "", location.pathname); showLink(); setStatus("Not saved yet", true); }
    }
    LS.set("filet-mine", LS.get("filet-mine", []).filter(x => mineKey(x) !== mineKey(m)));
    if (!m.view) LS.del("filet-draft-" + m.id);
    renderMine();
  });
}
$("openLinkForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = $("openLinkIn").value.trim(), m = v.match(/(view-)?([A-Za-z0-9_-]{22})\s*$/);
  if (!m) { toast("That doesn't look like a Filet Studio link."); return; }
  $("openLinkIn").value = ""; m[1] ? openView(m[2]) : openId(m[2]);
});

async function openId(x) {
  if (x === id && !viewOnly) return;
  if (dirty && !viewOnly) LS.set(draftKey(), { ts: Date.now(), design: serialize() });
  setStatus("Opening…");
  try {
    const j = await api("load&id=" + encodeURIComponent(x));
    const des = validDesign(j.design); if (!des) throw new Error("design is damaged");
    if (j.progress) {
      const loc = LS.get("filet-row-" + x, null), lt = (loc && loc.t) || 0;
      if (j.progress_t * 1000 > lt) LS.set("filet-row-" + x, { n: j.progress, t: j.progress_t * 1000 });
    }
    const draft = LS.get("filet-draft-" + x, null);
    const dd = draft && draft.ts > j.updated * 1000 ? validDesign(draft.design) : null;
    if (dd) load(dd, x, { vid: j.vid, dirty: true, status: "Restored unsaved changes from this device" });
    else load(des, x, { vid: j.vid });
    remember();
  } catch (e) {
    setStatus("Couldn't open that design: " + e.message, true);
    if (!D) startDefault();
  }
}
async function openView(v) {
  if (viewOnly && v === vid) return;
  if (dirty && !viewOnly) LS.set(draftKey(), { ts: Date.now(), design: serialize() });
  setStatus("Opening…");
  try {
    const j = await api("view&id=" + encodeURIComponent(v));
    const des = validDesign(j.design); if (!des) throw new Error("design is damaged");
    load(des, null, { vid: v, view: true });
    remember();
  } catch (e) {
    setStatus("Couldn't open that design: " + e.message, true);
    if (!D) startDefault();
  }
}
function route(h) {
  let m;
  if ((m = h.match(/^view-([A-Za-z0-9_-]{22})$/))) { openView(m[1]); return true; }
  if (/^[A-Za-z0-9_-]{22}$/.test(h)) { openId(h); return true; }
  return false;
}
window.addEventListener("hashchange", () => route(location.hash.slice(1)));

/* ---------- Files and print ---------- */
$("downloadBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ app: "filet-studio", ...serialize() }, null, 1)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = (D.title.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "design") + ".filet.json";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("fileIn").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const des = validDesign(JSON.parse(await f.text()));
    if (!des) throw 0;
    if (!okToReplace()) return;
    if (dirty) LS.set(draftKey(), { ts: Date.now(), design: serialize() });
    load(des, null, { dirty: true }); toast("Opened. Save it to get a link.");
  } catch (err) { toast("That file isn't a Filet Studio design."); }
});
$("printBtn").addEventListener("click", () => window.print());

/* ---------- Start ---------- */
function startDefault() {
  const draft = LS.get("filet-draft-new", null), dd = draft && validDesign(draft.design);
  if (dd) load(dd, null, { dirty: true, status: "Restored your unsaved design" });
  else load(makeDesign("Coffee and Crochet", COFFEE, {}), null);
}

/* ---------- PDF pattern ---------- */
const JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
function loadJsPDF() {
  if (window.jspdf) return Promise.resolve();
  return new Promise((ok, bad) => {
    const sc = document.createElement("script"); sc.src = JSPDF_URL; sc.onload = ok;
    sc.onerror = () => bad(new Error("couldn't load the PDF maker"));
    document.head.appendChild(sc);
  });
}
// Plain chart image for print: no highlight, row numbers both sides, column numbers.
function chartImage() {
  const w = D.w, h = D.h, c = Math.max(8, Math.min(40, Math.floor(2400 / w))), M = Math.round(c * 2.2), T = Math.round(c * 0.6);
  const cv = document.createElement("canvas"); cv.width = w * c + 2 * M; cv.height = h * c + T + Math.round(c * 1.6);
  const x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < h; i++) for (let k = 0; k < w; k++) if (D.grid[i][k] === "X") { x.fillStyle = "#1E2423"; x.fillRect(M + k * c, T + i * c, c, c); }
  for (let k = 0; k <= w; k++) { x.strokeStyle = k % 10 === 0 ? "#444" : "#bbb"; x.lineWidth = k % 10 === 0 ? 2 : 1;
    x.beginPath(); x.moveTo(M + k * c, T); x.lineTo(M + k * c, T + h * c); x.stroke(); }
  for (let i = 0; i <= h; i++) { const n = h - i; x.strokeStyle = n % 10 === 0 ? "#444" : "#bbb"; x.lineWidth = n % 10 === 0 ? 2 : 1;
    x.beginPath(); x.moveTo(M, T + i * c); x.lineTo(M + w * c, T + i * c); x.stroke(); }
  x.fillStyle = "#333"; x.font = `${Math.round(c * 0.62)}px Helvetica, Arial, sans-serif`; x.textBaseline = "middle";
  for (let i = 0; i < h; i++) { const n = h - i, y = T + i * c + c / 2;
    if (RL(n)) { x.textAlign = "left"; x.fillText(n, M + w * c + c * 0.3, y); } else { x.textAlign = "right"; x.fillText(n, M - c * 0.3, y); } }
  x.textAlign = "center";
  for (let k = 10; k <= w; k += 10) x.fillText(k, M + k * c, T + h * c + c * 0.8);
  return { url: cv.toDataURL("image/png"), aspect: cv.width / cv.height };
}
const latin = s => String(s).replace(/[→]/g, "to").replace(/[≈]/g, "about").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "");

async function makePDF() {
  const btn = $("pdfBtn"); btn.disabled = true; const old = btn.textContent; btn.textContent = "Making PDF…";
  try {
    await loadJsPDF();
    const { jsPDF } = window.jspdf;
    const chartImg = chartImage();
    const land = chartImg.aspect > 1.25;
    const doc = new jsPDF({ unit: "in", format: "letter", orientation: land ? "landscape" : "portrait" });
    const ink = [30, 36, 35], muted = [89, 96, 92], rust = [160, 68, 31];
    const title = latin(D.title) || "Untitled";
    const wi = D.w / D.spi, hi = D.h / D.rpi;
    const pw = () => doc.internal.pageSize.getWidth(), ph = () => doc.internal.pageSize.getHeight();
    const m = 0.6;

    // Page 1: title, facts, chart
    doc.setTextColor(...ink); doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.text(title, m, m + 0.25);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(...muted);
    doc.text(latin(`${D.w} x ${D.h} squares  ·  about ${wi.toFixed(1)} x ${hi.toFixed(1)} in (${(wi * 2.54).toFixed(0)} x ${(hi * 2.54).toFixed(0)} cm)  ·  gauge ${D.spi} squares and ${D.rpi} rows per inch  ·  foundation chain ${workingOrder(1)[0] === "X" ? 3 * D.w + 3 : 3 * D.w + 5}`), m, m + 0.55);
    let top = m + 0.8, avW = pw() - 2 * m, avH = ph() - top - m - 1.2;
    let iw = avW, ih = iw / chartImg.aspect; if (ih > avH) { ih = avH; iw = ih * chartImg.aspect; }
    doc.addImage(chartImg.url, "PNG", m + (avW - iw) / 2, top, iw, ih);
    let ky = top + ih + 0.3;
    doc.setFillColor(...ink); doc.rect(m, ky - 0.12, 0.14, 0.14, "F");
    doc.setDrawColor(150); doc.rect(m + 1.6, ky - 0.12, 0.14, 0.14, "S");
    doc.setTextColor(...ink); doc.setFontSize(10);
    doc.text(T("Filled square: 3 dc"), m + 0.22, ky); doc.text(T("Open square: ch 2, skip 2, dc"), m + 1.82, ky);
    doc.setTextColor(...muted);
    doc.text(latin(chartHelpText()), m, ky + 0.25);
    doc.text(latin(termKey()), m, ky + 0.45);
    doc.text(latin("Thread: " + yarnText()), m, ky + 0.65);
    if (buyText()) doc.text(latin(buyText()), m, ky + 0.85);

    // Instruction pages (portrait)
    doc.addPage("letter", "portrait");
    let y = m + 0.1;
    const bottom = () => ph() - m - 0.3;
    const need = h => { if (y + h > bottom()) { doc.addPage("letter", "portrait"); y = m + 0.1; } };
    const heading = t => { need(0.6); doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...ink); doc.text(t, m, y + 0.15); y += 0.4; };
    const para = (t, opts = {}) => {
      doc.setFont("helvetica", opts.bold ? "bold" : "normal"); doc.setFontSize(opts.size || 10.5); doc.setTextColor(...(opts.color || ink));
      const lines = doc.splitTextToSize(latin(t), (opts.width || pw() - 2 * m) - (opts.indent || 0));
      const lh = (opts.size || 10.5) / 72 * 1.4;
      lines.forEach(l => { need(lh); doc.text(l, m + (opts.indent || 0), y + lh * 0.75); y += lh; });
      y += opts.after ?? 0.08;
    };
    if (D.notes && D.notes.trim()) { heading("Notes"); para(D.notes, { after: 0.2 }); }
    heading("Getting started");
    para(termKey(), { size: 9.5, color: muted, after: 0.12 });
    [...$("startSteps").querySelectorAll("li")].forEach((li, k) => para(`${k + 1}.  ${li.textContent}`, { indent: 0.1, after: 0.1 }));
    y += 0.1;
    heading("Working each square");
    const tbl = [["Square below", "Filled square on top", "Open square on top"], ...HOWTO.map(r => r.map(T))];
    const cw = [1.3, 2.95, 3.05];
    tbl.forEach((r, ri) => {
      need(0.45); let x = m; doc.setFont("helvetica", ri === 0 ? "bold" : "normal"); doc.setFontSize(9.5); doc.setTextColor(...ink);
      const hgt = Math.max(...r.map((t, ci) => doc.splitTextToSize(t, cw[ci] - 0.12).length)) * 0.17 + 0.1;
      r.forEach((t, ci) => { doc.setDrawColor(200); doc.rect(x, y, cw[ci], hgt, "S"); doc.text(doc.splitTextToSize(t, cw[ci] - 0.12), x + 0.06, y + 0.17); x += cw[ci]; });
      y += hgt;
    });
    y += 0.15;
    para(T(HOWTO_NOTE), { size: 9.5, color: muted, after: 0.25 });

    // Row by row with strip graphics
    heading("Row by row");
    para("Each strip shows the row as it looks on the chart. The arrow shows which way to work it. Counts are squares, in working order. Tick the box when a row is done.", { size: 9.5, color: muted, after: 0.15 });
    const stripX = m + 0.95, stripW = pw() - m - stripX;
    const cell = Math.min(stripW / D.w, 0.16);
    for (let n = 1; n <= D.h; n++) {
      doc.setFontSize(9.5);
      const txt = runs(n) + (n === 1 ? "  (into the foundation chain)" : workingOrder(n)[0] === "." ? T("  - starts open: ch 5 to turn") : "");
      const lines = doc.splitTextToSize(latin(txt), stripW);
      const blockH = cell + 0.08 + lines.length * 0.16 + 0.14;
      need(blockH);
      doc.setDrawColor(120); doc.setLineWidth(0.01); doc.rect(m, y + 0.01, 0.13, 0.13, "S");
      doc.setFont("helvetica", "bold"); doc.setTextColor(...ink); doc.text(`Row ${n}`, m + 0.2, y + 0.12);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...muted);
      doc.text(RL(n) ? "<- right to left" : "left to right ->", m + 0.2, y + 0.27);
      const row = D.grid[D.h - n];
      doc.setFillColor(255, 255, 255); doc.setDrawColor(170); doc.rect(stripX, y, cell * D.w, cell, "FD");
      doc.setFillColor(...ink);
      for (let k = 0; k < D.w;) { if (row[k] === "X") { let e = k; while (e < D.w && row[e] === "X") e++; doc.rect(stripX + k * cell, y, (e - k) * cell, cell, "F"); k = e; } else k++; }
      if (cell >= 0.045) { doc.setDrawColor(190); doc.setLineWidth(0.005); for (let k = 1; k < D.w; k++) doc.line(stripX + k * cell, y, stripX + k * cell, y + cell); }
      doc.setDrawColor(...rust); doc.setLineWidth(0.015);
      for (let k = 10; k < D.w; k += 10) doc.line(stripX + k * cell, y - 0.03, stripX + k * cell, y + cell + 0.03);
      doc.setLineWidth(0.01);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...ink);
      doc.text(lines, stripX, y + cell + 0.2);
      y += blockH;
    }

    // Finishing edge
    if (D.edge && D.edge !== "none") {
      y += 0.2; heading("Finishing edge: " + T(EDGES[D.edge]));
      [...$("edgeSteps").querySelectorAll("li")].forEach(li => para(li.textContent, { indent: 0.1, after: 0.1 }));
    }

    // Finished look
    renderPhoto();
    const ph0 = $("photo"), pa = ph0.width / ph0.height;
    doc.addPage("letter", pa > 1.25 ? "landscape" : "portrait");
    y = m + 0.1; heading("Finished look");
    let fw = pw() - 2 * m, fh = fw / pa; const fav = ph() - y - m - 0.6; if (fh > fav) { fh = fav; fw = fh * pa; }
    doc.addImage(ph0.toDataURL("image/jpeg", 0.85), "JPEG", m, y, fw, fh);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...muted);
    doc.text("A drawing of the stitches at your gauge, not a photo.", m, y + fh + 0.25);

    // Footers
    const total = doc.internal.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      doc.setPage(i); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...muted);
      doc.text(`${title}  ·  page ${i} of ${total}`, m, ph() - 0.35);
      doc.text(latin("Filet Studio  ·  " + (location.host + location.pathname).replace(/^www\./, "").replace(/\/(index\.php)?$/, "")), pw() - m, ph() - 0.35, { align: "right" });
    }
    doc.save((D.title.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "design") + "-pattern.pdf");
  } catch (e) {
    toast("Couldn't make the PDF: " + e.message);
  } finally { btn.disabled = false; btn.textContent = old; }
}
$("pdfBtn").addEventListener("click", makePDF);

/* ---------- Preferences: hand and terms (per device) ---------- */
const prefs = Object.assign({ left: false, terms: "us" }, LS.get("filet-prefs", {}));
function RL(n) { return (n % 2 === 1) !== !!prefs.left; }   // true when row n is worked right to left
function T(s) {
  if (prefs.terms !== "uk") return s;
  return s.replace(/\bdc\b/g, "tr").replace(/\bDc\b/g, "Tr").replace(/\bsc\b/g, "dc").replace(/\bSc\b/g, "Dc")
    .replace(/\bskipped\b/g, "missed").replace(/\bskip\b/g, "miss").replace(/\bSkip\b/g, "Miss");
}
function termKey() {
  const edge = D && D.edge && D.edge !== "none";
  return prefs.terms === "uk" ? `UK terms: ch = chain, tr = treble crochet (US double crochet), ${edge ? "dc = double crochet (US single crochet), " : ""}sl st = slip stitch, sp = space, miss = skip.`
    : `US terms: ch = chain, dc = double crochet (UK treble), ${edge ? "sc = single crochet (UK double crochet), " : ""}sl st = slip stitch, sp = space.`;
}
const HOWTO = [["Open", "2 dc into the ch-2 space, then dc in the next dc", "ch 2, skip the space, dc in the next dc"],
  ["Filled", "dc in each of the next 3 dc", "ch 2, skip 2 dc, dc in the next dc"]];
const HOWTO_NOTE = "A filled square never has chains. Every row ends with a dc into the top of the turning chain below it.";
function chartHelpText() {
  return `Row 1 is at the bottom. Odd rows are worked ${RL(1) ? "right to left" : "left to right"} and even rows ${RL(1) ? "left to right" : "right to left"}. Row numbers sit on the side where each row starts.`;
}
function renderHowto() {
  const tb = $("howtoBody"); tb.textContent = "";
  HOWTO.forEach(r => { const tr = document.createElement("tr"); r.forEach(c => { const td = document.createElement("td"); td.textContent = T(c); tr.appendChild(td); }); tb.appendChild(tr); });
  $("howtoNote").textContent = T(HOWTO_NOTE);
  $("termKey").textContent = termKey();
  $("chartHelp").textContent = chartHelpText() + " Heavier lines mark every 10 squares. Click a row in the list below to highlight it.";
  $("rowsHelp").textContent = "Counts are squares, not stitches, in working order. " + (id && !viewOnly
    ? "Your place is saved with this design's edit link, so it follows you to other devices."
    : "Your place is remembered on this device.");
}
$("prefTerms").value = prefs.terms; $("prefHand").value = prefs.left ? "left" : "right";
$("prefTerms").addEventListener("change", () => { prefs.terms = $("prefTerms").value; LS.set("filet-prefs", prefs); refreshAll(); });
$("prefHand").addEventListener("change", () => { prefs.left = $("prefHand").value === "left"; LS.set("filet-prefs", prefs); buildRowList(); refreshAll(); });

/* ---------- Row place, synced through the edit link ---------- */
function localRow() {
  const v = LS.get(rowKey(), 1);
  return typeof v === "number" ? { n: v | 0, t: 0 } : { n: (v && v.n) | 0 || 1, t: (v && v.t) || 0 };
}
let progT;
function syncProgress() {
  if (!id || viewOnly) return;
  clearTimeout(progT);
  const theId = id, row = curRow;
  progT = setTimeout(() => api("progress", { id: theId, row }).catch(() => {}), 1200);
}

/* ---------- Drawing tools: mirror and stamps ---------- */
let tool = "draw", mirror = "off";
function mirrorPts(i, x) {
  const pts = [[i, x]];
  if (mirror === "lr" || mirror === "both") pts.push([i, D.w - 1 - x]);
  if (mirror === "tb" || mirror === "both") pts.push([D.h - 1 - i, x]);
  if (mirror === "both") pts.push([D.h - 1 - i, D.w - 1 - x]);
  return pts;
}
function paintAt(i, x) { mirrorPts(i, x).forEach(([a, b]) => paintCell(a, b)); }
function stampRows() { return scale(glyph(MOTIFS[$("stampSel").value]), +$("stampSize").value); }
function stampAt(i, x) {
  const m = stampRows(), mh = m.length, mw = m[0].length;
  const i0 = i - Math.floor(mh / 2), x0 = x - Math.floor(mw / 2);
  const place = (rows, ti, tx) => rows.forEach((r, a) => r.split("").forEach((c, b) => {
    const ii = ti + a, xx = tx + b;
    if (c === "X" && ii >= 0 && ii < D.h && xx >= 0 && xx < D.w) D.grid[ii][xx] = "X";
  }));
  const flipH = rows => rows.map(r => r.split("").reverse().join("")), flipV = rows => rows.slice().reverse();
  const mi0 = D.h - (i0 + mh), mx0 = D.w - (x0 + mw);
  place(m, i0, x0);
  if (mirror === "lr" || mirror === "both") place(flipH(m), i0, mx0);
  if (mirror === "tb" || mirror === "both") place(flipV(m), mi0, x0);
  if (mirror === "both") place(flipV(flipH(m)), mi0, mx0);
}
$("toolSel").addEventListener("change", () => {
  tool = $("toolSel").value;
  $("stampWrap").hidden = $("stampSizeWrap").hidden = tool !== "stamp";
  $("mirrorWrap").hidden = tool === "select";
  if (tool !== "select") { sel = null; pasting = false; ghost = null; }
  updSelUI(); drawChart();
});
$("mirrorSel").addEventListener("change", () => { mirror = $("mirrorSel").value; $("mirrorHint").hidden = mirror === "off"; drawChart(); });

/* ---------- Borders ---------- */
// Each style is a list of bands from the outside in. "X" = solid line, "." = open; longer strings repeat along the edge.
const BORDERS = {
  double: { name: "Double line", rows: ["X", ".", "X", "."], line: true },
  single: { name: "Single line", rows: ["X", "."], line: true },
  thick: { name: "Thick line", rows: ["X", "X", "."], line: true },
  dots: { name: "Line and dots", rows: ["X", ".", "X..", "."] },
  checker: { name: "Checkerboard", rows: ["X", "X.", ".X", "X", "."] },
  zigzag: { name: "Zigzag", rows: ["X", ".", "X...", ".X.X", "..X.", ".", "X", "."] },
  diamonds: { name: "Diamonds", rows: ["X", ".", "..X...", ".XXX..", "XXXXX.", ".XXX..", "..X...", ".", "X", "."] },
  hearts: { name: "Hearts", rows: ["X", ".", ".XX.XX..", "XXXXXXX.", "XXXXXXX.", ".XXXXX..", "..XXX...", "...X....", ".", "X", "."] },
  crosses: { name: "Crosses", rows: ["X", ".", ".X...", "XXX..", ".X...", ".X...", ".X...", ".", "X", "."] },
  none: { name: "None", rows: [] },
};
function borderInsets(style, sides) {
  const B = BORDERS[style], k = B.rows.length;
  if (!k) return { top: 0, bottom: 0, left: 0, right: 0 };
  if (sides === "tb" && !B.line) return { top: k, bottom: k, left: 2, right: 2 };
  return { top: k, bottom: k, left: k, right: k };
}
function drawBorder(g, W, H, style, sides) {
  const B = BORDERS[style], k = B.rows.length; if (!k) return;
  const tiled = B.rows.filter(r => r.length > 1), P = tiled.length ? tiled[0].length : 1;
  // trailing open columns of the motif, so only whole motifs are drawn and they sit centered
  let tg = 0; while (tg < P - 1 && tiled.every(r => r[P - 1 - tg] === ".")) tg++;
  // the motif rows, so the bottom band can be flipped and its motifs stand upright
  const mA = B.rows.findIndex(r => r.length > 1), mB = B.rows.length - 1 - [...B.rows].reverse().findIndex(r => r.length > 1);
  const pat = (d, along, start, L, flip) => {
    if (flip && d >= mA && d <= mB) d = mA + mB - d;
    const r = B.rows[d]; if (r.length === 1) return r;
    const n = Math.floor((L + tg) / P), used = n * P - tg, off = Math.floor((L - used) / 2), q = along - start - off;
    return q < 0 || q >= used ? "." : r[q % P];
  };
  if (sides === "tb" && !B.line) {
    for (let i = 0; i < H; i++) for (let x = 0; x < W; x++) {
      if (i === 0 || i === H - 1 || x === 0 || x === W - 1) { g[i][x] = "X"; continue; }
      const dv = Math.min(i, H - 1 - i);
      if (dv < k && x >= 2 && x <= W - 3) g[i][x] = pat(dv, x, 2, W - 4, i > H / 2);
    }
    return;
  }
  for (let i = 0; i < H; i++) for (let x = 0; x < W; x++) {
    const dv = Math.min(i, H - 1 - i), dh = Math.min(x, W - 1 - x), d = Math.min(dv, dh);
    if (d >= k) continue;
    if (B.line) { g[i][x] = B.rows[d]; continue; }
    if (dv < k && dh < k) {   // corner: solid block, with the plain lines running through its spacer
      g[i][x] = Math.max(dv, dh) < k - 1 ? "X" : (B.rows[d].length === 1 ? B.rows[d] : ".");
      continue;
    }
    g[i][x] = dv === d ? pat(d, x, k, W - 2 * k, i > H / 2) : pat(d, i, k, H - 2 * k, x > W / 2);
  }
}
$("addBorderGo").addEventListener("click", () => {
  const style = $("addBorderSel").value, sides = $("addBorderSides").value;
  const ins = borderInsets(style, sides);
  const W = D.w + ins.left + ins.right, H = D.h + ins.top + ins.bottom;
  if (!ins.top) return;
  if (W > LIM.wMax || H > LIM.hMax) { toast(`That border would make the chart ${W} × ${H}; the limit is ${LIM.wMax} × ${LIM.hMax}.`); return; }
  pushUndo();
  const g = Array.from({ length: H }, () => Array(W).fill("."));
  drawBorder(g, W, H, style, sides);
  for (let i = 0; i < D.h; i++) for (let x = 0; x < D.w; x++) g[i + ins.top][x + ins.left] = D.grid[i][x];
  D.grid = g; D.w = W; D.h = H; $("rsW").value = W; $("rsH").value = H;
  markDirty(); buildRowList(); refreshAll();
  toast(`Border added. The chart is now ${W} × ${H}. Undo removes it.`);
});

/* ---------- Picture to chart ---------- */
let picImg = null, picGrid = null;
function otsu(lums) {
  const hist = new Array(256).fill(0); lums.forEach(v => hist[v]++);
  const total = lums.length; let sum = 0; for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sB = 0, wB = 0, best = 0, th = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue; const wF = total - wB; if (!wF) break;
    sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2;
    if (v > best) { best = v; th = t; }
  }
  return th;
}
function picLums() {
  let W = Math.min(LIM.wMax, Math.max(10, $("picW").value | 0));
  let H = Math.round(W * (picImg.height / picImg.width) * D.rpi / D.spi);
  if (H > LIM.hMax) { W = Math.max(10, Math.round(W * LIM.hMax / H)); H = LIM.hMax; }
  H = Math.max(3, H);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.drawImage(picImg, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data, lums = [];
  for (let p = 0; p < d.length; p += 4) lums.push(Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]));
  return { W, H, lums };
}
function renderPic() {
  if (!picImg) return;
  const { W, H, lums } = picLums(), th = +$("picT").value, inv = $("picInv").checked;
  let g = Array.from({ length: H }, (_, i) => Array.from({ length: W }, (_, x) => ((lums[i * W + x] < th) !== inv) ? "X" : "."));
  if ($("picClean").checked) {
    const on = (i, x) => i >= 0 && i < H && x >= 0 && x < W && g[i][x] === "X";
    g = g.map((r, i) => r.map((c, x) => {
      const n = [on(i - 1, x), on(i + 1, x), on(i, x - 1), on(i, x + 1)].filter(Boolean).length;
      return c === "X" && n === 0 ? "." : c === "." && n === 4 ? "X" : c;
    }));
  }
  picGrid = g;
  const cv = $("picCanvas"), c = Math.max(3, Math.min(10, Math.floor(900 / W)));
  cv.width = W * c; cv.height = H * c;
  const x = cv.getContext("2d"); x.fillStyle = "#FBF9F3"; x.fillRect(0, 0, cv.width, cv.height);
  x.fillStyle = "#1E2423";
  g.forEach((r, i) => r.forEach((v, k) => { if (v === "X") x.fillRect(k * c, i * c, c, c); }));
  if (c >= 5) { x.strokeStyle = "rgba(0,0,0,.08)"; for (let k = 0; k <= W; k++) { x.beginPath(); x.moveTo(k * c + .5, 0); x.lineTo(k * c + .5, H * c); x.stroke(); } }
  $("picInfo").textContent = `${W} × ${H} squares, about ${(W / D.spi).toFixed(1)} × ${(H / D.rpi).toFixed(1)} in at your gauge. Move the darkness cutoff until the shape reads well.`;
  $("picNew").disabled = $("picAdd").disabled = false;
}
$("picIn").addEventListener("change", e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { picImg = im; const { lums } = picLums(); $("picT").value = otsu(lums); renderPic(); URL.revokeObjectURL(url); };
  im.onerror = () => { toast("That file couldn't be read as a picture."); URL.revokeObjectURL(url); };
  im.src = url;
});
["picW", "picT", "picInv", "picClean"].forEach(k => $(k).addEventListener("input", renderPic));
$("picNew").addEventListener("click", () => {
  if (!picGrid || !okToReplace()) return;
  load(makeDesign("Picture design", picGrid.map(r => r.join(""))), null, { dirty: true, edit: true });
  document.querySelector(".chart-card").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("picAdd").addEventListener("click", () => {
  if (!picGrid || viewOnly) return;
  pushUndo();
  const H = picGrid.length, W = picGrid[0].length, i0 = Math.floor((D.h - H) / 2), x0 = Math.floor((D.w - W) / 2);
  picGrid.forEach((r, i) => r.forEach((c, x) => { const ii = i + i0, xx = x + x0; if (c === "X" && ii >= 0 && ii < D.h && xx >= 0 && xx < D.w) D.grid[ii][xx] = "X"; }));
  markDirty(); refreshAll();
  toast(W > D.w || H > D.h ? "Added. Parts that didn't fit were cut off; Undo takes it back." : "Added to the middle. Undo takes it back.");
  document.querySelector(".chart-card").scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------- Thread estimate ---------- */
// Standard model: each dc uses about 5.5 times its height in thread, each chain about one square width
// (3 chains span a square), plus 5% for tails. Then times the blended thread factor from finished pieces.
function stdYards(spi, rpi) {
  const DC = 5.5 / rpi, CH = 1 / spi;
  let dc = 0, ch = workingOrder(1)[0] === "X" ? 3 * D.w + 3 : 3 * D.w + 5;
  for (let n = 1; n <= D.h; n++) {
    dc += 1;
    workingOrder(n).forEach(c => { if (c === "X") dc += 3; else { dc += 1; ch += 2; } });
  }
  return (dc * DC + ch * CH + edgeInches(DC, CH)) / 36 * 1.05;
}
const yarnModelYards = () => stdYards(D.spi, D.rpi) * blend().f;
function yarnSpread() { const n = blend().nf; return n >= 10 ? 0.1 : n >= 3 ? 0.12 : 0.15; }
function yarnText() {
  const y = yarnModelYards(), sp = yarnSpread();
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  return `about ${r5(y)} yd (${r5(y * 0.9144)} m), likely ${r5(y * (1 - sp))} to ${r5(y * (1 + sp))} yd`;
}
function renderYarn() {
  const b = blend();
  $("yarnOut").innerHTML = `Thread: ${yarnText()}<small>Standard estimate, adjusted by ${b.nf} finished piece${b.nf === 1 ? "" : "s"} that ${b.nf === 1 ? "was" : "were"} weighed. Buy a little extra.${D.edge && D.edge !== "none" ? " Includes the finishing edge." : ""}</small>`;
  renderBuy();
}

/* ---------- Fill option lists, symbol buttons, picture start ---------- */
(function fillOptions() {
  const mOpts = Object.entries(MOTIF_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("nMotif").innerHTML = mOpts + `<option value="none">None</option>`;
  $("stampSel").innerHTML = mOpts;
  const bOpts = Object.entries(BORDERS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("");
  document.querySelectorAll(".border-sel").forEach(sel => { sel.innerHTML = bOpts; });
  $("addBorderSel").value = "diamonds";
})();
let lastLine = $("nLine1");
["nLine1", "nLine2"].forEach(k => $(k).addEventListener("focus", () => { lastLine = $(k); }));
document.querySelectorAll(".sym").forEach(b => b.addEventListener("click", () => {
  const el = lastLine, a = el.selectionStart ?? el.value.length, z = el.selectionEnd ?? a;
  el.value = (el.value.slice(0, a) + b.dataset.sym + el.value.slice(z)).slice(0, 30);
  el.focus(); el.setSelectionRange(a + 1, a + 1);
}));
document.querySelector('[data-start="pic"]').addEventListener("click", () => {
  $("picPanel").hidden = false; $("picPanel").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelectorAll("[data-start]").forEach(b => { if (b.dataset.start !== "pic") b.addEventListener("click", () => { $("picPanel").hidden = true; }); });

/* ---------- Gauge model: standard math, nudged by finished pieces ---------- */
// Standard gauges. Yarn weights: the Craft Yarn Council's crochet gauge (single crochet per 4 in, middle of the range)
// at the middle of its hook range, 3 stitches per square, times FILET_PULL. Thread sizes: traditional filet gauges.
// FILET_PULL: filet mesh comes out denser than solid stitches. Traditional size 10 filet is about 4 squares per inch on a
// 1.6 mm hook, where the Yarn Council's lace-weight gauge (32-42 dc per 4 in) works out to 3.08, and 4 / 3.08 = 1.3.
// Squares are taken as square (rows per inch = squares per inch). Another hook scales the gauge by standard hook / your hook.
const FILET_PULL = 1.3;
const YARNS = [
  { k: "t30", name: "Crochet thread size 30", spi: 6.0, hook: 1.0, range: "0.9–1.1 mm (steel 12–10)" },
  { k: "t20", name: "Crochet thread size 20", spi: 5.0, hook: 1.2, range: "1.1–1.3 mm (steel 10–9)" },
  { k: "t10", name: "Crochet thread size 10 (classic filet)", spi: 4.0, hook: 1.6, range: "1.5–1.75 mm (steel 7–5)" },
  { k: "t3", name: "Crochet thread size 3", spi: 3.2, hook: 2.2, range: "2.1–2.25 mm (steel 1–B)" },
  { k: "y1", name: "Super Fine (1) yarn: sock, fingering", sc: [21, 32], hook: 2.9, range: "2.25–3.5 mm" },
  { k: "y2", name: "Fine (2) yarn: sport, baby", sc: [16, 20], hook: 4.0, range: "3.5–4.5 mm" },
  { k: "y3", name: "Light (3) yarn: DK, light worsted", sc: [12, 17], hook: 5.0, range: "4.5–5.5 mm" },
  { k: "y4", name: "Medium (4) yarn: worsted, aran", sc: [11, 14], hook: 6.0, range: "5.5–6.5 mm" },
  { k: "y5", name: "Bulky (5) yarn: chunky", sc: [8, 11], hook: 7.75, range: "6.5–9 mm" },
  { k: "y6", name: "Super Bulky (6) yarn", sc: [5, 9], hook: 12, range: "9–15 mm" },
].map(y => ({ ...y, spi: y.spi || Math.round((y.sc[0] + y.sc[1]) / 2 / 4 / 3 * FILET_PULL * 100) / 100 }));
const yarnOf = k => YARNS.find(y => y.k === k) || YARNS.find(y => y.k === "y3");
function stdGauge(k, hook) { const y = yarnOf(k), s = y.spi * y.hook / (hook || y.hook); return { spi: s, rpi: s }; }
const r2 = v => Math.round(v * 100) / 100;

// Finished pieces. Each one gives up to three ratios, actual / standard: squares per inch, rows per inch, thread used.
// They are averaged on a log scale together with the standard itself, which counts as PRIOR_N pieces, so a few real
// pieces nudge the standard rather than replace it. One piece can move it at most 1.6 times (thread 0.6 to 1.8 times).
const PRIOR_N = 3, LIM_G = Math.log(1.6), LIM_F = [Math.log(0.6), Math.log(1.8)];
function pieceLogs(p) {   // p: { yarn, hook, w, h (squares), win, hin (inches), yd, model (standard yards at that gauge) }
  const g = stdGauge(p.yarn, p.hook), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const o = { lw: cl(Math.log(p.w / p.win / g.spi), -LIM_G, LIM_G), lh: cl(Math.log(p.h / p.hin / g.rpi), -LIM_G, LIM_G) };
  if (p.yd > 0 && p.model > 0) o.lf = cl(Math.log(p.yd / p.model), LIM_F[0], LIM_F[1]);
  return o;
}
// Built in: the site owner's own Pac-Man runner. 54 x 24 squares, Light (3) yarn, 3.75 mm hook, 26 x 11 in after blocking,
// 87 g of 273 yd/100 g yarn = 237.5 yd, where the standard thread model at that gauge says 202.5 yd.
const MEASURED = [pieceLogs({ yarn: "y3", hook: 3.75, w: 54, h: 24, win: 26, hin: 11, yd: 237.5, model: 202.5 })];
let COMM = { n: 0, lw: 0, lh: 0, nf: 0, lf: 0 };   // everyone's shared pieces, summed by the server
function blend() {
  const n = MEASURED.length + COMM.n, nf = MEASURED.filter(m => "lf" in m).length + COMM.nf;
  const sum = k => MEASURED.reduce((t, m) => t + (m[k] || 0), 0) + COMM[k];
  return { n, nf, w: Math.exp(sum("lw") / (PRIOR_N + n)), h: Math.exp(sum("lh") / (PRIOR_N + n)), f: Math.exp(sum("lf") / (PRIOR_N + nf)) };
}
function estGauge(k, hook) { const g = stdGauge(k, hook), b = blend(); return { spi: r2(g.spi * b.w), rpi: r2(g.rpi * b.h) }; }
// Yarn, hook and where the gauge came from. Older designs had only numbers: the default runner gauge was
// Light (3) on a 3.75 mm hook, and the old yarn list's numbers map to that yarn at its usual hook.
const OLD_PICKS = { "2.08,2.18": ["y3", 3.75], "6,6.29": ["t30"], "5,5.24": ["t20"], "4,4.19": ["t10"], "3.2,3.35": ["t3"],
  "3.4,3.56": ["y1"], "2.6,2.72": ["y2"], "1.8,1.89": ["y4"], "1.36,1.43": ["y5"], "1.15,1.21": ["y6"] };
function gaugeFields(o) {
  const k = YARNS.some(y => y.k === o.yarn) ? o.yarn : null;
  const hook = typeof o.hook === "number" && o.hook >= 0.5 && o.hook <= 25 ? o.hook : null;
  if (k && hook) return { yarn: k, hook, gsrc: o.gsrc === "own" ? "own" : "est" };
  const old = OLD_PICKS[`${o.spi},${o.rpi}`];
  if (old) return { yarn: old[0], hook: old[1] || yarnOf(old[0]).hook, gsrc: "est" };
  return { yarn: "y3", hook: 5, gsrc: "own" };
}
function applyEst() { if (D && D.gsrc === "est") Object.assign(D, estGauge(D.yarn, D.hook)); }

const setVal = (el, v) => { if (document.activeElement !== el) el.value = v; };
function renderGauge() {
  setVal($("yarnWeight"), D.yarn); setVal($("hook"), D.hook); setVal($("spi"), D.spi); setVal($("rpi"), D.rpi);
  const b = blend();
  $("yarnHint").textContent = `Usual hook: ${yarnOf(D.yarn).range}. A smaller hook makes a smaller, firmer piece.`;
  $("gaugeSrc").innerHTML = D.gsrc === "own"
    ? `Using your own gauge numbers. <button type="button" class="btn small" id="useEst">Use the estimate for this yarn and hook</button>`
    : `Estimated: standard gauge for this yarn and hook, adjusted by ${b.n} finished piece${b.n === 1 ? "" : "s"}. A blocked swatch gives the real numbers; type them in above.`;
}
$("yarnWeight").innerHTML = YARNS.map(y => `<option value="${y.k}">${y.name}</option>`).join("");
$("mYarn").innerHTML = $("yarnWeight").innerHTML;
function setGaugeFromPick() {
  D.gsrc = "est"; applyEst(); markDirty();
  renderSize(); renderSteps(); renderYarn(); schedulePhoto();
}
$("yarnWeight").addEventListener("change", () => { D.yarn = $("yarnWeight").value; D.hook = yarnOf(D.yarn).hook; $("hook").value = D.hook; setGaugeFromPick(); });
$("hook").addEventListener("input", () => { const v = parseFloat($("hook").value); if (!(v >= 0.5 && v <= 25)) return; D.hook = v; setGaugeFromPick(); });
$("gaugeSrc").addEventListener("click", e => { if (e.target.id === "useEst") setGaugeFromPick(); });
const _renderSize = renderSize;
renderSize = function () { _renderSize(); renderGauge(); renderMade(); };

/* ---------- Finished piece: share how it came out ---------- */
const madeKey = () => id || (vid ? "v" + vid : null);
function madeAll() { const m = LS.get("filet-made", {}); return m && typeof m === "object" && !Array.isArray(m) ? m : {}; }
function newRid() {
  const a = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function setComm(j) {
  if (!j || typeof j.n !== "number") return;
  COMM = { n: j.n | 0, lw: +j.lw || 0, lh: +j.lh || 0, nf: j.nf | 0, lf: +j.lf || 0 };
  if (D) { applyEst(); refreshAll(); }
}
function renderMade() {
  const key = madeKey(), rec = key && madeAll()[key];
  if (!$("madeBox").contains(document.activeElement)) {
    const cm = rec && rec.unit === "cm";
    $("mYarn").value = rec ? rec.yarn : D.yarn; $("mHook").value = rec ? rec.hook : D.hook;
    $("mUnit").value = cm ? "cm" : "in";
    $("mW").value = rec ? r2(rec.win * (cm ? 2.54 : 1)) : ""; $("mH").value = rec ? r2(rec.hin * (cm ? 2.54 : 1)) : "";
    $("mYd").value = rec && rec.yd ? Math.round(rec.yd) : ""; $("mYdUnit").value = "yd";
  }
  $("mSend").textContent = rec ? "Update my numbers" : "Send my numbers";
  $("mRemove").hidden = !rec;
  $("mOut").innerHTML = !key ? "Save the design first, so your numbers stay with it."
    : rec ? `Sent ${new Date(rec.t).toLocaleDateString()}. Your piece came out at ${r2(D.w / rec.win)} squares and ${r2(D.h / rec.hin)} rows per inch. <button type="button" class="btn small" id="mUse">Use that as this design's gauge</button>`
    : "";
}
$("mOut").addEventListener("click", e => {
  if (e.target.id !== "mUse") return;
  const rec = madeAll()[madeKey()]; if (!rec) return;
  Object.assign(D, { spi: r2(D.w / rec.win), rpi: r2(D.h / rec.hin), yarn: rec.yarn, hook: rec.hook, gsrc: "own" });
  markDirty(); refreshAll(); toast("This design now uses your piece's gauge.");
});
$("mSend").addEventListener("click", async () => {
  const key = madeKey(); if (!key) { toast("Save the design first."); return; }
  const u = $("mUnit").value === "cm" ? 2.54 : 1, yarn = $("mYarn").value, hook = parseFloat($("mHook").value);
  const win = parseFloat($("mW").value) / u, hin = parseFloat($("mH").value) / u;
  let yd = parseFloat($("mYd").value); if ($("mYdUnit").value === "m") yd /= 0.9144; if (!(yd > 0)) yd = null;
  if (!(win >= 0.5 && hin >= 0.5)) { toast("Enter the finished width and height."); return; }
  if (!(hook >= 0.5 && hook <= 25)) { toast("Enter the hook size in mm."); return; }
  const spiO = D.w / win, rpiO = D.h / hin, g = stdGauge(yarn, hook), rw = spiO / g.spi, rh = rpiO / g.rpi;
  if (rw > 2.5 || rw < 0.4 || rh > 2.5 || rh < 0.4) { toast("That's far from what this yarn and hook usually make. Check the size, the units and the hook."); return; }
  const model = Math.round(stdYards(spiO, rpiO) * 10) / 10;
  if (yd && (yd / model > 2.5 || yd / model < 0.4)) { toast("That much thread is far from what this piece should take. Check the yards and the label numbers."); return; }
  const all = madeAll(), rid = (all[key] && all[key].rid) || newRid();
  const p = { rid, yarn, hook, w: D.w, h: D.h, win: r2(win), hin: r2(hin), yd: yd ? Math.round(yd * 10) / 10 : null, model };
  const L = pieceLogs(p);
  $("mSend").disabled = true;
  try {
    const j = await api("report", { ...p, lw: L.lw, lh: L.lh });
    all[key] = { rid, yarn, hook, win: p.win, hin: p.hin, yd: p.yd, unit: u === 1 ? "in" : "cm", t: Date.now() };
    LS.set("filet-made", all); setComm(j);
    toast("Thank you. Your numbers are in, and the estimates now include them.");
  } catch (e) { toast("Couldn't send: " + e.message); }
  finally { $("mSend").disabled = false; }
});
$("mRemove").addEventListener("click", async () => {
  const all = madeAll(), key = madeKey(), rec = all[key]; if (!rec) return;
  try { setComm(await api("unreport", { rid: rec.rid })); } catch (e) { toast("Couldn't remove: " + e.message); return; }
  delete all[key]; LS.set("filet-made", all); renderMade(); toast("Your numbers were removed.");
});
$("wCalc").addEventListener("click", () => {
  const g = parseFloat($("wPiece").value), len = parseFloat($("wLen").value), lg = parseFloat($("wG").value), m = $("wUnit").value === "m";
  if (!(g > 0 && len > 0 && lg > 0)) { $("wOut").textContent = "Fill in all three numbers."; return; }
  const yd = g * len / lg / (m ? 0.9144 : 1);
  $("mYd").value = Math.round(yd); $("mYdUnit").value = "yd";
  $("wOut").textContent = `${g} g × ${len} ${m ? "m" : "yd"} ÷ ${lg} g = about ${Math.round(yd)} yd${m ? ` (${Math.round(g * len / lg)} m)` : ""}. Filled in above.`;
});
document.querySelector("#madeBox .weigh").addEventListener("toggle", e => {
  if (!e.target.open || $("wLen").value) return;
  if (parseFloat(ball.len) > 0) { $("wLen").value = ball.len; $("wUnit").value = ball.unit; }
  if (parseFloat(ball.g) > 0) $("wG").value = ball.g;
});

/* ---------- Finishing edge ---------- */
const EDGES = { none: "No edging", sc: "Plain edge: 2 rounds of sc", crab: "Crab stitch edge (reverse sc)", picot: "Picot edge", shell: "Shell edge" };
function edgeSteps() {
  const e = D.edge; if (!e || e === "none") return [];
  const W = D.w, H = D.h, S = 6 * W + 4 * H + 10, lr = !prefs.left;
  const st = [`<b>Round 1.</b> When the last row is done, don't fasten off (or join the thread at any corner). Ch 1, then sc evenly around all four sides. Along the top and bottom, 1 sc in each stitch, which is 3 per square (in an open square, 2 sc in the ch-2 space and 1 in the dc). Along each side, 2 sc around the post at the end of every row. In each corner, 3 sc. That is ${3 * W - 1} sc along the top and bottom between the corners, ${2 * H} along each side, and 3 at each corner: about ${S} in all. Join with a sl st to the first sc.`];
  if (e === "sc") st.push(`<b>Round 2.</b> Ch 1, sc in each sc around, with 3 sc in the middle sc of each corner (${S + 8} sc). Join with a sl st.`);
  if (e === "crab") st.push(`<b>Round 2.</b> Ch 1, then work reverse sc (crab stitch) in each sc around, going ${lr ? "left to right" : "right to left"}, the opposite of usual. For each one: insert the hook into the next sc to the ${lr ? "right" : "left"}, yarn over and pull up a loop, then yarn over and pull through both loops. Join with a sl st.`);
  if (e === "picot") st.push(`<b>Round 2.</b> Ch 1, *sc in the next 3 sc, ch 3, sl st into the 3rd ch from the hook (one picot)*; repeat around, about ${Math.round(S / 3)} picots. Put a picot right after the middle sc of each corner. Where the spacing doesn't come out even, use 2 or 4 sc between picots near the corners. Join with a sl st.`);
  if (e === "shell") {
    const k1 = Math.max(0, Math.round((3 * W - 4) / 6)), k2 = Math.max(0, Math.round((2 * H - 3) / 6));
    st.push(`<b>Round 2.</b> Sl st into the middle sc of the nearest corner. Ch 3 (counts as a dc) and 4 dc in the same sc: the first corner shell. Then *skip 2 sc, sc in the next sc, skip 2 sc, 5 dc in the next sc*; repeat around, with a 5-dc shell in the middle sc of every corner. That is about ${k1} shells between the corners along the top and bottom and ${k2} along each side. Where a side doesn't divide evenly, skip 1 or 3 sc instead of 2 a few times. Join with a sl st to the top of the first ch 3.`);
  }
  st.push(`<b>Finish.</b> Fasten off, weave in the ends, and block the piece to size.`);
  return st;
}
// Thread for the edge, in inches, using the same stitch lengths as the main estimate (sc taken as about 0.55 of a dc).
function edgeInches(DC, CH) {
  const e = D.edge; if (!e || e === "none") return 0;
  const S = 6 * D.w + 4 * D.h + 10, SC = 0.55 * DC;
  let inch = S * SC;
  if (e === "sc") inch += (S + 8) * SC;
  if (e === "crab") inch += S * 0.65 * DC;
  if (e === "picot") inch += S * SC + S / 3 * (3 * CH + 0.3 * DC);
  if (e === "shell") inch += S / 6 * (5 * DC + SC);
  return inch;
}
function renderEdge() {
  const sel = $("edgeSel");
  sel.innerHTML = Object.entries(EDGES).map(([k, v]) => `<option value="${k}">${T(v)}</option>`).join("");
  sel.value = D.edge || "none"; sel.disabled = viewOnly;
  const st = edgeSteps();
  $("edgeSteps").innerHTML = st.map(s => `<li>${T(s)}</li>`).join("");
  $("edgeSteps").hidden = !st.length;
}
$("edgeSel").addEventListener("change", () => {
  if (viewOnly) return;
  D.edge = $("edgeSel").value; markDirty(); renderEdge(); renderYarn(); renderHowto();
});

/* ---------- Buying thread ---------- */
const ball = Object.assign({ len: "", unit: "yd", g: "" }, LS.get("filet-ball", {}));
function buyText() {
  const len = parseFloat(ball.len); if (!(len > 0)) return "";
  const y = yarnModelYards(), hi = y * (1 + yarnSpread());
  const per = ball.unit === "m" ? len / 0.9144 : len, g = parseFloat(ball.g);
  const n = Math.max(1, Math.ceil(hi / per));
  return (g > 0 ? `About ${Math.max(1, Math.round(y / per * g))} g of thread. ` : "") +
    `Buy ${n} ball${n > 1 ? "s" : ""} of ${len} ${ball.unit}${g > 0 ? ` (${g} g)` : ""}; that covers the high end of the estimate.`;
}
function renderBuy() { $("buyOut").textContent = buyText() || "Enter the length on the label to see how many balls to buy."; }
$("ballLen").value = ball.len; $("ballUnit").value = ball.unit; $("ballG").value = ball.g;
["ballLen", "ballUnit", "ballG"].forEach(k => $(k).addEventListener("input", () => {
  ball.len = $("ballLen").value; ball.unit = $("ballUnit").value; ball.g = $("ballG").value;
  LS.set("filet-ball", ball); renderBuy();
}));

/* ---------- Crochet mode: one row at a time ---------- */
let cmOpen = false, cmDone = 0, wake = null;
function cmRuns(n) {
  const s = workingOrder(n), out = []; let a = 0;
  for (let j = 1; j <= s.length; j++) if (j === s.length || s[j] !== s[a]) { out.push({ f: s[a] === "X", k: j - a, a }); a = j; }
  return out;
}
function cmRender() {
  if (!cmOpen) return;
  const n = curRow, rr = cmRuns(n), first = workingOrder(n)[0];
  $("cmTitle").textContent = D.title;
  $("cmN").textContent = "Row " + n; $("cmOf").textContent = "of " + D.h;
  $("cmDir").textContent = RL(n) ? "← work right to left" : "work left to right →";
  $("cmTurn").textContent = n === 1 ? T(`Into the foundation chain of ${first === "X" ? 3 * D.w + 3 : 3 * D.w + 5}.`)
    : T(first === "X" ? "Starts filled: ch 3 to turn." : "Starts open: ch 5 to turn.");
  const ol = $("cmRuns"); ol.textContent = "";
  rr.forEach((r, k) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "cm-run " + (r.f ? "f" : "o") + (k < cmDone ? " done" : "") + (k === cmDone ? " next" : "");
    b.innerHTML = `<b>${r.k}</b> ${r.f ? "filled" : "open"}`;
    b.setAttribute("aria-pressed", k < cmDone ? "true" : "false");
    b.addEventListener("click", () => { cmDone = k < cmDone ? k : k + 1; cmRender(); });
    li.appendChild(b); ol.appendChild(li);
  });
  $("cmPrev").disabled = n <= 1;
  $("cmNext").textContent = n >= D.h ? "Last row done ✓" : "Row done ›";
  cmStrip(rr);
}
function cmStrip(rr) {
  const cv = $("cmStrip"), pb = getComputedStyle(cv.parentElement), W = D.w, n = curRow, rl = RL(n);
  cv.style.width = "0px"; // measure the box without the old canvas holding it open
  const box = Math.max(200, Math.floor(cv.parentElement.clientWidth - parseFloat(pb.paddingLeft) - parseFloat(pb.paddingRight)));
  const cx = (box - 4) / W, rh = Math.max(12, Math.min(22, cx)), gap = 5, hh = 3 * rh + 2 * gap + 4;
  const dpr = window.devicePixelRatio || 1;
  cv.width = box * dpr; cv.height = hh * dpr; cv.style.width = box + "px"; cv.style.height = hh + "px";
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, box, hh);
  [n + 1, n, n - 1].forEach((rn, k) => {
    if (rn < 1 || rn > D.h) return;
    const g = D.grid[D.h - rn], y = 2 + k * (rh + gap), cur = rn === n;
    for (let c = 0; c < W; c++) { x.fillStyle = g[c] === "X" ? (cur ? "#1E2423" : "#A3A8A4") : (cur ? "#FFFFFF" : "#ECE8DC"); x.fillRect(2 + c * cx, y, cx + 0.4, rh); }
    if (cx >= 6) { x.strokeStyle = cur ? "#D6CFBD" : "#E2DDCF"; x.lineWidth = 1;
      for (let c = 0; c <= W; c++) { x.beginPath(); x.moveTo(2 + c * cx + .5, y); x.lineTo(2 + c * cx + .5, y + rh); x.stroke(); } }
  });
  const y = 2 + rh + gap;
  rr.forEach((r, k) => {
    const c0 = rl ? W - (r.a + r.k) : r.a, x0 = 2 + c0 * cx, wpx = r.k * cx;
    if (k < cmDone) { x.fillStyle = "rgba(160,68,31,.5)"; x.fillRect(x0, y, wpx, rh); }
    if (k === cmDone) { x.strokeStyle = "#A0441F"; x.lineWidth = 3; x.strokeRect(x0 + 1.5, y - 2, Math.max(3, wpx - 3), rh + 4); }
  });
  x.strokeStyle = "rgba(160,68,31,.55)"; x.lineWidth = 1.5;
  for (let c = 10; c < W; c += 10) { x.beginPath(); x.moveTo(2 + c * cx, 0); x.lineTo(2 + c * cx, hh); x.stroke(); }
}
async function keepAwake() {
  if (!("wakeLock" in navigator)) { $("cmWake").textContent = "This browser may let the screen go dark; tap it now and then."; return; }
  try { wake = await navigator.wakeLock.request("screen"); $("cmWake").textContent = "The screen stays on while crochet mode is open."; }
  catch (e) { $("cmWake").textContent = "The screen may go dark on its own; tap it now and then."; }
}
function cmShow() {
  cmOpen = true; cmDone = 0; $("cmode").hidden = false; document.body.classList.add("cm-on");
  cmRender(); $("cmNext").focus(); keepAwake();
}
function cmClose() {
  if (!cmOpen) return;
  cmOpen = false; $("cmode").hidden = true; document.body.classList.remove("cm-on");
  if (wake) { wake.release().catch(() => {}); wake = null; }
}
function cmGo(d) {
  const n = Math.min(D.h, Math.max(1, curRow + d));
  if (n === curRow) {
    if (d > 0) toast(D.edge && D.edge !== "none" ? "All rows done. The finishing edge is in the instructions." : "All rows done. Time to block it!");
    return;
  }
  cmDone = 0; selectRow(n);
}
document.querySelectorAll(".cm-open").forEach(b => b.addEventListener("click", cmShow));
$("cmClose").addEventListener("click", cmClose);
$("cmPrev").addEventListener("click", () => cmGo(-1));
$("cmNext").addEventListener("click", () => cmGo(1));
document.addEventListener("visibilitychange", () => { if (cmOpen && document.visibilityState === "visible") keepAwake(); });
window.addEventListener("resize", () => { if (cmOpen) cmRender(); });

/* ---------- Select, copy, move, flip ---------- */
let sel = null, selDrag = null, pasting = false, ghost = null, clip = LS.get("filet-clip", null);
if (!Array.isArray(clip) || !clip.length || !clip.every(r => typeof r === "string" && /^[X.]+$/.test(r))) clip = null;
const normSel = (a, b) => ({ i0: Math.min(a[0], b[0]), x0: Math.min(a[1], b[1]), i1: Math.max(a[0], b[0]), x1: Math.max(a[1], b[1]) });
function selRows() { const out = []; for (let i = sel.i0; i <= sel.i1; i++) out.push(D.grid[i].slice(sel.x0, sel.x1 + 1).join("")); return out; }
function afterEdit() { markDirty(); drawChart(); refreshRows(); renderSteps(); renderYarn(); schedulePhoto(); cmRender(); }
function updSelUI() {
  const on = editing && tool === "select";
  $("selTools").hidden = !on; if (!on) return;
  $("selInfo").textContent = pasting ? `Pasting ${clip[0].length} × ${clip.length}. Tap where its middle should go.`
    : sel ? `${sel.x1 - sel.x0 + 1} × ${sel.i1 - sel.i0 + 1} squares selected.` : "Drag across the chart to select an area.";
  ["selCopy", "selCut", "selClear", "selFlipH", "selFlipV"].forEach(k => { $(k).disabled = !sel || pasting; });
  $("selPaste").disabled = !clip; $("selPaste").textContent = pasting ? "Stop pasting" : "Paste";
}
function selAct(k) {
  if (!sel || pasting) return;
  if (k === "copy" || k === "cut") { clip = selRows(); LS.set("filet-clip", clip); }
  if (k !== "copy") {
    pushUndo();
    const rows = selRows(), H = rows.length, W = rows[0].length;
    for (let i = sel.i0; i <= sel.i1; i++) for (let x = sel.x0; x <= sel.x1; x++) {
      const a = i - sel.i0, b = x - sel.x0;
      D.grid[i][x] = k === "flipH" ? rows[a][W - 1 - b] : k === "flipV" ? rows[H - 1 - a][b] : ".";
    }
    afterEdit();
  }
  if (k === "copy" || k === "cut") toast((k === "copy" ? "Copied" : "Cut") + ". Click Paste, then tap where it should go.");
  updSelUI(); drawChart();
}
function startPaste(on) { pasting = on && !!clip; ghost = null; updSelUI(); drawChart(); }
function pasteAt(i, x) {
  const H = clip.length, W = clip[0].length, i0 = i - Math.floor(H / 2), x0 = x - Math.floor(W / 2), all = $("pasteOpen").checked;
  pushUndo();
  clip.forEach((r, a) => r.split("").forEach((c, b) => {
    const ii = i0 + a, xx = x0 + b;
    if (ii >= 0 && ii < D.h && xx >= 0 && xx < D.w && (c === "X" || all)) D.grid[ii][xx] = c;
  }));
  sel = { i0: Math.max(0, i0), x0: Math.max(0, x0), i1: Math.min(D.h - 1, i0 + H - 1), x1: Math.min(D.w - 1, x0 + W - 1) };
  if (sel.i0 > sel.i1 || sel.x0 > sel.x1) sel = null;
  pasting = false; ghost = null;
  afterEdit(); updSelUI();
}
function drawSelOverlay() {
  if (!editing || tool !== "select") return;
  const c = geo.c, X0 = geo.x0, Y0 = geo.y0;
  cctx.save();
  if (pasting && ghost && clip) {
    const H = clip.length, W = clip[0].length, i0 = ghost[0] - Math.floor(H / 2), x0 = ghost[1] - Math.floor(W / 2);
    cctx.fillStyle = "rgba(160,68,31,.6)";
    clip.forEach((r, a) => r.split("").forEach((v, b) => { if (v === "X") cctx.fillRect(X0 + (x0 + b) * c, Y0 + (i0 + a) * c, c, c); }));
    cctx.strokeStyle = "#A0441F"; cctx.lineWidth = 2; cctx.setLineDash([5, 3]);
    cctx.strokeRect(X0 + x0 * c, Y0 + i0 * c, W * c, H * c);
  } else if (sel) {
    cctx.fillStyle = "rgba(160,68,31,.12)";
    cctx.fillRect(X0 + sel.x0 * c, Y0 + sel.i0 * c, (sel.x1 - sel.x0 + 1) * c, (sel.i1 - sel.i0 + 1) * c);
    cctx.strokeStyle = "#A0441F"; cctx.lineWidth = 2; cctx.setLineDash([6, 4]);
    cctx.strokeRect(X0 + sel.x0 * c + 1, Y0 + sel.i0 * c + 1, (sel.x1 - sel.x0 + 1) * c - 2, (sel.i1 - sel.i0 + 1) * c - 2);
  }
  cctx.restore();
}
$("selCopy").addEventListener("click", () => selAct("copy"));
$("selCut").addEventListener("click", () => selAct("cut"));
$("selClear").addEventListener("click", () => selAct("clear"));
$("selFlipH").addEventListener("click", () => selAct("flipH"));
$("selFlipV").addEventListener("click", () => selAct("flipV"));
$("selPaste").addEventListener("click", () => startPaste(!pasting));
$("selAll").addEventListener("click", () => { pasting = false; sel = { i0: 0, x0: 0, i1: D.h - 1, x1: D.w - 1 }; updSelUI(); drawChart(); });
document.addEventListener("keydown", e => {
  if (cmOpen) {
    if (e.key === "Escape") cmClose();
    else if (e.key === "ArrowRight" || e.key === " " && e.target === document.body) { e.preventDefault(); cmGo(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); cmGo(-1); }
    return;
  }
  if (!editing || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === "z") { e.preventDefault(); $("undoBtn").click(); return; }
  if (tool !== "select") return;
  if (mod && k === "c") { e.preventDefault(); selAct("copy"); }
  else if (mod && k === "x") { e.preventDefault(); selAct("cut"); }
  else if (mod && k === "v") { e.preventDefault(); startPaste(true); }
  else if (mod && k === "a") { e.preventDefault(); $("selAll").click(); }
  else if (k === "delete" || k === "backspace") { e.preventDefault(); selAct("clear"); }
  else if (k === "escape") { if (pasting) startPaste(false); else { sel = null; updSelUI(); drawChart(); } }
});

/* ---------- Earlier versions ---------- */
let verData = [];
const fmtTime = t => new Date(t * 1000).toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
function drawMini(cv, rows) {
  const h = rows.length, w = rows[0].length, c = Math.max(2, Math.min(8, Math.floor(560 / w)));
  cv.width = w * c; cv.height = h * c;
  const x = cv.getContext("2d"); x.fillStyle = "#FBF9F3"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#1E2423";
  rows.forEach((r, i) => { for (let k = 0; k < w; k++) if (r[k] === "X") x.fillRect(k * c, i * c, c, c); });
}
$("verBtn").addEventListener("click", async () => {
  const p = $("verPanel");
  if (!p.hidden) { p.hidden = true; return; }
  if (!id) return;
  $("verList").innerHTML = `<li class="fine">Loading…</li>`; $("verPrev").hidden = true; p.hidden = false;
  try { verData = (await api("versions", { id })).versions || []; renderVersions(); }
  catch (e) { $("verList").innerHTML = ""; const li = document.createElement("li"); li.className = "fine"; li.textContent = "Couldn't load versions: " + e.message; $("verList").appendChild(li); }
});
function renderVersions() {
  const ul = $("verList"); ul.textContent = "";
  if (!verData.length) { ul.innerHTML = `<li class="fine">No earlier versions yet. Each time you save changes, the version before is kept here.</li>`; return; }
  verData.forEach(v => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = `${fmtTime(v.t)} · ${v.title || "Untitled"} · ${v.w} × ${v.h}`;
    b.addEventListener("click", () => {
      ul.querySelectorAll("button").forEach(x => x.setAttribute("aria-current", x === b ? "true" : "false"));
      if (Array.isArray(v.rows) && v.rows.length) drawMini($("verCanvas"), v.rows);
      $("verInfo").textContent = `Saved ${fmtTime(v.t)}. Using it puts this version on the page. Nothing changes on the server until you click Save, and Undo brings back the chart you have now.`;
      $("verUse").dataset.n = v.n; $("verPrev").hidden = false;
    });
    li.appendChild(b); ul.appendChild(li);
  });
}
$("verUse").addEventListener("click", async () => {
  const n = +$("verUse").dataset.n; if (!id || !n) return;
  try {
    const j = await api("version", { id, n }), dd = validDesign(j.design);
    if (!dd) throw new Error("that version is damaged");
    const prev = { w: D.w, h: D.h, rows: D.grid.map(r => r.join("")) };
    load(dd, id, { vid, dirty: true, status: "Earlier version on the page. Save to keep it." });
    undoStack = [prev]; $("undoBtn").disabled = false;
    toast("Earlier version loaded. Save to keep it, or Undo to go back.");
  } catch (e) { toast("Couldn't load that version: " + e.message); }
});

/* ---------- Pop-up tips ---------- */
(function tips() {
  const box = document.createElement("div"); box.className = "tipbox"; box.hidden = true; box.setAttribute("role", "status");
  document.body.appendChild(box);
  let cur = null;
  const close = () => { box.hidden = true; if (cur) cur.setAttribute("aria-expanded", "false"); cur = null; };
  document.querySelectorAll(".tip").forEach(t => { t.type = "button"; t.textContent = "?"; t.setAttribute("aria-label", "Tip"); t.setAttribute("aria-expanded", "false"); });
  document.addEventListener("click", e => {
    const t = e.target.closest(".tip");
    if (!t) { if (!box.contains(e.target)) close(); return; }
    e.preventDefault(); e.stopPropagation();
    if (cur === t) { close(); return; }
    close(); cur = t; t.setAttribute("aria-expanded", "true");
    box.textContent = t.dataset.tip; box.hidden = false;
    const r = t.getBoundingClientRect(), bw = Math.min(330, innerWidth - 24);
    box.style.width = bw + "px";
    const left = Math.max(12, Math.min(r.left + r.width / 2 - bw / 2, innerWidth - bw - 12));
    box.style.left = (left + scrollX) + "px"; box.style.top = (r.bottom + scrollY + 8) + "px";
  }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  window.addEventListener("resize", close);
})();

(function init() {
  if (!route(location.hash.slice(1))) startDefault();
  api("model").then(setComm).catch(() => {});
})();
