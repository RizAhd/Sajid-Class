/* Elite Education: smooth scroll, hero waves, scroll moments, maths labs, quiz, form. */
(() => {
  "use strict";
  const PHONE = "94757774909";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = !calm && window.gsap && window.ScrollTrigger;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  window.__ready = true;
  if (!motion) root.classList.add("still");

  /* ---------- sheets that slide over each other ---------- */
  const pins = $$(".pin");
  const sizePins = () => pins.forEach((p) => p.style.setProperty("--h", p.offsetHeight + "px"));
  sizePins();
  new ResizeObserver(sizePins).observe(document.body);
  pins.forEach((p) => new ResizeObserver(sizePins).observe(p));

  /* ---------- smooth scroll and anchors ---------- */
  let lenis = null;
  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
  // Pinned sheets report a shifted position once stuck, so measure with pinning switched off.
  const naturalTop = (el) => {
    root.classList.add("measuring");
    const y = el.getBoundingClientRect().top + scrollY;
    root.classList.remove("measuring");
    return y;
  };
  const goTo = (id, push = true) => {
    const el = document.getElementById(id);
    if (!el) return;
    // Land with the heading just under the nav; the grade deck lands on its own first screen.
    const mark = id === "grades" && innerWidth > 960 ? null : $(".head", el) || $("h2", el);
    const y = id === "top" ? 0 : Math.max(0, mark ? naturalTop(mark) - 124 : naturalTop(el) + 10);
    if (lenis) lenis.scrollTo(y, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else scrollTo({ top: y, behavior: "auto" });
    if (push) history.pushState(null, "", "#" + id);
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("skip")) return;
    e.preventDefault();
    closeMenu();
    goTo(a.getAttribute("href").slice(1));
  });
  addEventListener("load", () => { if (location.hash.length > 1) setTimeout(() => goTo(location.hash.slice(1), false), 60); });

  /* ---------- nav and menu ---------- */
  const nav = $("[data-nav]"), menu = $("#menu"), toggle = $(".nav__toggle"), float = $("[data-float]");
  const closeMenu = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    lenis?.start();
    document.body.style.overflow = "";
  };
  toggle.addEventListener("click", () => {
    if (!menu.hidden) return closeMenu();
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    lenis?.stop();
    document.body.style.overflow = "hidden";
    if (motion) gsap.from(".menu nav a, .menu__foot", { y: 40, opacity: 0, duration: 0.7, stagger: 0.05, ease: "power3.out" });
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { closeMenu(); toggle.focus(); } });
  matchMedia("(min-width:961px)").addEventListener("change", closeMenu);

  const join = $("#join");
  let last = 0;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle("is-solid", y > 60);
    if (menu.hidden && Math.abs(y - last) > 4) { nav.classList.toggle("is-hidden", innerWidth < 961 && y > last && y > vh); last = y; }
    float.classList.toggle("is-on", y > vh * 0.9 && join.getBoundingClientRect().top > vh * 0.85);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = $$(".nav__links a");
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle("is-on", l.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50%" });
  links.forEach((l) => spy.observe($(l.hash)));

  /* ---------- heading words ---------- */
  $$("[data-words]").forEach((h) => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(" ");
    h.classList.add("is-split");
  });

  /* ---------- hero: hills made of sine waves ---------- */
  const hero = $(".hero");
  const wave = { rise: motion ? 0 : 1, scroll: 0 };
  const LAYERS = {
    back: [
      { y: 0.60, a: 0.050, f: 1.15, s: 0.10, c: "#c3d8ff" },
      { y: 0.68, a: 0.058, f: 0.85, s: -0.13, c: "#93b8ff" },
      { y: 0.77, a: 0.046, f: 1.30, s: 0.17, c: "#5a8fff" },
    ],
    front: [
      { y: 0.865, a: 0.036, f: 1.00, s: -0.20, c: "#1f5eff" },
      { y: 0.925, a: 0.030, f: 1.45, s: 0.24, c: "#1539a6" },
      { y: 0.975, a: 0.020, f: 1.10, s: -0.28, c: "#0a1230" },
    ],
  };
  const canvases = $$("[data-waves]").map((el) => ({ el, kind: el.dataset.waves, ctx: el.getContext("2d") }));
  let W = 0, H = 0;
  const sizeHero = () => {
    W = hero.clientWidth; H = hero.clientHeight;
    const d = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5);
    canvases.forEach((c) => { c.el.width = W * d; c.el.height = H * d; c.ctx.setTransform(d, 0, 0, d, 0, 0); });
  };
  const drawPlot = (ctx, t) => {
    // A point on a turning circle, and the sine curve it leaves behind.
    const small = W < 700, r = small ? 34 : Math.min(74, H * 0.085);
    const cx = small ? 52 : Math.max(120, W * 0.13), cy = small ? H * 0.565 : H * 0.5, th = t * 0.9;
    const px = cx + r * Math.cos(th), py = cy - r * Math.sin(th), x0 = cx + r * 1.7, len = W - x0;
    ctx.globalAlpha = wave.rise; ctx.lineWidth = 1; ctx.strokeStyle = "rgba(10,18,48,.28)";
    ctx.beginPath(); ctx.moveTo(cx - r * 1.4, cy); ctx.lineTo(W, cy); ctx.moveTo(cx, cy - r * 1.4); ctx.lineTo(cx, cy + r * 1.4); ctx.stroke();
    ctx.strokeStyle = "rgba(31,94,255,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.setLineDash([4, 6]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x0, py); ctx.stroke(); ctx.setLineDash([]);
    const g = ctx.createLinearGradient(x0, 0, W, 0); g.addColorStop(0, "rgba(31,94,255,.95)"); g.addColorStop(1, "rgba(31,94,255,.12)");
    ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= len * wave.rise; x += 4) ctx.lineTo(x0 + x, cy - r * Math.sin(th - x / (r * 0.95)));
    ctx.stroke();
    ctx.fillStyle = "#1f5eff"; for (const [x, y] of [[px, py], [x0, py]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  };
  const drawWaves = (t) => canvases.forEach(({ kind, ctx }) => {
    ctx.clearRect(0, 0, W, H);
    if (kind === "back") drawPlot(ctx, t);
    LAYERS[kind].forEach((l, i) => {
      const depth = (kind === "front" ? 0.05 : 0.02) * (i + 1);
      const base = H * (l.y - wave.scroll * depth) + (1 - wave.rise) * H * 0.12;
      const amp = H * l.a * (0.15 + 0.85 * wave.rise), k = (l.f * Math.PI * 2) / Math.max(W, 760);
      ctx.fillStyle = l.c; ctx.beginPath(); ctx.moveTo(0, H + 2);
      for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, base + amp * Math.sin(x * k + t * l.s * 2 + i * 1.9));
      ctx.lineTo(W + 8, H + 2); ctx.fill();
    });
  });
  sizeHero(); drawWaves(1);
  new ResizeObserver(() => { sizeHero(); drawWaves(performance.now() / 1000); }).observe(hero);
  if (motion) {
    let seen = true;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);
    gsap.ticker.add((t) => { if (seen) drawWaves(t + 1); });
  }

  /* ---------- scroll and entrance motion ---------- */
  if (motion) {
    const intro = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.1 });
    intro
      .to(wave, { rise: 1, duration: 2.2, ease: "power3.out" }, 0)
      .from(".hero h1 .w>span", { yPercent: 115, rotate: 4, duration: 1.2, stagger: 0.07 }, 0.1)
      .fromTo(".hero__man", { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5 }, 0.3)
      .fromTo(".hero__sub", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.6)
      .fromTo(".hero .actions", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.72);

    gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } })
      .to(wave, { scroll: 1, ease: "none" }, 0)
      .to(".hero__man", { yPercent: 16, ease: "none" }, 0)
      .to(".hero__copy", { yPercent: 34, ease: "none" }, 0);

    $$("[data-words]").forEach((h) => {
      if (h.closest(".hero")) return;
      gsap.from($$(".w>span", h), { yPercent: 115, duration: 1.1, stagger: 0.06, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 86%" } });
    });

    // Statement brightens word by word.
    const st = $("[data-statement]");
    st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
    gsap.fromTo($$("span", st), { opacity: 0.2 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: st, start: "top 90%", end: "bottom 68%", scrub: true } });

    const mm = gsap.matchMedia();
    mm.add("(min-width:601px)", () => {
      // Four cards deal out from one pile.
      const fan = $("[data-fan]"), cards = $$("img", fan);
      gsap.from(cards, {
        x: (i, el) => fan.clientWidth / 2 - (el.offsetLeft - fan.offsetLeft + el.offsetWidth / 2),
        rotate: (i) => [-13, -5, 6, 14][i], y: 60, ease: "power2.out",
        scrollTrigger: { trigger: fan, start: "top 95%", end: "top 34%", scrub: 0.6, invalidateOnRefresh: true },
      });
      $$(".lab").forEach((el, i) => gsap.fromTo(el, { rotate: i % 2 ? 5 : -5, y: 70 }, { rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: el.parentNode, start: "top 100%", end: "top 45%", scrub: 0.5 } }));
    });
    mm.add("(min-width:961px)", () => {
      gsap.fromTo(".portrait img", { yPercent: 9 }, { yPercent: -3, ease: "none", scrollTrigger: { trigger: ".portrait", start: "top bottom", end: "bottom top", scrub: true } });
    });
    mm.add("(max-width:600px)", () => {
      gsap.from("[data-fan] img", { y: 90, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-fan]", start: "top 88%" } });
      $$(".lab").forEach((el) => gsap.from(el, { y: 60, rotate: 2, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } }));
    });

    // Teacher panel opens, and the geometry draws itself.
    gsap.from("[data-portrait]", { clipPath: "inset(14% 11% 14% 11% round 34px)", duration: 1.5, ease: "power4.out", scrollTrigger: { trigger: "[data-portrait]", start: "top 78%" } });
    $$(".portrait .draw > *").forEach((p, i) => {
      const n = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: 1.8, delay: 0.2 + i * 0.14, ease: "power2.inOut", scrollTrigger: { trigger: "[data-portrait]", start: "top 70%" } });
    });
    gsap.from(".facts > div", { y: 34, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-portrait]", start: "top 55%" } });

    // Grade cards land on the pile with a small turn; covered cards sink back.
    const deck = $$(".card");
    deck.forEach((c, i) => {
      gsap.fromTo(c, { rotate: i % 2 ? 7 : -7 }, { rotate: [-2, 1.6, -1.2, 0][i], ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 20%", scrub: true } });
      if (deck[i + 1]) gsap.to($("img", c), { scale: 1.12, ease: "none", scrollTrigger: { trigger: deck[i + 1], start: "top bottom", end: "top 20%", scrub: true } });
    });
    gsap.from(".quiz > *", { y: 70, duration: 1.1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".quiz", start: "top 86%" } });
    gsap.from(".acc__item", { y: 44, duration: 0.9, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: ".acc", start: "top 88%" } });

    addEventListener("load", () => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------- portrait grid ---------- */
  {
    let d = "";
    for (let x = 27; x < 1296; x += 54) d += `M${x} 0V620`;
    for (let y = 30; y < 620; y += 54) d += `M0 ${y}H1296`;
    $(".portrait .grid").innerHTML = `<path d="${d}"/>`;
  }

  /* ---------- marquees: drift, and speed up with the scroll ---------- */
  const rows = $$("[data-marquee]").map((box) => {
    const track = $(".mq__track", box), n = track.children.length;
    for (let k = 0; k < 2; k++) [...track.children].slice(0, n).forEach((c) => {
      const copy = c.cloneNode(true); copy.setAttribute("aria-hidden", "true"); track.append(copy);
    });
    const r = { box, track, n, dir: +box.dataset.marquee, x: 0, w: 1, on: false, hold: false, section: box.closest("section") };
    const size = () => { r.w = track.children[n].offsetLeft - track.children[0].offsetLeft; };
    size(); new ResizeObserver(size).observe(track);
    new IntersectionObserver(([e]) => { r.on = e.isIntersecting; }).observe(box);
    box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") r.hold = true; });
    box.addEventListener("pointerleave", () => { r.hold = false; });
    return r;
  });
  const paused = new Set();
  const ICON = { pause: "<svg class='icon' viewBox='0 0 256 256' aria-hidden='true'><path d='M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z'/></svg>", play: "<svg class='icon' viewBox='0 0 256 256' aria-hidden='true'><path d='M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z'/></svg>" };
  $$("[data-pause]").forEach((b) => {
    if (!motion) { b.hidden = true; $$("[data-marquee]", b.closest("section")).forEach((m) => { m.style.overflowX = "auto"; }); return; }
    b.addEventListener("click", () => {
      const s = b.closest("section"), stop = !paused.has(s);
      stop ? paused.add(s) : paused.delete(s);
      b.setAttribute("aria-pressed", stop);
      b.innerHTML = (stop ? ICON.play : ICON.pause) + `<span>${stop ? "Play" : "Pause"}</span>`;
    });
  });
  if (motion) {
    gsap.ticker.add((_, dt) => rows.forEach((r) => {
      if (!r.on || paused.has(r.section)) return;
      r.v = (r.v ?? 1) + ((r.hold ? 0.12 : 1) - (r.v ?? 1)) * 0.08;
      const push = clamp((lenis?.velocity || 0) * 0.05, -4, 4);
      r.x = (((r.x + r.dir * (r.v + push) * 0.05 * Math.min(dt, 50)) % r.w) + r.w) % r.w;
      r.track.style.transform = `translate3d(${-r.x}px,0,0)`;
    }));
  }

  /* ---------- maths labs ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, at = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in at) k === "text" ? (n.textContent = at[k]) : n.setAttribute(k, at[k]);
    parent?.append(n); return n;
  };
  const stage = (lab, w, h, label) => {
    const s = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "group", "aria-label": label });
    $(".lab__stage", lab).append(s); return s;
  };
  const track = (r) => r.style.setProperty("--v", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
  const minus = (n) => String(n).replace("-", "−");
  const firstView = (node, fn) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: 0.5 }).observe(node);
  const tween = (from, to, ms, fn) => {
    if (calm) return fn(to);
    let stop = false; const t0 = performance.now();
    const f = (t) => { if (stop) return; const p = clamp((t - t0) / ms, 0, 1); fn(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); return () => { stop = true; };
  };
  // Plays a slider once when it first appears; any touch hands control to the visitor.
  const demo = (lab, input, from, to, ms, draw) => {
    let touched = false, stop;
    input.addEventListener("input", () => { touched = true; stop?.(); draw(); });
    draw();
    firstView(lab, () => { if (!touched && !calm) stop = tween(from, to, ms, (v) => { if (!touched) { input.value = v; draw(); } }); });
  };

  const LABS = {
    numbers(lab) {
      const s = stage(lab, 560, 296, "A ten by ten grid with some squares shaded"), cells = [];
      for (let i = 0; i < 100; i++) cells.push(el("rect", { x: 5 + (i % 20) * 27.6, y: 10 + Math.floor(i / 20) * 56, width: 23, height: 50, rx: 6, style: "transition:fill .35s" }, s));
      s.setAttribute("aria-label", "One hundred bars, some of them shaded");
      const r = $("input", lab), out = $(".lab__out", lab), gcd = (a, b) => (b ? gcd(b, a % b) : a);
      demo(lab, r, 5, 75, 1700, () => {
        const v = +r.value, g = gcd(v, 100); track(r);
        cells.forEach((c, i) => c.setAttribute("fill", i < v ? "#1f5eff" : "#dbe7ff"));
        out.textContent = `${v / g}/${100 / g}  =  ${(v / 100).toFixed(2)}  =  ${v}%`;
      });
    },
    algebra(lab) {
      const s = stage(lab, 560, 320, "Graph of y equals a x squared plus c"), u = 32, ox = 280, oy = 160;
      let d = ""; for (let x = ox % u; x <= 560; x += u) d += `M${x} 0V320`; for (let y = 0; y <= 320; y += u) d += `M0 ${y}H560`;
      el("path", { d, stroke: "#dbe7ff" }, s); el("path", { d: `M0 ${oy}H560M${ox} 0V320`, stroke: "#0a1230", "stroke-width": 1.5 }, s);
      const id = "clip-alg"; el("rect", { width: 560, height: 320 }, el("clipPath", { id }, s));
      const g = el("g", { "clip-path": `url(#${id})` }, s), curve = el("path", { fill: "none", stroke: "#1f5eff", "stroke-width": 4, "stroke-linecap": "round" }, g);
      const dots = [0, 1].map(() => el("circle", { r: 8, fill: "#ffc53d", stroke: "#0a1230", "stroke-width": 2 }, g));
      const [ra, rc] = $$("input", lab), out = $(".lab__out", lab);
      const draw = () => {
        const a = +(+ra.value).toFixed(1), c = +(+rc.value).toFixed(1); track(ra); track(rc);
        let p = ""; for (let x = -9; x <= 9; x += 0.15) p += `${p ? "L" : "M"}${(ox + x * u).toFixed(1)} ${(oy - (a * x * x + c) * u).toFixed(1)}`;
        curve.setAttribute("d", p);
        const q = a ? -c / a : -1, roots = q > 0 ? [-Math.sqrt(q), Math.sqrt(q)] : q === 0 ? [0] : [];
        dots.forEach((k, i) => { k.setAttribute("opacity", i < roots.length ? 1 : 0); if (i < roots.length) { k.setAttribute("cx", ox + roots[i] * u); k.setAttribute("cy", oy); } });
        const ax = a === 0 ? "" : (a === 1 ? "" : a === -1 ? "−" : minus(a)) + "x<sup>2</sup>", cc = c === 0 && ax ? "" : ax ? (c < 0 ? " − " : " + ") + Math.abs(c) : minus(c);
        out.innerHTML = `y = ${ax}${cc}` + (a === 0 ? ", a flat line" : roots.length === 2 ? ", cuts the x-axis twice" : roots.length ? ", touches the x-axis once" : ", never meets the x-axis");
      };
      rc.addEventListener("input", draw); demo(lab, ra, -1.4, 1, 2000, draw);
    },
    geometry(lab) {
      const s = stage(lab, 560, 320, "A triangle with three movable corners");
      const P = [[120, 262], [450, 250], [250, 52]], col = ["#1f5eff", "#7fa9ff", "#0a1230"], out = $(".lab__out", lab);
      const tri = el("polygon", { fill: "#e8f0ff", stroke: "#0a1230", "stroke-width": 2.5, "stroke-linejoin": "round" }, s);
      const arcs = P.map((_, i) => el("path", { fill: col[i] }, s)), txt = P.map(() => el("text", { "font-size": 19, "font-weight": 600, "text-anchor": "middle", fill: "#0a1230" }, s));
      const ang = (i) => { const [a, b, c] = [P[i], P[(i + 1) % 3], P[(i + 2) % 3]], u = Math.atan2(b[1] - a[1], b[0] - a[0]); let d = Math.atan2(c[1] - a[1], c[0] - a[0]) - u; d = Math.atan2(Math.sin(d), Math.cos(d)); return [u, d]; };
      const draw = () => {
        tri.setAttribute("points", P.map((p) => p.join()).join(" "));
        const A = P.map((_, i) => ang(i)), deg = A.map(([, d]) => Math.round(Math.abs(d) * 180 / Math.PI)); deg[2] = 180 - deg[0] - deg[1];
        P.forEach(([x, y], i) => {
          const [u, d] = A[i], r = 38, m = u + d / 2;
          arcs[i].setAttribute("d", `M${x} ${y}L${x + r * Math.cos(u)} ${y + r * Math.sin(u)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x + r * Math.cos(u + d)} ${y + r * Math.sin(u + d)}Z`);
          txt[i].setAttribute("x", x + 66 * Math.cos(m)); txt[i].setAttribute("y", y + 66 * Math.sin(m) + 7); txt[i].textContent = deg[i] + "°";
          H3[i].setAttribute("transform", `translate(${x} ${y})`);
        });
        out.textContent = `${deg[0]}° + ${deg[1]}° + ${deg[2]}° = 180°`;
      };
      const area = (q) => Math.abs((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1])) / 2;
      const move = (i, x, y) => { const q = P.map((p) => [...p]); q[i] = [clamp(x, 16, 544), clamp(y, 16, 304)]; if (area(q) > 5200) { P[i] = q[i]; draw(); } };
      const H3 = P.map((_, i) => {
        const g = el("g", { class: "handle", tabindex: 0, role: "button", "aria-label": `Corner ${"ABC"[i]}. Use the arrow keys to move it` }, s);
        el("circle", { r: 30, fill: "transparent" }, g); el("circle", { class: "ring", r: 12, fill: "#fff", stroke: "#0a1230", "stroke-width": 2.5 }, g); el("circle", { r: 4.5, fill: "#1f5eff" }, g);
        g.addEventListener("pointerdown", (e) => { g.setPointerCapture(e.pointerId); e.preventDefault(); g.focus({ preventScroll: true }); });
        g.addEventListener("pointermove", (e) => { if (!g.hasPointerCapture(e.pointerId)) return; const m = s.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); move(i, p.x, p.y); });
        g.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (k) { e.preventDefault(); move(i, P[i][0] + k[0], P[i][1] + k[1]); } });
        return g;
      });
      draw();
      firstView(lab, () => tween(0, 1, 1800, (p) => { if (!lab.contains(document.activeElement)) move(2, 250 + 110 * Math.sin(p * Math.PI), 52 + 26 * Math.sin(p * Math.PI)); }));
    },
    trig(lab) {
      const s = stage(lab, 560, 280, "A point on a circle and the sine curve it draws"), cx = 116, cy = 140, r = 94, x0 = 236, w = 310;
      el("path", { d: `M8 ${cy}H552M${cx} 26V254M${x0} 26V254`, stroke: "#c3d5fb", "stroke-width": 1.5 }, s);
      [90, 180, 270, 360].forEach((a) => el("text", { x: x0 + (a / 360) * w, y: cy + 24, "font-size": 16, "text-anchor": a === 360 ? "end" : "middle", fill: "#46517a", text: a + "°" }, s));
      el("circle", { cx, cy, r, fill: "none", stroke: "#0a1230", "stroke-width": 2 }, s);
      const fill = el("path", { fill: "#dbe7ff" }, s), rad = el("path", { stroke: "#0a1230", "stroke-width": 2.5 }, s), hgt = el("path", { stroke: "#1f5eff", "stroke-width": 5, "stroke-linecap": "round" }, s);
      const link = el("path", { stroke: "#7fa9ff", "stroke-width": 1.5, "stroke-dasharray": "4 6" }, s), curve = el("path", { fill: "none", stroke: "#1f5eff", "stroke-width": 4, "stroke-linecap": "round" }, s);
      const dots = [0, 1].map(() => el("circle", { r: 8, fill: "#ffc53d", stroke: "#0a1230", "stroke-width": 2 }, s)), inp = $("input", lab), out = $(".lab__out", lab);
      demo(lab, inp, 0, 50 + 100, 2600, () => {
        const a = Math.round(+inp.value), t = a * Math.PI / 180, px = cx + r * Math.cos(t), py = cy - r * Math.sin(t), ex = x0 + (a / 360) * w; track(inp);
        rad.setAttribute("d", `M${cx} ${cy}L${px} ${py}`); hgt.setAttribute("d", `M${px} ${cy}V${py}`); link.setAttribute("d", `M${px} ${py}H${ex}`);
        const k = 30; fill.setAttribute("d", a >= 360 ? `M${cx - k} ${cy}a${k} ${k} 0 1 0 ${2 * k} 0a${k} ${k} 0 1 0 ${-2 * k} 0` : `M${cx} ${cy}h${k}A${k} ${k} 0 ${a > 180 ? 1 : 0} 0 ${cx + k * Math.cos(t)} ${cy - k * Math.sin(t)}Z`);
        let d = `M${x0} ${cy}`; for (let q = 0; q <= a; q += 3) d += `L${x0 + (q / 360) * w} ${cy - r * Math.sin(q * Math.PI / 180)}`; curve.setAttribute("d", d + `L${ex} ${py}`);
        [[px, py], [ex, py]].forEach(([x, y], i) => { dots[i].setAttribute("cx", x); dots[i].setAttribute("cy", y); });
        const z = (n) => minus((Math.abs(n) < 0.005 ? 0 : n).toFixed(2)); out.textContent = `sin ${a}° = ${z(Math.sin(t))}, cos ${a}° = ${z(Math.cos(t))}`;
      });
    },
    dice(lab) {
      const s = stage(lab, 560, 280, "Bar chart of the totals from rolling two dice"), n = Array(11).fill(0), shown = Array(11).fill(0); let total = 0, stop;
      const out = $(".lab__out", lab), btn = $("button", lab);
      const bars = n.map((_, i) => el("rect", { x: 8 + i * 50, width: 42, rx: 8, fill: i === 5 ? "#1f5eff" : "#a9c5ff", y: 238, height: 6 }, s));
      n.forEach((_, i) => el("text", { x: 29 + i * 50, y: 270, "font-size": 18, "text-anchor": "middle", fill: "#0a1230", text: i + 2 }, s));
      const roll = () => {
        for (let i = 0; i < 100; i++) n[Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6)]++;
        total += 100; stop?.(); const from = [...shown], max = Math.max(...n);
        stop = tween(0, 1, 900, (p) => bars.forEach((b, i) => { shown[i] = from[i] + ((n[i] / max) * 222 - from[i]) * p; const h = Math.max(6, shown[i]); b.setAttribute("height", h); b.setAttribute("y", 244 - h); }));
        out.textContent = `${total} rolls. A total of 7 came up ${n[5]} times.`;
      };
      out.textContent = "Which total comes up most?";
      btn.addEventListener("click", roll); firstView(lab, () => { if (!total) roll(); });
    },
  };
  $$("[data-lab]").forEach((lab) => LABS[lab.dataset.lab](lab));

  /* ---------- practice question ---------- */
  {
    const quiz = $("[data-quiz]"), tabs = $$(".quiz__tabs button", quiz), qs = $$(".q", quiz), side = $(".quiz__steps", quiz), verdict = $("[data-verdict]", quiz);
    const idle = side.innerHTML;
    const show = (i) => {
      tabs.forEach((t, k) => t.setAttribute("aria-pressed", k === i));
      qs.forEach((q, k) => { q.hidden = k !== i; $$(".q__opts button", q).forEach((b) => { b.disabled = false; b.className = ""; }); });
      side.innerHTML = idle; verdict.textContent = "The working";
      if (motion) gsap.fromTo([$("h3", qs[i]), ...$$(".q__opts button", qs[i])], { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" });
    };
    tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
    qs.forEach((q) => {
      const opts = $$(".q__opts button", q), right = +q.dataset.answer;
      opts.forEach((b, i) => b.addEventListener("click", () => {
        opts.forEach((o) => { o.disabled = true; });
        opts[right].classList.add("is-right"); if (i !== right) b.classList.add("is-wrong");
        verdict.textContent = i === right ? "Correct. Here is why" : "Not this time. Look at the steps";
        const ol = $("ol", q).cloneNode(true); ol.hidden = false; side.replaceChildren(ol);
        if (motion) {
          gsap.from(ol.children, { y: 30, opacity: 0, duration: 0.8, stagger: 0.28, ease: "power3.out" });
          if (i !== right) gsap.fromTo(b, { x: -7 }, { x: 0, duration: 0.7, ease: "elastic.out(1.4,.25)", clearProps: "transform" });
        }
      }));
    });
  }

  /* ---------- questions ---------- */
  $$(".acc__item").forEach((item) => {
    const b = $("button", item);
    b.addEventListener("click", () => {
      const open = item.classList.toggle("is-open"); b.setAttribute("aria-expanded", open);
      $$(".acc__item.is-open").forEach((o) => { if (o !== item) { o.classList.remove("is-open"); $("button", o).setAttribute("aria-expanded", "false"); } });
    });
  });

  /* ---------- join form: writes the message, the visitor sends it ---------- */
  {
    const form = $("[data-form]"), note = $("[data-note]");
    const check = (f) => {
      const bad = !f.value.trim(), err = $("#e-" + f.name); err.hidden = !bad;
      bad ? (f.setAttribute("aria-invalid", "true"), f.setAttribute("aria-describedby", err.id)) : (f.removeAttribute("aria-invalid"), f.removeAttribute("aria-describedby"));
      return !bad;
    };
    const need = [form.elements.name, form.elements.grade];
    need.forEach((f) => ["input", "change"].forEach((ev) => f.addEventListener(ev, () => { if (f.hasAttribute("aria-invalid")) check(f); })));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = need.filter((f) => !check(f)); if (bad.length) return bad[0].focus();
      const v = (n) => form.elements[n].value.trim(), sms = e.submitter?.dataset.via === "sms";
      const text = `Hello Sajid, I would like to join a maths class at Elite Education.\nStudent: ${v("name")}\nGrade: ${v("grade").replace("Grade ", "")}` + (v("msg") ? `\nTopics that feel hard: ${v("msg")}` : "");
      note.textContent = `Your message is ready in ${sms ? "SMS" : "WhatsApp"}. Press send there to finish.`;
      if (sms) location.href = `sms:+${PHONE}?&body=${encodeURIComponent(text)}`;
      else window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }
})();
