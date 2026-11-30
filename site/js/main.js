/* picked_ash —— 普通脚本，不用模块，双击 index.html 也能跑。 */
(function () {
  "use strict";

  var D = window.SITE_DATA;

  /* ---------- 小工具 ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function el(tag, attrs, kids) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (typeof v === "function") { node.addEventListener(k.replace(/^on/, ""), v); return; }
      if (k === "text") node.textContent = v;
      else if (k === "html") node.innerHTML = v;
      else if (k === "class") node.className = v;
      else node.setAttribute(k, String(v));
    });
    (kids || []).forEach(function (kid) {
      if (kid === null || kid === undefined || kid === false) return;
      node.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    });
    return node;
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ICONS = {
    home: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M8 2.4 2.7 6.9v6.5h3.6V9.8h3.4v3.6h3.6V6.9Z"/></svg>',
    bars: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M3 4.5h10M3 8h7M3 11.5h10"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.6" y="2.6" width="4.6" height="4.6" rx="1"/><rect x="8.8" y="2.6" width="4.6" height="4.6" rx="1"/><rect x="2.6" y="8.8" width="4.6" height="4.6" rx="1"/><rect x="8.8" y="8.8" width="4.6" height="4.6" rx="1"/></svg>',
    ring: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="5.4"/><circle cx="8" cy="8" r="2"/></svg>',
    dots: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3.6" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.4" cy="8" r="1.2"/></svg>'
  };

  /* ---------- 主题：存储不可用也不炸 ---------- */

  var THEME_KEY = "picked_ash.theme";
  var storeUsable = (function () {
    try {
      window.localStorage.setItem("__t", "1");
      window.localStorage.removeItem("__t");
      return true;
    } catch (e) { return false; }
  })();

  function readTheme() {
    try { return window.localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function saveTheme(v) {
    if (!storeUsable) return;
    try { window.localStorage.setItem(THEME_KEY, v); } catch (e) { /* 满了或被禁用，忽略 */ }
  }

  var theme = readTheme();
  if (theme !== "dark" && theme !== "light") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var themeBtn = $("#themeBtn");
  var themeBtnDrawer = $("#themeBtnDrawer");

  function applyTheme(next, persist) {
    theme = next;
    document.documentElement.setAttribute("data-theme", next);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", next === "dark" ? "#060b13" : "#f1f9ff");
    if (themeBtn) themeBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    $$("[data-theme-word]").forEach(function (n) { n.textContent = next === "dark" ? "深色" : "浅色"; });
    if (persist) saveTheme(next);
  }

  function paint(next, persist) {
    // 切换时走一次 View Transition，让黑到白有个过程；不支持或不记忆的场合直接切
    var wantsFade = persist &&
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!wantsFade) {
      applyTheme(next, persist);
      return;
    }

    // 从按钮那一块扩开一个圆，把新主题「揭开」，避免整页闪成灰
    var box = (themeBtn || document.documentElement).getBoundingClientRect();
    var cx = box.left + box.width / 2;
    var cy = box.top + box.height / 2;
    var far = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 60;
    var rootStyle = document.documentElement.style;
    rootStyle.setProperty("--vt-x", cx + "px");
    rootStyle.setProperty("--vt-y", cy + "px");
    rootStyle.setProperty("--vt-r", Math.round(far) + "px");

    document.startViewTransition(function () { applyTheme(next, persist); });
  }

  paint(theme, false);

  function toggleTheme() { paint(theme === "dark" ? "light" : "dark", true); }
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  if (themeBtnDrawer) themeBtnDrawer.addEventListener("click", toggleTheme);

  /* ---------- 渲染：联系方式 / 技能 / 项目 / 沉迷 / 导航 ---------- */

  var contacts = $("#coverContacts");
  if (contacts) {
    D.contacts.forEach(function (c) {
      contacts.appendChild(
        el("li", {}, [
          el("a", { class: "contact", href: c.href, rel: /^https?:/.test(c.href) ? "noopener noreferrer" : null, target: /^https?:/.test(c.href) ? "_blank" : null }, [
            el("span", { class: "mono", text: c.label }),
            el("span", { text: c.value })
          ])
        ])
      );
    });
  }

  var skillList = $("#skillList");
  if (skillList && D.skills) {
    D.skills.forEach(function (s) {
      var level = el("span", { class: "skill__level", "aria-hidden": "true" });
      for (var i = 1; i <= 5; i++) level.appendChild(el("i", { class: i <= s.level ? "on" : "" }));
      skillList.appendChild(
        el("li", { class: "skill" }, [
          el("p", { class: "skill__group", text: s.group }),
          el("p", { class: "skill__note", text: s.note }),
          el("span", { class: "sr-only", text: "自评 " + s.level + " / 5" }),
          level
        ])
      );
    });
  }

  var nowList = $("#nowList");
  if (nowList && D.now) {
    D.now.forEach(function (n) {
      nowList.appendChild(
        el("li", { class: "now__item" }, [
          el("p", { class: "now__kind", text: n.kind }),
          el("p", { class: "now__title", text: n.title }),
          el("p", { class: "now__note", text: n.note })
        ])
      );
    });
  }

  /* 导航：索引 + 抽屉，同一份数据 */
  var indexList = $("#indexList");
  var drawerNav = $("#drawerNav");
  var indexCount = $("#indexCount");

  D.nav.forEach(function (item, i) {
    var num = String(i + 1).padStart(2, "0");

    if (indexList) {
      var inner = el("span", { class: "idx__inner" }, [
        el("span", { class: "idx__num", text: num }),
        el("span", { class: "idx__word", text: item.word }),
        el("span", { class: "idx__mark", "aria-hidden": "true", html: ICONS[item.icon] || ICONS.ring }),
        el("span", { class: "idx__note", "aria-hidden": "true", text: item.desc || "" })
      ]);
      var link = el("a", { class: "idx__link", href: "#/" + item.key, "data-target": item.key }, [inner]);
      indexList.appendChild(el("li", { class: "idx" }, [link]));
    }

    if (drawerNav) {
      drawerNav.appendChild(
        el("a", { class: "drawer__link", href: "#/" + item.key, "data-nav": item.key }, [
          el("span", { class: "mono", text: num }),
          el("span", { text: item.word }),
          el("span", { class: "mono", text: item.note })
        ])
      );
    }
  });

  if (indexCount) indexCount.textContent = String(D.nav.length).padStart(2, "0");

  /* ---------- 项目：卡片 + 分类筛选 ---------- */

  var CATS = [];
  D.projects.forEach(function (p) {
    if (CATS.indexOf(p.category) === -1) CATS.push(p.category);
  });

  var activeCat = "全部";
  var grid = $("#projectGrid");
  var counter = $("#counter");
  var filters = $("#filters");

  function projectCard(p, i) {
    var card = el("article", { class: "card" });

    if (p.media && p.media.length) {
      var media = el("div", { class: "card__media" + (p.media.length > 1 ? " card__media--duo" : "") });
      p.media.forEach(function (m) {
        media.appendChild(el("img", { src: m.src, alt: m.alt, loading: "lazy", decoding: "async" }));
      });
      card.appendChild(media);
    } else {
      card.appendChild(el("div", { class: "card__poster", "aria-hidden": "true", text: "no image" }));
    }

    var tags = el("div", { class: "card__tags" }, [
      el("span", { class: "tag-chip", text: p.category })
    ]);
    if (p.demo) tags.appendChild(el("span", { class: "tag-chip tag-chip--demo", text: "演示" }));

    var body = el("div", { class: "card__body" }, [
      el("div", { class: "card__top" }, [
        tags,
        el("span", { class: "card__idx", text: String(i + 1).padStart(2, "0") })
      ])
    ]);

    var cap = (p.media || []).filter(function (m) { return m.caption; })[0];
    if (cap) body.appendChild(el("p", { class: "card__cap", text: cap.caption }));

    body.appendChild(el("h3", { class: "card__title", text: p.name }));
    body.appendChild(el("p", { class: "card__text", text: p.summary }));

    var foot = el("div", { class: "card__foot" });
    if (p.link) {
      foot.appendChild(
        el("a", { class: "card__link", href: p.link, target: "_blank", rel: "noopener noreferrer" }, [
          document.createTextNode(p.linkText || "打开"),
          el("span", { html: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M6 4h6v6"/></svg>' })
        ])
      );
    } else {
      foot.appendChild(el("span", { class: "card__none", text: "暂无链接" }));
    }
    body.appendChild(foot);

    card.appendChild(body);
    return card;
  }

  function paintProjects() {
    if (!grid) return;
    var shown = activeCat === "全部"
      ? D.projects
      : D.projects.filter(function (p) { return p.category === activeCat; });

    grid.textContent = "";
    shown.forEach(function (p, i) { grid.appendChild(projectCard(p, i)); });

    if (counter) counter.textContent = shown.length + " / " + D.projects.length;
  }

  /* 分类写进地址：/#/projects?cat=AI智能，刷新和分享都能还原。非法值一律退回「全部」。 */
  function catFromHash() {
    var m = /[?&]cat=([^&]*)/.exec(window.location.hash);
    if (!m) return "全部";
    var raw;
    try { raw = decodeURIComponent(m[1]); } catch (e) { return "全部"; }
    return CATS.indexOf(raw) !== -1 ? raw : "全部";
  }

  function markFilters() {
    if (!filters) return;
    $$(".filter", filters).forEach(function (b) {
      b.setAttribute("aria-pressed", b.textContent === activeCat ? "true" : "false");
    });
  }

  /* updateUrl 为真时把当前分类写回 hash；用 replaceState 不新增历史记录，也不触发 hashchange */
  function setCat(cat, updateUrl) {
    activeCat = CATS.indexOf(cat) !== -1 ? cat : "全部";
    markFilters();
    paintProjects();
    if (!updateUrl) return;
    var next = activeCat === "全部"
      ? "#/projects"
      : "#/projects?cat=" + encodeURIComponent(activeCat);
    if (window.location.hash === next) return;
    try {
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", next);
      else window.location.hash = next;
    } catch (e) {
      /* 个别环境（如 file:// 的某些浏览器）不允许 replaceState，退回普通跳转 */
      window.location.hash = next;
    }
  }

  if (filters) {
    ["全部"].concat(CATS).forEach(function (cat) {
      filters.appendChild(
        el("button", {
          class: "filter",
          type: "button",
          "aria-pressed": cat === activeCat ? "true" : "false",
          text: cat,
          onclick: function () { setCat(cat, true); }
        })
      );
    });
  }

  setCat(catFromHash(), false);

  /* ---------- 路由 ---------- */

  var KEYS = D.nav.map(function (n) { return n.key; });
  var views = $$("[data-view]");
  var TITLES = {
    home: "picked_ash",
    skills: "技能展示 · picked_ash",
    projects: "项目展示 · picked_ash",
    now: "正在沉迷于… · picked_ash",
    more: "更多 · picked_ash"
  };

  views.forEach(function (v) { v.setAttribute("tabindex", "-1"); });

  function keyFromHash() {
    var raw = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    return KEYS.indexOf(raw) !== -1 ? raw : "home";
  }

  function markNav(key) {
    $$("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === key) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $$(".idx__link").forEach(function (a) {
      if (a.getAttribute("data-target") === key) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function showView(key, animate) {
    var target = document.getElementById("view-" + key);
    if (!target) return;

    views.forEach(function (v) { v.hidden = v !== target; });

    if (animate && !reduced) {
      target.classList.remove("is-enter");
      void target.offsetWidth;
      target.classList.add("is-enter");
      window.setTimeout(function () { target.classList.remove("is-enter"); }, 1000);
    }

    window.scrollTo(0, 0);
    markNav(key);
    document.title = TITLES[key] || TITLES.home;
  }

  window.addEventListener("hashchange", function () {
    showView(keyFromHash(), true);
    /* 前进/后退或从别的页跳回项目页时，分类跟着地址走 */
    setCat(catFromHash(), false);
  });

  /* ---------- 滑到索引 ---------- */

  function goIndex() {
    var box = document.getElementById("index");
    if (!box) return;
    box.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    window.setTimeout(function () {
      var first = $(".idx__link");
      if (first) first.focus({ preventScroll: true });
    }, reduced ? 0 : 520);
  }

  $$("[data-goto-index]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      goIndex();
    });
  });

  /* ---------- 索引：悬停时文字的位移量 ---------- */

  var idxLinks = $$(".idx__link");
  var idxInners = $$(".idx__inner");

  function measureShifts() {
    var list = indexList;
    if (!list || !idxInners.length) return;
    var listBox = list.getBoundingClientRect();
    idxInners.forEach(function (a) {
      a.style.setProperty("--shift", "0px");
      var box = a.getBoundingClientRect();
      var shift = Math.max(0, Math.round(box.left - listBox.left));
      a.style.setProperty("--shift", shift + "px");
    });
  }

  measureShifts();
  window.addEventListener("resize", measureShifts);
  window.addEventListener("load", measureShifts);

  /* ---------- 点击索引：上下扩展铺满，再换页 ---------- */

  var wipe = $("#wipe");
  var wipeWord = $("#wipeWord");
  var busy = false;

  function expandTo(key, link) {
    if (!wipe || busy) return;
    busy = true;

    if (reduced) {
      window.location.hash = "#/" + key;
      busy = false;
      return;
    }

    var box = link.getBoundingClientRect();
    var navItem = D.nav.filter(function (n) { return n.key === key; })[0];

    wipe.style.transition = "none";
    wipe.style.top = Math.round(box.top) + "px";
    wipe.style.height = Math.round(box.height) + "px";
    wipe.style.borderRadius = "22px";
    if (wipeWord) wipeWord.textContent = navItem ? navItem.word : "";
    wipe.classList.remove("is-out");
    wipe.classList.add("is-on");
    void wipe.offsetWidth;
    wipe.style.transition = "";

    window.requestAnimationFrame(function () {
      wipe.style.top = "0px";
      wipe.style.height = window.innerHeight + "px";
      wipe.style.borderRadius = "0px";
    });

    window.setTimeout(function () {
      if (window.location.hash === "#/" + key) showView(key, true);
      else window.location.hash = "#/" + key;
    }, 330);

    window.setTimeout(function () { wipe.classList.add("is-out"); }, 620);

    window.setTimeout(function () {
      wipe.style.transition = "none";
      wipe.classList.remove("is-on", "is-out");
      wipe.style.top = "0px";
      wipe.style.height = "0px";
      wipe.style.borderRadius = "22px";
      void wipe.offsetWidth;
      wipe.style.transition = "";
      busy = false;
    }, 980);
  }

  idxLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      expandTo(link.getAttribute("data-target"), link);
    });
  });

  /* ---------- 抽屉 ---------- */

  var drawer = $("#drawer");
  var menuBtn = $("#menuBtn");
  var lastFocus = null;

  function lock(on) {
    if (on) {
      var gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = gap > 0 ? gap + "px" : "";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
    }
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.hidden = false;
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    lock(true);
    window.requestAnimationFrame(function () {
      drawer.classList.add("is-open");
      var first = $(".drawer__link", drawer);
      if (first) first.focus({ preventScroll: true });
    });
  }

  function closeDrawer(restore) {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    lock(false);
    window.setTimeout(function () {
      if (!drawer.classList.contains("is-open")) drawer.hidden = true;
    }, 560);
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  if (menuBtn) menuBtn.addEventListener("click", openDrawer);
  $$("[data-close]").forEach(function (n) {
    n.addEventListener("click", function () { closeDrawer(true); });
  });
  $$(".drawer__link").forEach(function (a) {
    a.addEventListener("click", function () { closeDrawer(false); });
  });

  /* ---------- 键盘 ---------- */

  function trapTab(e, box) {
    if (e.key !== "Tab" || !box) return;
    var items = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', box)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (drawer && !drawer.hidden) closeDrawer(true);
      return;
    }
    if (drawer && !drawer.hidden) trapTab(e, drawer);
  });

  /* ---------- 初始 ---------- */

  showView(keyFromHash(), true);
})();