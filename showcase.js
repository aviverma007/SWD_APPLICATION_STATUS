/* Showcase: full-screen animated slides for presenting the application portfolio.
   Uses DB, LIVE and helpers from apps.html. Keys: ← → navigate · Space play/pause · F fullscreen · Esc close */
(() => {
  const SLIDE_MS = 9000;
  let slides = [], idx = 0, playing = true, timer = null, started = 0, raf = null;

  const el = document.createElement("div");
  el.className = "sc";
  el.innerHTML = `
    <div class="sc-bg"><span></span><span></span><span></span></div>
    <div class="sc-top">
      <div class="sc-brand"><div class="logo">SW</div><div><b id="scTitle"></b><small id="scSub"></small></div></div>
      <label class="sc-dd"><span>Showing</span><select id="scFilter"></select></label>
      <label class="sc-dd"><span>Speed</span><select id="scSpeed">
        <option value="6000">Fast</option><option value="9000" selected>Normal</option><option value="14000">Slow</option></select></label>
      <button class="sc-btn" id="scFull" title="Full screen (F)">⛶</button>
      <button class="sc-btn" id="scClose" title="Close (Esc)">✕</button>
    </div>
    <div class="sc-stage" id="scStage"></div>
    <div class="sc-bottom">
      <button class="sc-btn" id="scPrev" title="Previous (←)">◀</button>
      <button class="sc-btn play" id="scPlay" title="Play / pause (Space)">❚❚</button>
      <button class="sc-btn" id="scNext" title="Next (→)">▶</button>
      <div class="sc-dots" id="scDots"></div>
      <div class="sc-count" id="scCount"></div>
    </div>
    <div class="sc-progress"><i id="scBar"></i></div>`;
  document.body.appendChild(el);
  const q = id => document.getElementById(id);

  /* ---------- slide content ---------- */
  const colOf = a => DB.columns.find(c => c.id === a.column) || {};
  function kpiTile(m, i) {
    const num = typeof m.value === "number";
    const shown = m.format === "inr" ? fmtInr(m.value) : num ? fmtNum(m.value) : esc(fmtWhen(m.value ?? "—"));
    return `<div class="sc-kpi${m.kind === "users" ? " users" : ""}" style="--d:${i * 70}ms">
      <b ${num ? `data-count="${m.value}" data-fmt="${m.format || ""}"` : ""}>${num ? "0" : shown}</b>
      <span>${esc(m.label)}</span>${m.note ? `<i>${esc(/^(as on|file)/.test(String(m.note)) ? m.note : fmtWhen(m.note))}</i>` : ""}</div>`;
  }
  function bars(m, i) {
    const rows = m.rows.filter(r => typeof r[1] === "number").slice(0, 6);
    if (!rows.length) return "";
    const max = Math.max(...rows.map(r => r[1]), 1);
    return `<div class="sc-bars" style="--d:${300 + i * 120}ms"><h4>${esc(m.label)}</h4>
      ${rows.map((r, j) => `<div class="sc-bar"><span>${esc(String(r[0]).replace(/_/g, " "))}</span>
        <div><i style="--w:${Math.max(3, r[1] * 100 / max)}%;--d:${400 + i * 120 + j * 60}ms"></i></div><b>${fmtNum(r[1])}</b></div>`).join("")}</div>`;
  }

  function introSlide(apps) {
    const users = liveUsers();
    const cols = DB.columns.filter(c => c.kind === "apps");
    return `<div class="sc-slide intro">
      <div class="sc-eyebrow">${esc(DB.subtitle || "Smart World Developers · IT")}</div>
      <h1>${esc(DB.title || "Application Status")}</h1>
      <p class="sc-lead">${apps.length} applications · ${DB.apis.length} integrations · live from every system</p>
      <div class="sc-hero">
        ${cols.map((c, i) => `<div class="sc-hero-card" style="--c:${colHex(c)};--d:${200 + i * 110}ms">
          <b data-count="${DB.apps.filter(a => a.column === c.id).length}">0</b><span>${esc(c.title)}</span></div>`).join("")}
        ${users.apps ? `<div class="sc-hero-card" style="--c:#14b8a6;--d:${200 + cols.length * 110}ms"><b data-count="${users.total}">0</b><span>Users across apps</span></div>` : ""}
        <div class="sc-hero-card" style="--c:#94a3b8;--d:${300 + cols.length * 110}ms"><b data-count="${DB.apis.length}">0</b><span>API links</span></div>
      </div></div>`;
  }

  function appSlide(a) {
    const c = colOf(a), L = liveFor(a);
    const metrics = L && !L.error ? L.metrics.filter(m => !m.error) : [];
    const kpis = metrics.filter(m => !m.rows && m.value !== undefined).slice(0, 12);
    const lists = metrics.filter(m => m.rows && m.rows.length).slice(0, 2);
    const dense = kpis.length > 8;
    return `<div class="sc-slide app" style="--c:${colHex(c)}">
      <div class="sc-left">
        <div class="sc-icon">${esc(a.icon || "🧩")}</div>
        <div class="sc-pill">${esc(c.title || "")}</div>
        <h2>${esc(a.name)}</h2>
        <div class="sc-cat">${esc(a.category || "")}${a.url ? ` · ${esc(host(a.url))}` : ""}</div>
        ${a.points.length ? `<ul class="sc-points">${a.points.map((p, i) => `<li style="--d:${250 + i * 120}ms">${esc(p)}</li>`).join("")}</ul>` : ""}
        ${a.url ? `<a class="sc-open" href="${esc(a.url)}" target="_blank" rel="noopener">Open application ↗</a>` : ""}
      </div>
      <div class="sc-right">
        ${kpis.length ? `<div class="sc-live-tag"><span class="ldot"></span>Live from the application${L.at ? " · " + esc(fmtWhen(L.at)) : ""}</div>
          <div class="sc-kpis${dense ? " dense" : ""}">${kpis.map(kpiTile).join("")}</div>` :
          `<div class="sc-nolive">${L && L.error ? "Live data unavailable right now" : "Status managed on this board"}</div>`}
        ${lists.map(bars).join("")}
      </div></div>`;
  }

  function apiSlide() {
    const groups = {};
    DB.apis.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
    return `<div class="sc-slide apis">
      <div class="sc-eyebrow">Integrations</div><h2>${DB.apis.length} API links across ${Object.keys(groups).length} systems</h2>
      <div class="sc-api-grid">${Object.entries(groups).map(([g, xs], i) => `<div class="sc-api" style="--d:${150 + i * 90}ms">
        <b data-count="${xs.length}">0</b><span>${esc(g)}</span><i>${xs.filter(x => !x.url).length ? xs.filter(x => !x.url).length + " pending" : "all connected"}</i></div>`).join("")}</div></div>`;
  }

  function build() {
    const f = q("scFilter").value;
    const order = DB.columns.filter(c => c.kind === "apps").map(c => c.id);
    const apps = DB.apps.filter(a => !f || f === "apis" || a.column === f)
      .sort((x, y) => order.indexOf(x.column) - order.indexOf(y.column));
    slides = [];
    if (f !== "apis") {
      slides.push(introSlide(apps));
      apps.forEach(a => slides.push(appSlide(a)));
    }
    if (!f || f === "apis") slides.push(apiSlide());
    q("scDots").innerHTML = slides.map((_, i) => `<button data-i="${i}" title="Slide ${i + 1}"></button>`).join("");
  }

  /* ---------- animation ---------- */
  function countUp(root) {
    root.querySelectorAll("[data-count]").forEach(n => {
      const end = Number(n.dataset.count) || 0, fmt = n.dataset.fmt, t0 = performance.now(), dur = 1200;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3));
        n.textContent = fmt === "inr" ? fmtInr(v) : fmtNum(p < 1 && Number.isInteger(end) ? Math.round(v) : v);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function show(i, dir = 1) {
    idx = (i + slides.length) % slides.length;
    const stage = q("scStage");
    stage.querySelectorAll(".sc-slide").forEach(o => {
      if (o.classList.contains("leaving")) { o.remove(); return; }  // fast clicking: drop slides already on their way out
      o.classList.add("leaving", dir > 0 ? "out-left" : "out-right");
      setTimeout(() => o.remove(), 650);
    });
    stage.insertAdjacentHTML("beforeend", slides[idx]);
    const s = stage.lastElementChild;
    s.classList.add(dir > 0 ? "in-right" : "in-left");
    requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.remove("in-right", "in-left"); s.classList.add("on"); countUp(s); }));
    q("scDots").querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === idx));
    q("scCount").textContent = `${idx + 1} / ${slides.length}`;
    restartTimer();
  }
  function restartTimer() {
    clearTimeout(timer); cancelAnimationFrame(raf);
    started = performance.now();
    const dur = Number(q("scSpeed").value) || SLIDE_MS;
    const tick = t => { q("scBar").style.width = playing ? Math.min(100, (t - started) * 100 / dur) + "%" : q("scBar").style.width; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    if (playing) timer = setTimeout(() => show(idx + 1, 1), dur);
  }
  function setPlaying(p) { playing = p; q("scPlay").textContent = p ? "❚❚" : "▶"; restartTimer(); }

  /* ---------- open / close ---------- */
  function open() {
    if (!DB) return;
    const keep = q("scFilter").value;
    q("scFilter").innerHTML = `<option value="">All applications</option>` +
      DB.columns.map(c => `<option value="${c.kind === "apis" ? "apis" : c.id}">${esc(c.title)}</option>`).join("");
    q("scFilter").value = keep;
    q("scTitle").textContent = DB.title || "Application Status";
    q("scSub").textContent = DB.subtitle || "";
    build(); q("scStage").innerHTML = "";
    el.classList.add("show"); document.body.style.overflow = "hidden";
    setPlaying(true); show(0, 1);
  }
  function close() {
    el.classList.remove("show"); document.body.style.overflow = "";
    clearTimeout(timer); cancelAnimationFrame(raf);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  document.getElementById("showcaseBtn").onclick = open;
  q("scClose").onclick = close;
  q("scNext").onclick = () => show(idx + 1, 1);
  q("scPrev").onclick = () => show(idx - 1, -1);
  q("scPlay").onclick = () => setPlaying(!playing);
  q("scDots").onclick = e => { const b = e.target.closest("button"); if (b) show(+b.dataset.i, +b.dataset.i >= idx ? 1 : -1); };
  q("scFilter").onchange = () => { build(); q("scStage").innerHTML = ""; show(0, 1); };
  q("scSpeed").onchange = restartTimer;
  q("scFull").onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen().catch(() => {});
  document.addEventListener("keydown", e => {
    if (!el.classList.contains("show") || /SELECT|INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") show(idx + 1, 1);
    else if (e.key === "ArrowLeft") show(idx - 1, -1);
    else if (e.key === " ") { e.preventDefault(); setPlaying(!playing); }
    else if (e.key.toLowerCase() === "f") q("scFull").click();
    else if (e.key === "Escape" && !document.fullscreenElement) close();
  });
  let tx = null; // swipe on touch screens
  el.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); tx = null; });
  if (new URLSearchParams(location.search).has("showcase")) { // ?showcase opens straight into slides (TV)
    const wait = setInterval(() => { if (DB) { clearInterval(wait); open(); } }, 300);
  }
})();
