/* Simulations animées de la présentation */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const fr = (v, d = 2) => v.toFixed(d).replace(".", ",");

  /* ---------- 1. Forward Checking : coloration d'un triangle ---------- */
  (function () {
    const narr = [
      "Trois régions voisines A, B, C. Domaines initiaux : {Rouge, Vert} partout.",
      "Le solveur assigne <b>A = Rouge</b>.",
      "<b>Forward Checking</b> : Rouge est retiré des domaines de B et C. Il reste {Vert} pour chacune.",
      "Le solveur assigne <b>B = Vert</b>.",
      "<b>Forward Checking</b> : Vert est retiré de C (voisine de B). Son domaine est <b style='color:var(--red)'>vide</b> !",
      "<b>Retour en arrière immédiat</b> : cette branche échoue, sans rien explorer de plus.",
    ];
    const slide = $("#s-cp-sim");
    const set = (id, cls, on) => $(id).classList.toggle(cls, on);
    function render(s) {
      const nA = $("#nA"), nB = $("#nB"), nC = $("#nC");
      nA.className = "gnode" + (s >= 1 ? " R" : "");
      nB.className = "gnode" + (s >= 3 ? " V" : "");
      nC.className = "gnode" + (s >= 4 ? " fail" : "");
      const dA = $("#dA"), dB = $("#dB"), dC = $("#dC");
      dA.querySelector(".v").classList.toggle("gone", s >= 1);
      dB.querySelector(".r").classList.toggle("gone", s >= 2);
      dC.querySelector(".r").classList.toggle("gone", s >= 2);
      dC.querySelector(".v").classList.toggle("gone", s >= 4);
      dC.classList.toggle("is-empty", s >= 4);
      $("#cp-narr").innerHTML = narr[s];
      slide.querySelector(".step-label").textContent = `étape ${s} / 5`;
    }
    slide.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const a = b.dataset.act;
        if (a === "next") Deck.next(); else if (a === "prev") Deck.prev(); else Deck.setStep(0);
      })
    );
    Deck.register("s-cp-sim", { steps: 5, go: render });
  })();

  /* ---------- 2. Neurone LIF en direct ---------- */
  (function () {
    const svg = $("#lif-plot");
    const NS = "http://www.w3.org/2000/svg";
    svg.innerHTML = `<line class="ax" x1="40" y1="270" x2="690" y2="270"/><line class="ax" x1="40" y1="20" x2="40" y2="270"/>
      <line class="th" x1="40" y1="${270 - 1 * 160}" x2="690" y2="${270 - 1 * 160}"/>
      <text x="600" y="${270 - 160 - 8}">seuil v_th</text><text x="48" y="36">v(t)</text><text x="640" y="292">temps</text>
      <polyline class="tr" id="lif-tr" points=""/><g id="lif-sp"></g>`;
    const tr = $("#lif-tr"), sp = $("#lif-sp");
    const slider = $("#lif-i"), out = $("#lif-i-v");
    slider.addEventListener("input", () => (out.textContent = fr(+slider.value)));
    const N = 325;
    let hist = [], v = 0, raf = null, tick = 0;
    function frame() {
      for (let k = 0; k < 2; k++) {
        const I = +slider.value + (Math.random() - 0.5) * 0.25;
        v += (-v + I) / 22;
        let rec = v;
        if (v >= 1) { rec = 1.45; v = 0; }
        hist.push(rec);
        if (hist.length > N) hist.shift();
      }
      const pts = [], spikes = [];
      hist.forEach((h, i) => {
        const x = 40 + i * 2, y = 270 - h * 160;
        pts.push(`${x},${y}`);
        if (h > 1.4) spikes.push(x);
      });
      tr.setAttribute("points", pts.join(" "));
      sp.innerHTML = spikes.map((x) => `<circle cx="${x}" cy="${270 - 1.45 * 160}" r="5" fill="#dc2626"/>`).join("");
      raf = requestAnimationFrame(frame);
    }
    Deck.register("s-nn-snn", {
      enter() { hist = []; v = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      leave() { cancelAnimationFrame(raf); },
    });
  })();

  /* ---------- 3. Modèles LIF / Izhikevich ---------- */
  (function () {
    function izh(a, b, c, d, I, n) {
      let v = -65, u = b * v; const out = [];
      for (let i = 0; i < n; i++) {
        v += 0.5 * (0.04 * v * v + 5 * v + 140 - u + I);
        u += 0.5 * a * (b * v - u);
        if (v >= 30) { out.push(30); v = c; u += d; } else out.push(Math.max(-80, v));
      }
      return out;
    }
    function draw(svg, traces) {
      let html = `<line class="ax" x1="10" y1="195" x2="550" y2="195"/>`;
      traces.forEach(({ data, y0, h, lo, hi, col }) => {
        const pts = data.map((d, i) => `${10 + (i / (data.length - 1)) * 540},${y0 + h - ((d - lo) / (hi - lo)) * h}`).join(" ");
        html += `<polyline class="tr" style="stroke:${col}" points="${pts}"/>`;
      });
      svg.innerHTML = html;
    }
    // LIF
    const lif = []; let v = 0;
    for (let i = 0; i < 1000; i++) { v += (-v + 1.5) * 0.5 / 20; if (v >= 1) { lif.push(1.3); v = 0; } else lif.push(v); }
    draw($("#m-lif"), [{ data: lif, y0: 14, h: 170, lo: 0, hi: 1.3, col: "#7c3aed" }]);
    draw($("#m-izh"), [
      { data: izh(0.02, 0.2, -65, 8, 10, 1000), y0: 6, h: 82, lo: -80, hi: 30, col: "#7c3aed" },
      { data: izh(0.02, 0.2, -50, 2, 10, 1000), y0: 108, h: 82, lo: -80, hi: 30, col: "#c2410c" },
    ]);
  })();

  /* ---------- 4. Réseau asynchrone de NHU ---------- */
  (function () {
    const svg = $("#net-svg");
    const cx = 280, cy = 230, R = 175, n = 8;
    const pts = [...Array(n)].map((_, i) => [cx + R * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2), cy + R * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)]);
    const edges = [];
    for (let i = 0; i < n; i++) { edges.push([i, (i + 1) % n]); if (i % 2 === 0) edges.push([i, (i + 3) % n]); }
    const nbr = pts.map(() => []);
    edges.forEach(([a, b]) => { nbr[a].push(b); nbr[b].push(a); U.svg("line", { x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1], stroke: "#cfc8b6", "stroke-width": 2.5 }, svg); });
    const nodes = pts.map((p) => {
      const g = U.svg("g", {}, svg);
      U.svg("circle", { cx: p[0], cy: p[1], r: 26, fill: "#fffdf8", stroke: "#1c2230", "stroke-width": 3 }, g);
      U.svg("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", "font-size": 14, fill: "#4a5266", "font-family": "JetBrains Mono, monospace" }, g).textContent = "NHU";
      return g.firstChild;
    });
    let timer = null, alive = false;
    function flash(i) {
      const c = nodes[i];
      c.setAttribute("fill", "#7c3aed"); c.setAttribute("stroke", "#7c3aed");
      setTimeout(() => { c.setAttribute("fill", "#fffdf8"); c.setAttribute("stroke", "#1c2230"); }, 320);
    }
    function send(a, b, depth) {
      const dot = U.svg("circle", { r: 8, fill: "#c2410c" }, svg);
      U.tween(650, (e) => {
        dot.setAttribute("cx", pts[a][0] + (pts[b][0] - pts[a][0]) * e);
        dot.setAttribute("cy", pts[a][1] + (pts[b][1] - pts[a][1]) * e);
      }, () => {
        dot.remove();
        if (!alive) return;
        flash(b);
        if (depth < 2 && Math.random() < 0.4) fire(b, depth + 1);
      });
    }
    function fire(i, depth = 0) {
      flash(i);
      const list = [...nbr[i]].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 2));
      list.forEach((j) => send(i, j, depth));
    }
    function loop() {
      if (!alive) return;
      fire(Math.floor(Math.random() * n));
      timer = setTimeout(loop, 250 + Math.random() * 650);
    }
    Deck.register("s-nn-comm", {
      enter() { alive = true; clearTimeout(timer); loop(); },
      leave() { alive = false; clearTimeout(timer); },
    });
  })();

  /* ---------- 5. Compteurs ---------- */
  (function () {
    const slide = $("#s-nn-res");
    const done = new Set();
    Deck.register("s-nn-res", {
      enter() { done.clear(); slide.querySelectorAll(".count").forEach((c) => (c.textContent = "0")); },
      go(s) {
        slide.querySelectorAll(".stat").forEach((st) => {
          const n = +st.dataset.step;
          if (s >= n && !done.has(n)) {
            done.add(n);
            const c = st.querySelector(".count");
            const to = +c.dataset.to, d = +c.dataset.dec;
            U.tween(1300, (e) => (c.textContent = fr(to * e, d)));
          }
        });
      },
    });
  })();

  /* ---------- 6. Cannes ---------- */
  (function () {
    const svg = $("#cannes");
    Deck.register("s-hb-cannes", {
      steps: 4,
      go(s) { [1, 2, 3, 4].forEach((n) => svg.classList.toggle("a" + n, n <= s)); },
    });
  })();

  /* ---------- 7. Simulation HBO simplifiée ---------- */
  (function () {
    const cv = $("#hb-canvas"), ctx = cv.getContext("2d");
    const W = 1280, L = 5, S = W / (2 * L);
    const OPT = { x: 1.2, y: -0.8 };
    const f = (x, y) => {
      const dx = x - OPT.x;
      const ey = y - OPT.y;
      return 0.35 * (dx * dx + ey * ey) + 1.1 * (2 - Math.cos(2.2 * dx) - Math.cos(2.2 * ey));
    };
    const px = (v) => (v + L) * S, py = (v) => (L - v) * S;

    const bg = document.createElement("canvas"); bg.width = bg.height = W;
    (function paint() {
      const b = bg.getContext("2d");
      const cell = 10;
      for (let i = 0; i < W; i += cell) for (let j = 0; j < W; j += cell) {
        const x = (i + cell / 2) / S - L, y = L - (j + cell / 2) / S;
        const t = Math.min(1, f(x, y) / 16);
        const r = Math.round(250 - t * 60), g = Math.round(244 - t * 40), bl = Math.round(232 - t * 4 + (1 - t) * 0);
        b.fillStyle = `rgb(${r},${g},${bl - Math.round(t * 18)})`;
        b.fillRect(i, j, cell, cell);
      }
    })();

    const NP = 30, NR = Math.round(0.63 * NP), T = 70;
    let ag, best, t, timer, raf, playing;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75;

    function init() {
      ag = [];
      for (let i = 0; i < NP; i++) {
        const x = rnd(-L, L), y = rnd(-L, L);
        const army = i < NR ? "R" : "C";
        const k = i - NR;
        const wing = army === "C" ? (k < 4 ? "L" : k < 7 ? "M" : "Rt") : "";
        ag.push({ x, y, f: f(x, y), dx: x, dy: y, army, wing });
      }
      findBest(); t = 0; updateUi();
    }
    function findBest() { best = ag.reduce((m, a) => (a.f < m.f ? a : m), ag[0]); }
    const clamp = (v) => Math.max(-L, Math.min(L, v));

    function iterate() {
      if (t >= T) return;
      t++;
      const p = t / T, rad = 3.0 * Math.pow(1 - p, 1.4) + 0.05;
      const bx = best.x, by = best.y;
      ag.forEach((a) => {
        let nx, ny;
        if (a.army === "C" && a.wing !== "M") {
          const ang = (a.wing === "L" ? Math.PI : 0) + rnd(-0.7, 0.7), r = rad * rnd(0.4, 1.1);
          nx = bx + r * Math.cos(ang); ny = by + r * Math.sin(ang);
        } else if (a.army === "C") {
          nx = a.x + 0.35 * (bx - a.x) + gauss() * rad * 0.4; ny = a.y + 0.35 * (by - a.y) + gauss() * rad * 0.4;
        } else {
          const o = ag[Math.floor(Math.random() * NP)];
          nx = a.x + Math.random() * 0.35 * (bx - a.x) + Math.random() * 0.2 * (o.x - a.x) + gauss() * rad * 0.5;
          ny = a.y + Math.random() * 0.35 * (by - a.y) + Math.random() * 0.2 * (o.y - a.y) + gauss() * rad * 0.5;
        }
        nx = clamp(nx); ny = clamp(ny);
        const nf = f(nx, ny);
        if (nf < a.f) { a.x = nx; a.y = ny; a.f = nf; }
      });
      findBest(); updateUi();
      if (t >= T) { playing = false; $("#hb-play").textContent = "Terminé ✓"; }
    }
    function updateUi() {
      $("#hb-it").textContent = `${t} / ${T}`;
      $("#hb-best").textContent = best.f < 0.001 ? best.f.toExponential(1).replace(".", ",") : fr(best.f, 4);
      const p = t / T;
      $("#hb-phase").innerHTML = p < 0.33 ? "<b>Phase 1</b> · exploration : encerclement initial"
        : p < 0.75 ? "<b>Phase 2</b> · transition : pression et resserrement" : "<b>Phase 3</b> · exploitation : enveloppement final";
    }

    function draw() {
      ctx.clearRect(0, 0, W, W);
      ctx.drawImage(bg, 0, 0);
      const rad = 3.0 * Math.pow(1 - t / T, 1.4) + 0.05;
      ctx.strokeStyle = "rgba(194,65,12,.55)"; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.arc(px(best.dx), py(best.dy), rad * S, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(28,34,48,.35)"; ctx.lineWidth = 3;
      const ox = px(OPT.x), oy = py(OPT.y);
      ctx.beginPath(); ctx.moveTo(ox - 14, oy); ctx.lineTo(ox + 14, oy); ctx.moveTo(ox, oy - 14); ctx.lineTo(ox, oy + 14); ctx.stroke();
      ag.forEach((a) => {
        a.dx += (a.x - a.dx) * 0.15; a.dy += (a.y - a.dy) * 0.15;
        ctx.fillStyle = a.army === "R" ? "#5b6478" : "#c2410c";
        ctx.beginPath(); ctx.arc(px(a.dx), py(a.dy), 13, 0, 7); ctx.fill();
        ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 3; ctx.stroke();
      });
      best.dx += 0;
      ctx.fillStyle = "#15803d"; ctx.beginPath(); ctx.arc(px(best.dx), py(best.dy), 18, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 4; ctx.stroke();
      raf = requestAnimationFrame(draw);
    }

    function start() {
      clearInterval(timer); cancelAnimationFrame(raf);
      playing = true; $("#hb-play").textContent = "Pause ❚❚";
      timer = setInterval(() => { if (playing) iterate(); }, 450);
      raf = requestAnimationFrame(draw);
    }
    $("#hb-play").addEventListener("click", () => {
      if (t >= T) { init(); start(); return; }
      playing = !playing; $("#hb-play").textContent = playing ? "Pause ❚❚" : "Reprendre ▶";
    });
    $("#hb-reset").addEventListener("click", () => { init(); start(); });
    Deck.register("s-hb-sim", {
      enter() { init(); start(); },
      leave() { clearInterval(timer); cancelAnimationFrame(raf); },
    });
  })();
})();
