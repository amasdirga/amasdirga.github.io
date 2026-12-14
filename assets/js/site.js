// Small, dependency-free behaviour for the portfolio.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var ID = root.lang === "id";

  // ---- Theme toggle (initial theme is set inline in <head> to avoid a flash) ----
  var btn = document.querySelector("[data-theme-toggle]");
  function label() {
    if (btn) btn.textContent = root.dataset.theme === "dark" ? (ID ? "Terang" : "Light") : (ID ? "Gelap" : "Dark");
  }
  if (btn) {
    label();
    btn.addEventListener("click", function () {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
      label();
    });
  }

  // ---- Reveal on scroll ----
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- ERP ledger filter ----
  var filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    var rows = document.querySelectorAll("[data-platform]");
    var countEl = document.querySelector("[data-count]");
    filters.forEach(function (f) {
      var key = f.dataset.filter;
      var n = key === "all" ? rows.length : document.querySelectorAll('[data-platform~="' + key + '"]').length;
      var c = f.querySelector(".c");
      if (c) c.textContent = n;
      f.addEventListener("click", function () {
        filters.forEach(function (o) { o.setAttribute("aria-pressed", String(o === f)); });
        var shown = 0;
        rows.forEach(function (r) {
          var on = key === "all" || r.dataset.platform.split(" ").indexOf(key) > -1;
          r.hidden = !on;
          if (on) shown++;
        });
        if (countEl) countEl.textContent = shown;
      });
    });
  }

  // ---- ERP timeline (built from the ledger rows) ----
  var gantt = document.querySelector("[data-gantt]");
  if (gantt) {
    var src = Array.prototype.slice.call(document.querySelectorAll("[data-start]")).reverse();
    function m(v) { var a = v.split("-"); return (+a[0]) * 12 + (+a[1]) - 1; }
    var lo = m("2018-01"), hi = m("2027-01"), span = hi - lo;
    for (var y = 2018; y <= 2026; y++) {
      var g = document.createElement("div");
      g.className = "g-year";
      g.style.left = ((m(y + "-01") - lo) / span * 100) + "%";
      g.innerHTML = "<span>" + y + "</span>";
      gantt.appendChild(g);
    }
    src.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "g-row";
      var bar = document.createElement("div");
      bar.className = "g-bar " + r.dataset.platform;
      var a = m(r.dataset.start), b = m(r.dataset.end) + 1;
      bar.style.left = ((a - lo) / span * 100) + "%";
      bar.style.width = ((b - a) / span * 100) + "%";
      row.appendChild(bar);
      gantt.appendChild(row);
    });
    var lg = document.createElement("div");
    lg.className = "g-legend";
    lg.innerHTML = [["mcframe", "mcframe"], ["cronos", "Cronos"], ["bi", "BI & IoT"], ["idempiere", ID ? "iDempiere dan kustom" : "iDempiere and custom"]]
      .map(function (p) { return '<span><i class="g-bar ' + p[0] + '" style="position:static;display:inline-block;width:14px;height:8px"></i>' + p[1] + "</span>"; }).join("");
    gantt.parentNode.insertBefore(lg, gantt.nextSibling);
  }

  // ---- Flow theme lab ----
  var app = document.querySelector("[data-flow-app]");
  if (app) {
    var themes = {
      edelweiss: { name: "Edelweiss", kind: "Concept accent, default", pri: "#364f3e", soft: "#e7ecd9", mark: "#e5b331", shell: "#364f3e", shellInk: "#f4f1e6", bg: "#f4f1e6", card: "#fffdf7", ink: "#1f2a22", mute: "#5f6b62", line: "#ddd8c8" },
      volt:      { name: "Volt", kind: "Concept accent", pri: "#4338ff", soft: "#e7e5ff", mark: "#c6f135", shell: "#0d0b1f", shellInk: "#eceaff", bg: "#f5f5fb", card: "#ffffff", ink: "#16142e", mute: "#5d5b78", line: "#e0dfee" },
      pulse:     { name: "Pulse", kind: "Concept accent", pri: "#b5179e", soft: "#f8e1f4", mark: "#2de2e6", shell: "#1b0b2e", shellInk: "#f4e9ff", bg: "#f8f5fa", card: "#ffffff", ink: "#24122f", mute: "#6b5a75", line: "#ebe1ef" },
      reef:      { name: "Reef", kind: "Concept accent", pri: "#0b7285", soft: "#dcf0f3", mark: "#ff8fc7", shell: "#06262c", shellInk: "#e3f6f8", bg: "#f3f8f8", card: "#ffffff", ink: "#0e2a2f", mute: "#56706f", line: "#d9e7e8" },
      graphite:  { name: "Graphite", kind: "Concept accent, neutral", pri: "#27272a", soft: "#ececee", mark: "#a1a1aa", shell: "#18181b", shellInk: "#f4f4f5", bg: "#f6f6f7", card: "#ffffff", ink: "#18181b", mute: "#62626b", line: "#e2e2e6" },
      sandstone: { name: "Sandstone", kind: "Concept accent", pri: "#5a3a2a", soft: "#f1e5dc", mark: "#2bb8a8", shell: "#5a3a2a", shellInk: "#fbf3ec", bg: "#f8f3ee", card: "#fffcf9", ink: "#2c1d15", mute: "#7a6559", line: "#e8ddd3" },
      blue:      { name: "Blue", kind: "Single-hue accent", pri: "#0f6cbd", soft: "#ebf3fc", mark: "#62acf5", shell: "#ffffff", shellInk: "#12304a", bg: "#f5f8fb", card: "#ffffff", ink: "#12304a", mute: "#4d647b", line: "#dde6ef" },
      teal:      { name: "Teal", kind: "Single-hue accent", pri: "#0e7490", soft: "#eaf8fb", mark: "#57d0f1", shell: "#ffffff", shellInk: "#0c3a47", bg: "#f4f9fa", card: "#ffffff", ink: "#0c3a47", mute: "#4d6a73", line: "#dbe9ec" },
      green:     { name: "Green", kind: "Single-hue accent", pri: "#0f864d", soft: "#e9fbf3", mark: "#56efa6", shell: "#ffffff", shellInk: "#0c3a26", bg: "#f4faf7", card: "#ffffff", ink: "#0f2e20", mute: "#4f6b5d", line: "#dbeae2" },
      purple:    { name: "Purple", kind: "Single-hue accent", pri: "#6d4cc2", soft: "#f3f1f9", mark: "#a691db", shell: "#ffffff", shellInk: "#2c1f55", bg: "#f7f6fb", card: "#ffffff", ink: "#221a3d", mute: "#625b7a", line: "#e4e0f0" },
      rose:      { name: "Rose", kind: "Single-hue accent", pri: "#be185d", soft: "#fbecf2", mark: "#ef6ca2", shell: "#ffffff", shellInk: "#4d0f2a", bg: "#fbf6f8", card: "#ffffff", ink: "#3a1024", mute: "#76596a", line: "#f0dfe7" },
      orange:    { name: "Orange", kind: "Single-hue accent", pri: "#c2570c", soft: "#fcf2eb", mark: "#f89e60", shell: "#ffffff", shellInk: "#4a2306", bg: "#fbf7f3", card: "#ffffff", ink: "#3a1f0c", mute: "#7a6352", line: "#f0e3d8" }
    };
    var grid = document.querySelector("[data-swatches]");
    var nameEl = document.querySelector("[data-theme-name]");
    var kindEl = document.querySelector("[data-theme-kind]");
    var tokEl = document.querySelector("[data-theme-tokens]");
    function apply(key) {
      var t = themes[key];
      var map = { "--f-pri": t.pri, "--f-soft": t.soft, "--f-mark": t.mark, "--f-shell": t.shell, "--f-shell-ink": t.shellInk, "--f-bg": t.bg, "--f-card": t.card, "--f-ink": t.ink, "--f-mute": t.mute, "--f-line": t.line };
      Object.keys(map).forEach(function (k) { app.style.setProperty(k, map[k]); });
      // single-hue accents use a light shell: give it a visible edge
      app.querySelector(".f-side").style.borderRight = t.shell === "#ffffff" ? "1px solid " + t.line : "0";
      if (nameEl) nameEl.textContent = t.name;
      if (kindEl) kindEl.textContent = ID ? t.kind.replace("Concept accent", "Aksen konsep").replace("Single-hue accent", "Aksen satu warna").replace("neutral", "netral") : t.kind;
      if (tokEl) {
        tokEl.innerHTML = [["primary", t.pri], ["marker", t.mark], ["shell", t.shell], ["surface", t.bg]]
          .map(function (p) { return "<dt>" + p[0] + "</dt><dd><i style=\"background:" + p[1] + "\"></i>" + p[1] + "</dd>"; }).join("");
      }
      grid.querySelectorAll(".swatch").forEach(function (s) { s.setAttribute("aria-pressed", String(s.dataset.key === key)); });
    }
    Object.keys(themes).forEach(function (key, i) {
      var t = themes[key];
      var b = document.createElement("button");
      b.type = "button";
      b.className = "swatch";
      b.dataset.key = key;
      b.style.setProperty("--a", t.pri);
      b.style.setProperty("--b", t.mark);
      b.setAttribute("aria-label", (ID ? "Tema " : "") + t.name + (ID ? "" : " theme"));
      b.title = t.name;
      b.addEventListener("click", function () { apply(key); });
      grid.appendChild(b);
    });
    apply("edelweiss");
  }
})();
