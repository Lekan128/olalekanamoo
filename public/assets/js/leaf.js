/* ==========================================================================
   Signature layer: the falling leaf (Clearleaf v0.2, adapted for this site).
   A small leaf occasionally drifts across calm pages with fluttering physics.
   - Small, soft, never intercepts clicks; one at a time, long gaps.
   - Quiet while the contact form is on screen (set data-leaf-quiet on <body>).
   - Off under prefers-reduced-motion, pauses when the tab is hidden,
     and can be switched off from the footer (remembered).
   - Swappable: delete this file and nothing else changes.
   ========================================================================== */
(function () {
  "use strict";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable: fine */ } }
  };
  const reducedQ = matchMedia("(prefers-reduced-motion: reduce)");
  const rand = (a, b) => a + Math.random() * (b - a);

  /* Season by the visitor's hemisphere. Tropical zones (Lagos included) stay evergreen. */
  function season() {
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* ignore */ }
    if (/^(Africa\/(Lagos|Accra|Abidjan|Dakar|Douala|Kinshasa|Luanda|Nairobi|Kampala|Dar_es_Salaam|Addis_Ababa|Kigali|Lome|Porto-Novo|Niamey|Bamako|Ouagadougou|Freetown|Monrovia|Conakry|Libreville|Malabo|Brazzaville|Ndjamena)|Asia\/(Singapore|Jakarta|Kuala_Lumpur|Manila|Bangkok|Ho_Chi_Minh|Colombo|Kolkata|Dhaka)|America\/(Bogota|Caracas|Lima|Guayaquil|Panama|Manaus|Belem|Fortaleza|Recife))/.test(tz)) return "evergreen";
    const south = /^(Australia\/|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo|Asuncion)|Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Maseru|Mbabane|Lusaka|Blantyre))/.test(tz);
    let m = new Date().getMonth();
    if (south) m = (m + 6) % 12;
    return m <= 1 || m === 11 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
  }
  const COLORS = {
    evergreen: ["#55A085", "#37856A", "#80BBA4"],
    spring: ["#A7D5C2", "#80BBA4"],
    summer: ["#55A085", "#37856A"],
    autumn: ["#DC9E53", "#C47D06", "#55A085"],
    winter: ["#C6E9DA", "#A7D5C2"]
  };

  /* Same geometry as the brand mark, so the leaf and the logo are one family. */
  const LEAF_PATH = "M12 2C6 6 4 11 5 16c.6 3 2.7 5 5.4 5.8L12 23l1.6-1.2C16.3 21 18.4 19 19 16c1-5-1-10-7-14z";
  let layer = null, ambientTimer = null;
  const active = new Set();
  const pointer = { x: -999, y: -999 };

  function ensureLayer() {
    if (layer) return layer;
    layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    // above the sticky header (50) so a leaf is visible from the very top, below Tree mode's sheet (55+) and menus
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:51;overflow:hidden;contain:strict";
    document.body.appendChild(layer);
    addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    addEventListener("pointerdown", e => active.forEach(l => l.tryCatch(e.clientX, e.clientY)), { passive: true, capture: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) active.forEach(l => l.stop()); });
    return layer;
  }
  const isOff = () => store.get("cl-leaf-off") === true || reducedQ.matches;

  /** Drop one leaf. opts: { x, y } start in viewport px; { force } lets a milestone add a second or third;
      { summoned } means the visitor asked for it ("Call a leaf"), so it comes even if ambient leaves are off. */
  function drop(opts = {}) {
    const off = opts.summoned ? reducedQ.matches : isOff();
    if (off || document.hidden || (active.size && !opts.force)) return null;
    ensureLayer();
    const palette = COLORS[season()] || COLORS.evergreen;
    const size = rand(16, 22), color = palette[Math.floor(Math.random() * palette.length)];
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("viewBox", "0 0 24 24"); el.setAttribute("width", size); el.setAttribute("height", size);
    el.style.cssText = "position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;transition:opacity .6s ease";
    el.innerHTML = `<path d="${LEAF_PATH}" fill="${color}"/><path d="M12 5v15M12 10l-3-2.5M12 13.5l3.2-2.6M12 17l-2.6-2" stroke="rgba(255,255,255,.55)" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    layer.appendChild(el);

    const W = innerWidth, H = innerHeight;
    let x = opts.x ?? rand(W * 0.08, W * 0.92), y = opts.y ?? -30;
    let push = 0, t = 0, last = performance.now(), caught = false, running = true;
    const fall = rand(28, 42), sway = rand(28, 55), freq = rand(0.6, 1.0), phase = rand(0, 6.28), spin = rand(-1, 1);
    requestAnimationFrame(() => (el.style.opacity = String(rand(0.6, 0.8))));

    function frame(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      // blown aside by a nearby cursor or finger: curiosity, never required
      const dx = x - pointer.x, dy = y - pointer.y, dist = Math.hypot(dx, dy);
      if (dist < 70 && !caught) push += (dx / (dist || 1)) * 140 * dt;
      push *= 0.96;
      x += (Math.cos(t * freq * 2 + phase) * sway * 0.5 + push) * dt;
      y += (caught ? 0 : fall * (0.8 + 0.3 * Math.sin(t * freq * 2 + phase) ** 2)) * dt;
      const rot = Math.sin(t * freq + phase) * 38 + t * spin * 20;
      const flip = 0.75 + 0.25 * Math.cos(t * freq * 1.3 + phase);
      el.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scaleX(${flip.toFixed(3)})`;
      if (y > H + 40 || t > 22) return stop();
      requestAnimationFrame(frame);
    }
    function stop() {
      if (!running) return; running = false; el.style.opacity = "0";
      setTimeout(() => el.remove(), 650); active.delete(api);
    }
    function tryCatch(px, py) {
      if (caught || Math.hypot(px - x - size / 2, py - y - size / 2) > 28) return;
      caught = true; navigator.vibrate?.(8);
      el.style.transition = "opacity .9s ease"; setTimeout(stop, 700);
    }
    const api = { stop, tryCatch };
    active.add(api); requestAnimationFrame(frame);
    return api;
  }

  /** A notable moment from an element. Fires once per key (per visitor) unless repeat is true. */
  function moment(fromEl, key, { count = 1, repeat = false } = {}) {
    if (key) { const k = "cl-moment-" + key; if (!repeat && store.get(k)) return; store.set(k, true); }
    const r = fromEl?.getBoundingClientRect?.();
    for (let i = 0; i < count; i++) {
      setTimeout(() => drop({ force: true, x: r ? r.left + rand(0.2, 0.8) * r.width : undefined, y: r ? Math.max(-20, r.top - 10) : undefined }), i * 450);
    }
  }

  /** Ambient leaves on calm pages: first after 8–20 s, then one every 60–150 s. */
  function ambient() {
    clearTimeout(ambientTimer);
    const next = ms => { ambientTimer = setTimeout(() => { if (!document.body.dataset.leafQuiet) drop(); next(rand(60000, 150000)); }, ms); };
    next(rand(8000, 20000));
  }

  function setOff(off) {
    store.set("cl-leaf-off", off);
    if (off) { active.forEach(l => l.stop()); clearTimeout(ambientTimer); }
    else if (document.body.dataset.clLeaf === "ambient") { ambient(); drop(); }
    sync();
  }
  // footer switch: says what it does now, in words (not colour alone)
  function sync() {
    document.querySelectorAll("[data-leaf-toggle]").forEach(b => {
      const off = store.get("cl-leaf-off") === true;
      b.hidden = reducedQ.matches;
      b.setAttribute("aria-pressed", String(!off));
      b.querySelector("[data-leaf-state]").textContent = off ? "off" : "on";
    });
    document.querySelectorAll("[data-leaf-call]").forEach(b => (b.hidden = reducedQ.matches));
  }

  window.Clearleaf = { leaf: { drop, moment, ambient, disable: () => setOff(true), enable: () => setOff(false), get season() { return season(); } } };
  const init = () => {
    sync();
    document.querySelectorAll("[data-leaf-toggle]").forEach(b => b.addEventListener("click", () => setOff(store.get("cl-leaf-off") !== true)));
    // "Call a leaf": one leaf from a random spot along the top of the screen
    document.querySelectorAll("[data-leaf-call]").forEach(b => b.addEventListener("click", () => drop({ force: true, summoned: true })));
    if (document.body.dataset.clLeaf === "ambient") ambient();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
