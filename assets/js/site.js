(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Scatter points for step 3 (seeded, so it looks the same every visit) ---------- */
  (function scatter() {
    var g = $(".sc-pts");
    if (!g) return;
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var gauss = function () { var u = rnd() || 1e-6, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    var ns = "http://www.w3.org/2000/svg";
    var clusters = [[96, 128, 34, 26, 34], [168, 160, 26, 20, 18]];
    clusters.forEach(function (c) {
      for (var i = 0; i < c[4]; i++) {
        var x = c[0] + gauss() * c[2], y = c[1] + gauss() * c[3];
        x = Math.max(10, Math.min(214, x)); y = Math.max(86, Math.min(212, y));
        var p = document.createElementNS(ns, "circle");
        p.setAttribute("cx", x.toFixed(1)); p.setAttribute("cy", y.toFixed(1)); p.setAttribute("r", "4.2");
        g.appendChild(p);
      }
    });
  })();

  /* ---------- Toy explainer ---------- */
  (function toy() {
    var root = $("[data-toy]");
    if (!root) return;
    var btns = $$("button", root);
    var num = $(".toy-num", root), verdict = $(".toy-verdict", root);
    var bar = $(".toy-meter span", root), list = $(".toy-reasons", root);
    var BASE = 0.02;

    function render() {
      var on = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; });
      var score = BASE + on.reduce(function (s, b) { return s + parseFloat(b.dataset.w); }, 0);
      score = Math.min(score, 0.99);
      num.textContent = score.toFixed(2);
      bar.style.width = (score * 100).toFixed(1) + "%";
      var level = score >= 0.6 ? "flag" : score >= 0.3 ? "watch" : "normal";
      root.setAttribute("data-level", level);
      verdict.textContent = level === "flag" ? "Flag for review" : level === "watch" ? "Watch" : "Looks normal";
      list.innerHTML = "";
      if (!on.length) {
        var li = document.createElement("li");
        li.className = "empty";
        li.textContent = "No unusual signals. Nothing to explain.";
        list.appendChild(li);
        return;
      }
      on.sort(function (a, b) { return parseFloat(b.dataset.w) - parseFloat(a.dataset.w); })
        .forEach(function (b) {
          var li = document.createElement("li");
          var l = document.createElement("span"); l.textContent = b.dataset.l;
          var v = document.createElement("span"); v.textContent = "+" + parseFloat(b.dataset.w).toFixed(2);
          li.appendChild(l); li.appendChild(v); list.appendChild(li);
        });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        render();
      });
    });
    render();
  })();

  /* ---------- Copy email ---------- */
  (function copy() {
    var btn = $("#copy");
    if (!btn) return;
    var addr = "RayanStriker@gmail.com";
    btn.addEventListener("click", function () {
      var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy email"; }, 1800); };
      var fail = function () { btn.textContent = addr; };
      try { navigator.clipboard.writeText(addr).then(done, fail); } catch (e) { fail(); }
    });
  })();

  /* ---------- Pipeline map: active stage ---------- */
  var mapItems = $$(".pipe-map li");
  var mapNow = $(".pipe-map-now");
  var stageNames = mapItems.map(function (li) { return li.textContent.replace(/^\d+/, "").trim(); });
  function setStage(i) {
    mapItems.forEach(function (li, k) {
      li.classList.toggle("is-on", k === i);
      li.classList.toggle("is-done", k < i);
    });
    if (mapNow) mapNow.innerHTML = "<span>" + (i + 1) + "</span>" + (i + 1) + ". " + stageNames[i];
    $$(".step").forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
  }
  setStage(0);

  function placeRail() {
    var rail = $(".pipe-rail");
    if (!rail || mapItems.length < 2) return;
    var map = $(".pipe-map");
    var a = mapItems[0].querySelector("span").getBoundingClientRect();
    var b = mapItems[mapItems.length - 1].querySelector("span").getBoundingClientRect();
    var m = map.getBoundingClientRect();
    rail.style.top = (a.top - m.top + a.height / 2) + "px";
    rail.style.height = (b.top - a.top) + "px";
    rail.style.left = (a.left - m.left + a.width / 2 - 1) + "px";
  }

  if (!hasGsap) {
    placeRail();
    return;
  }

  /* ---------- Smooth scroll + ScrollTrigger ---------- */
  gsap.registerPlugin(ScrollTrigger);
  var lenis = null;
  if (!reduce && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // In-page links
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      var target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      var offset = -(document.querySelector(".topbar").offsetHeight + 8);
      if (lenis) lenis.scrollTo(target, { offset: offset });
      else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? "auto" : "smooth" });
      if (target !== 0) { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); }
    });
  });

  /* ---------- Hero: load sequence, then the scroll reveals the explanation ---------- */
  var rows = $$(".lr"), flag = $(".lr-flag"), others = rows.filter(function (r) { return r !== flag; });
  var hint = $(".why-hint"), body = $(".why-body"), title = $(".why-title"), items = $$(".why-list li");
  var bars = $$(".why-list b");

  if (!reduce) {
    // One orchestrated load moment: the events arrive, the odd one lights up.
    gsap.set(body, { autoAlpha: 0 });
    gsap.set(hint, { autoAlpha: 0 });
    var load = gsap.timeline({ delay: 0.25 });
    load.from(rows, { autoAlpha: 0, x: -10, duration: 0.35, stagger: 0.09, ease: "power2.out" })
        .fromTo(flag, { backgroundColor: "rgba(217,58,38,0)" }, { backgroundColor: "rgba(217,58,38,0.32)", duration: 0.35, yoyo: true, repeat: 1, ease: "power1.inOut" }, "-=0.05")
        .to(hint, { autoAlpha: 1, duration: 0.4 }, "<");

    function explainTimeline() {
      var tl = gsap.timeline();
      tl.to(hint, { autoAlpha: 0, duration: 0.2 }, 0)
        .to(others, { opacity: 0.32, duration: 0.5 }, 0)
        .to(body, { autoAlpha: 1, duration: 0.3 }, 0.15)
        .from(title, { y: 8, duration: 0.3 }, 0.15)
        .from(items, { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.12 }, 0.25)
        .from(bars, { "--grow": 0, duration: 0.6, stagger: 0.12, ease: "power2.out" }, 0.3);
      return tl;
    }

    var mm = gsap.matchMedia();
    mm.add("(min-width: 961px)", function () {
      var tl = explainTimeline();
      ScrollTrigger.create({
        trigger: ".hero", start: "top top", end: "+=90%", pin: true, scrub: 0.6, animation: tl
      });
    });
    mm.add("(max-width: 960px)", function () {
      var tl = explainTimeline();
      tl.pause();
      ScrollTrigger.create({
        trigger: ".why", start: "top 78%",
        onEnter: function () { tl.play(); },
        onLeaveBack: function () { tl.reverse(); }
      });
    });
  }

  // Reading progress
  var prog = $(".progress span");
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: function (self) { prog.style.transform = "scaleX(" + self.progress.toFixed(4) + ")"; }
  });

  // Active nav link
  $$("[data-nav]").forEach(function (link) {
    var sec = document.getElementById(link.dataset.nav);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: "top 45%", end: "bottom 45%",
      onToggle: function (self) { link.classList.toggle("is-on", self.isActive); }
    });
  });

  // Pipeline stages follow the scroll
  $$(".step").forEach(function (step, i) {
    ScrollTrigger.create({
      trigger: step, start: "top 55%", end: "bottom 55%",
      onToggle: function (self) { if (self.isActive) setStage(i); }
    });
  });
  ScrollTrigger.create({
    trigger: ".steps", start: "top 55%", end: "bottom 55%",
    onUpdate: function (self) { gsap.set(".pipe-rail i", { scaleY: self.progress }); }
  });

  if (!reduce) {
    // Step 3: the cuts draw in when that stage is reached
    var cuts = $$(".sc-cuts line");
    gsap.from(cuts, {
      scale: 0, transformOrigin: "0% 0%", opacity: 0, duration: 0.5, stagger: 0.35, ease: "power2.out",
      scrollTrigger: { trigger: ".v-scatter", start: "top 70%", toggleActions: "play none none reverse" }
    });
    gsap.from(".sc-out-ring", {
      scale: 0, transformOrigin: "50% 50%", opacity: 0, duration: 0.5, delay: 1.1, ease: "back.out(2)",
      scrollTrigger: { trigger: ".v-scatter", start: "top 70%", toggleActions: "play none none reverse" }
    });
  }

  placeRail();
  ScrollTrigger.addEventListener("refresh", placeRail);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
