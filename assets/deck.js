/* Moteur de présentation : slides 1600×900, fragments pas à pas, simulations. */
(function () {
  const stage = document.getElementById("stage");
  const slides = [...stage.querySelectorAll(".slide")];
  const progress = document.getElementById("progress");
  const counter = document.getElementById("counter");
  const sectionLabel = document.getElementById("section-label");
  const notesBox = document.getElementById("notes");
  const handlers = {};
  const themeColor = { cp: "#2f5fe3", nn: "#7c3aed", hb: "#c2410c" };
  let idx = 0, step = 0;

  function fit() {
    const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }
  window.addEventListener("resize", fit);
  fit();

  const fragSteps = (slide) => {
    let max = 0;
    slide.querySelectorAll("[data-step]").forEach((el) => (max = Math.max(max, +el.dataset.step)));
    return max;
  };
  const stepCount = (i) => {
    const h = handlers[slides[i].id];
    return Math.max(fragSteps(slides[i]), h && h.steps ? h.steps : 0);
  };

  function applyFrags(slide, s) {
    slide.querySelectorAll("[data-step]").forEach((el) => {
      const n = +el.dataset.step;
      el.classList.toggle("visible", n <= s);
      el.classList.toggle("current", n === s);
    });
    slide.querySelectorAll("[data-on]").forEach((el) => {
      el.classList.toggle("on", el.dataset.on.split(",").map(Number).includes(s));
    });
  }

  function show(newIdx, newStep, opts = {}) {
    newIdx = Math.max(0, Math.min(slides.length - 1, newIdx));
    const changed = newIdx !== idx || opts.force;
    const prevStep = changed ? -1 : step;
    if (changed) {
      const oh = handlers[slides[idx].id];
      if (oh && oh.leave) oh.leave();
      slides.forEach((s, i) => {
        s.classList.toggle("active", i === newIdx);
        s.classList.toggle("past", i < newIdx);
      });
    }
    idx = newIdx;
    step = Math.max(0, Math.min(stepCount(idx), newStep));
    const slide = slides[idx];
    const h = handlers[slide.id];
    if (changed && h && h.enter) h.enter(slide);
    applyFrags(slide, step);
    if (h && h.go) h.go(step, prevStep);

    progress.style.width = ((idx + 1) / slides.length) * 100 + "%";
    progress.style.background = themeColor[slide.dataset.theme] || "#1c2230";
    counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${slides.length}`;
    sectionLabel.textContent = slide.dataset.section || "";
    const a = slide.querySelector("aside");
    notesBox.textContent = a ? a.textContent : "";
    history.replaceState(null, "", `#${idx + 1}` + (step ? `.${step}` : ""));
  }

  function next() {
    if (step < stepCount(idx)) show(idx, step + 1);
    else if (idx < slides.length - 1) show(idx + 1, 0);
  }
  function prev() {
    if (step > 0) show(idx, step - 1);
    else if (idx > 0) show(idx - 1, stepCount(idx - 1));
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") show(0, 0);
    else if (k === "End") show(slides.length - 1, 0);
    else if (k === "n" || k === "N") notesBox.classList.toggle("on");
    else if (k === "f" || k === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    }
    hideHint();
  });

  let tx = null;
  stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    tx = null;
  });

  const hint = document.getElementById("hint");
  const hintTimer = setTimeout(hideHint, 7000);
  function hideHint() { clearTimeout(hintTimer); if (hint) hint.style.opacity = 0; }

  window.addEventListener("hashchange", () => window.Deck.start());

  window.Deck = {
    register(id, handler) { handlers[id] = handler; },
    next, prev,
    get step() { return step; },
    setStep(s) { show(idx, s); },
    start() {
      const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
      const i = m ? +m[1] - 1 : 0;
      const s = m && m[2] ? +m[2] : 0;
      idx = Math.max(0, Math.min(slides.length - 1, i));
      show(idx, s, { force: true });
    },
  };

  window.U = {
    svg(tag, attrs = {}, parent) {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(el);
      return el;
    },
    tween(ms, fn, done) {
      const t0 = performance.now();
      let raf;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / ms);
        fn(1 - Math.pow(1 - p, 3));
        if (p < 1) raf = requestAnimationFrame(tick);
        else if (done) done();
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    },
  };
})();
