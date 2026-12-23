// Homyx site: language, header, menu, reveal-on-scroll, 3D tilt, phone carousel.
(() => {
  const html = document.documentElement;
  const q = new URLSearchParams(location.search).get("lang");
  const saved = localStorage.getItem("homyx-site-lang");
  const lang = q === "en" || q === "el" ? q : saved === "en" || saved === "el" ? saved : "el";
  const setLang = (l) => {
    html.lang = l; localStorage.setItem("homyx-site-lang", l);
    const t = document.querySelector(`[data-title-${l}]`);
    if (t) document.title = t.getAttribute(`data-title-${l}`);
    // Microsoft Store page in the visitor's language
    const store = "https://apps.microsoft.com/detail/9p6ts5g2nhdv" + (l === "en" ? "?hl=en-US&gl=US" : "?hl=el-GR&gl=GR");
    document.querySelectorAll("[data-store]").forEach((a) => { if (!a.hasAttribute("data-android")) a.href = store; });
  };
  setLang(lang);
  document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", () => setLang(html.lang === "el" ? "en" : "el")));

  // header
  const head = document.querySelector("[data-head]");
  const onScroll = () => head && head.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const nav = document.querySelector("[data-nav]"), menu = document.querySelector("[data-menu]");
  menu?.addEventListener("click", () => { const o = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(o)); });
  nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menu?.setAttribute("aria-expanded", "false"); }));

  // ticker: duplicate for a seamless loop
  const tk = document.querySelector("[data-ticker]"); if (tk) tk.innerHTML += tk.innerHTML;

  // reveal
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // 3D tilt cards
  if (!reduce && fine) document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateZ(0)`;
      el.style.setProperty("--gx", `${x * 100}%`); el.style.setProperty("--gy", `${y * 100}%`);
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  // phones: tabs rotate the carousel; the stage follows the pointer
  const phones = [...document.querySelectorAll("[data-phones] .phone")];
  const tabs = [...document.querySelectorAll("[data-phone-tabs] button")];
  const slots = ["p1", "p2", "p3", "p4", "p5"];
  const order = phones.map((p) => p.querySelector("img").getAttribute("src").replace(/^img\/|\.webp$/g, ""));
  const show = (name) => {
    const i = order.indexOf(name); if (i < 0) return;
    phones.forEach((p, k) => { p.classList.remove(...slots); p.classList.add(slots[(k - i + 2 + 5) % 5]); });
    tabs.forEach((b) => b.classList.toggle("on", b.dataset.show === name));
  };
  tabs.forEach((b) => b.addEventListener("click", () => { show(b.dataset.show); auto && clearInterval(auto); }));
  phones.forEach((p, k) => p.addEventListener("click", () => show(order[k])));
  show("phone-home");
  let auto = !reduce && setInterval(() => {
    const cur = tabs.findIndex((b) => b.classList.contains("on"));
    show(tabs[(cur + 1) % tabs.length].dataset.show);
  }, 3800);
  const stage = document.querySelector("[data-stage]"), rig = document.querySelector("[data-phones]");
  if (stage && rig && !reduce && fine) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      rig.style.transform = `rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 8}deg)`;
    });
    stage.addEventListener("pointerleave", () => { rig.style.transform = ""; });
  }

  // desktop window straightens as it scrolls into view
  const win = document.querySelector("[data-window]");
  if (win && !reduce) {
    const upd = () => {
      const r = win.getBoundingClientRect(), k = Math.min(1, Math.max(0, 1 - (r.top - innerHeight * 0.15) / (innerHeight * 0.75)));
      win.style.transform = `rotateX(${14 * (1 - k)}deg) scale(${0.94 + 0.06 * k})`;
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }
})();

// v2: scroll progress, count-up stats, interactive mini list, window tabs
(() => {
  const bar = document.querySelector("[data-progress]");
  if (bar) {
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduce || to === 0) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suf : ""); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => co.observe(el));
  document.querySelectorAll("[data-mini] > div").forEach((row) => {
    row.setAttribute("role", "checkbox"); row.tabIndex = 0;
    const sync = () => row.setAttribute("aria-checked", String(row.classList.contains("ok")));
    const toggle = () => { row.classList.toggle("ok"); sync(); };
    row.addEventListener("click", toggle);
    row.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } });
    sync();
  });
  const img = document.querySelector("[data-win-img]"), wt = [...document.querySelectorAll("[data-win-tabs] button")];
  wt.forEach((b) => b.addEventListener("click", () => {
    wt.forEach((x) => x.classList.toggle("on", x === b));
    img.style.opacity = "0";
    setTimeout(() => { img.src = b.dataset.src; img.onload = () => { img.style.opacity = "1"; }; }, 180);
  }));
})();

// v3: install tabs, OS-aware download, mobile sticky download button
(() => {
  const tabs = [...document.querySelectorAll("[data-install]")];
  const panels = [...document.querySelectorAll("[data-install-panel]")];
  const pick = (os) => {
    tabs.forEach((b) => { const on = b.dataset.install === os; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
    panels.forEach((p) => { p.hidden = p.dataset.installPanel !== os; });
  };
  tabs.forEach((b) => b.addEventListener("click", () => pick(b.dataset.install)));

  const ua = navigator.userAgent;
  const os = /android/i.test(ua) ? "android" : /windows/i.test(ua) ? "windows" : null;
  if (os) {
    pick(os);
    const card = document.querySelector(`.dl-card[data-os="${os}"]`);
    if (card) { card.classList.add("mine"); card.parentElement.prepend(card); }
  }

  // Android visitors: the app is not on Google Play yet, so the sticky button points to the download section.
  const stickyBtn = document.querySelector("[data-mdl]");
  if (stickyBtn && os === "android") {
    stickyBtn.setAttribute("data-android", "");
    stickyBtn.href = "#download"; stickyBtn.removeAttribute("target");
    stickyBtn.querySelector("svg use")?.setAttribute("href", "#i-android");
    const tx = stickyBtn.querySelector("[data-mdl-text]");
    if (tx) tx.innerHTML = '<span data-l="el">Android: έρχεται σύντομα</span><span data-l="en">Android: coming soon</span>';
  }

  const mdl = document.querySelector("[data-mdl]"), hero = document.querySelector(".hero"), dl = document.getElementById("download");
  if (mdl && hero && dl && "IntersectionObserver" in window) {
    let heroVis = true, dlVis = false;
    const upd = () => mdl.classList.toggle("show", !heroVis && !dlVis);
    new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(([e]) => { dlVis = e.isIntersecting; upd(); }).observe(dl);
  }
})();
