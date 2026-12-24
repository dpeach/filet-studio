<?php require __DIR__ . '/lib.php'; page_head('Filet Studio: owner', <<<'HEAD'
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<style>
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
  .stat{background:#fff;border:1px solid var(--line);padding:12px 14px}
  .stat b{display:block;font:600 26px var(--mono)}
  .stat span{font-size:13.5px;color:var(--muted)}
  .meter{height:14px;background:#fff;border:1px solid var(--ink);margin:8px 0 4px}
  .meter i{display:block;height:100%;background:var(--rust)}
  .weeks{display:flex;align-items:flex-end;gap:6px;height:130px;border-bottom:1px solid var(--ink);padding-top:16px}
  .weeks div{flex:1;background:var(--ink);position:relative;min-height:1px}
  .weeks div span{position:absolute;top:-17px;left:0;right:0;text-align:center;font:11px var(--mono);color:var(--muted)}
  .wkl{display:flex;justify-content:space-between;font:11px var(--mono);color:var(--muted);margin-top:4px}
  table{border-collapse:collapse;font:13px var(--mono)}
  td,th{border-bottom:1px solid var(--line);padding:5px 12px 5px 0;text-align:left}
  #keyForm .row{display:flex;gap:8px}
  #keyForm input{flex:1;min-width:0}
</style>
HEAD
); ?>
<?php page_header('owner'); ?>
<main class="wrap">
  <section class="intro">
    <h1>Filet Studio: owner page</h1>
    <p>Counts and storage only. Design contents, links and visitors' addresses are never shown here.</p>
  </section>
  <form class="card" id="keyForm" hidden>
    <label class="lbl" for="keyIn">Owner key</label>
    <div class="row"><input id="keyIn" type="password" autocomplete="off"><button class="btn primary" type="submit">Show</button></div>
    <p class="fine">Bookmark this page with the key after the # to skip this step.</p>
  </form>
  <p class="status" id="msg"></p>
  <div id="out" hidden>
    <section class="card">
      <h2>Designs</h2>
      <div class="stats" id="cards"></div>
    </section>
    <section class="card">
      <h2>Storage</h2>
      <div class="meter"><i id="meter"></i></div>
      <p class="fine" id="storeTxt"></p>
    </section>
    <section class="card">
      <h2>New designs per week (last 12 weeks)</h2>
      <div class="weeks" id="weeks"></div>
      <div class="wkl"><span>12 weeks ago</span><span>this week</span></div>
    </section>
    <section class="card">
      <h2>Finished pieces shared</h2>
      <div class="stats" id="pieces"></div>
      <p class="fine" id="piecesTxt"></p>
    </section>
    <section class="card">
      <h2>Last 24 hours</h2>
      <div class="stats" id="day"></div>
    </section>
    <section class="card">
      <h2>Daily backups on the server</h2>
      <table><thead><tr><th>File</th><th>Size</th><th>Made</th></tr></thead><tbody id="bk"></tbody></table>
      <p class="fine" id="bkTxt"></p>
    </section>
  </div>
</main>
<script>
"use strict";
const $ = id => document.getElementById(id);
const kb = n => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(2) + " MB";
const when = t => t ? new Date(t * 1000).toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "never";
function cards(el, list) {
  el.textContent = "";
  list.forEach(([v, l]) => { const d = document.createElement("div"); d.className = "stat"; const b = document.createElement("b"); b.textContent = v; const s = document.createElement("span"); s.textContent = l; d.append(b, s); el.appendChild(d); });
}
async function show(key) {
  $("msg").textContent = "Loading…";
  try {
    const r = await fetch("api.php?a=owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "server said " + r.status);
    $("keyForm").hidden = true; $("out").hidden = false;
    $("msg").textContent = "As of " + when(j.now);
    cards($("cards"), [[j.designs, "saved designs"], [j.new7, "new in the last 7 days"], [j.new30, "new in the last 30 days"],
      [j.upd30, "changed in the last 30 days"], [when(j.first).split(",").slice(0, 2).join(","), "first design saved"], [when(j.last), "last save"]]);
    const used = j.designBytes + j.versionBytes, pct = Math.min(100, used / j.cap * 100);
    $("meter").style.width = Math.max(0.5, pct) + "%";
    $("storeTxt").textContent = `${kb(used)} of the ${kb(j.cap)} limit (${pct.toFixed(2)}%): designs ${kb(j.designBytes)}, ` +
      `${j.versions} earlier versions ${kb(j.versionBytes)}. Database file ${kb(j.fileBytes)}. Largest design ${kb(j.biggest)}. ` +
      `New saves stop when the limit is reached; existing links keep working.`;
    const w = $("weeks"); w.textContent = ""; const vals = []; for (let k = 11; k >= 0; k--) vals.push(j.weeks[k] || 0);
    const mx = Math.max(1, ...vals);
    vals.forEach(v => { const d = document.createElement("div"); d.style.height = (v / mx * 100) + "%"; const s = document.createElement("span"); s.textContent = v; d.appendChild(s); w.appendChild(d); });
    cards($("day"), [[j.saves24, "saves and deletes"], [j.savers24, "different visitors saving"], [j.progress24, "row-place updates"],
      [`${j.limits.perHour}/h · ${j.limits.perDay}/day`, "save limit per visitor"]]);
    const P = j.pieces || { n: 0, nf: 0, lw: 0, lh: 0, lf: 0 }, pct2 = v => (v >= 0 ? "+" : "") + ((v - 1) * 100).toFixed(1) + "%";
    cards($("pieces"), [[P.n, "pieces shared by visitors"], [P.withThread ?? P.nf, "with thread used"],
      [pct2(Math.exp(P.lw / Math.max(1, P.n))), "squares per inch vs standard (their average)"], [pct2(Math.exp(P.lf / Math.max(1, P.nf))), "thread vs standard (their average)"]]);
    $("piecesTxt").textContent = "Visitors' pieces only. Your own runner is built into the page, and the standard math counts as 3 pieces in the blend.";
    const tb = $("bk"); tb.textContent = "";
    j.backups.slice().reverse().forEach(b => { const tr = document.createElement("tr"); [b.name, kb(b.bytes), when(b.t)].forEach(t => { const td = document.createElement("td"); td.textContent = t; tr.appendChild(td); }); tb.appendChild(tr); });
    $("bkTxt").textContent = `A backup is made on the first save of each day; the last ${j.limits.keepBackups} are kept. Your computer copies them at 7:30 am and pm when it is on.`;
  } catch (e) {
    $("msg").textContent = "Couldn't load: " + e.message; $("keyForm").hidden = false; $("out").hidden = true;
  }
}
$("keyForm").addEventListener("submit", e => { e.preventDefault(); const k = $("keyIn").value.trim(); if (k) { history.replaceState(null, "", "#" + k); show(k); } });
const k0 = location.hash.slice(1);
if (k0) show(k0); else $("keyForm").hidden = false;
</script>
</body>
</html>
