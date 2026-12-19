/* ==========================================================================
   DomeOS Kit — 统一交互层
   1) 子站顶栏注入「返回主站」入口
   2) 页脚注入多语言切换器（中文 / English / 日本語 / 한국어 / Español /
      Français / Deutsch / Русский / 繁體中文）
   3) 语言偏好记忆（仅在用户主动选择后生效，不做自动跳转）
   4) 渐进增强的入场动效
   ========================================================================== */
(function () {
  "use strict";

  var LANGS = [
    { code: "zh", dir: "", label: "简体中文", html: "zh-CN" },
    { code: "en", dir: "en", label: "English", html: "en" },
    { code: "ja", dir: "ja", label: "日本語", html: "ja" },
    { code: "ko", dir: "ko", label: "한국어", html: "ko" },
    { code: "es", dir: "es", label: "Español", html: "es" },
    { code: "fr", dir: "fr", label: "Français", html: "fr" },
    { code: "de", dir: "de", label: "Deutsch", html: "de" },
    { code: "ru", dir: "ru", label: "Русский", html: "ru" },
    { code: "zh-TW", dir: "zh-TW", label: "繁體中文", html: "zh-TW" }
  ];

  var HUB_LABELS = {
    "zh": "DomeOS 主站",
    "en": "DomeOS Home",
    "ja": "DomeOS ホーム",
    "ko": "DomeOS 홈",
    "es": "Inicio DomeOS",
    "fr": "Accueil DomeOS",
    "de": "DomeOS-Start",
    "ru": "Главная DomeOS",
    "zh-TW": "DomeOS 主站"
  };

  var LANG_LABELS = {
    "zh": "语言",
    "en": "Language",
    "ja": "言語",
    "ko": "언어",
    "es": "Idioma",
    "fr": "Langue",
    "de": "Sprache",
    "ru": "Язык",
    "zh-TW": "語言"
  };

  var STORE_KEY = "domeos-language";
  var HUB_ORIGIN = "https://liu7pro.github.io";

  var script = document.currentScript;
  var siteRoot = (script && script.getAttribute("data-site-root")) || "/";
  if (siteRoot.charAt(0) !== "/") siteRoot = "/" + siteRoot;
  if (siteRoot.charAt(siteRoot.length - 1) !== "/") siteRoot += "/";

  var path = window.location.pathname;
  var rel = path.indexOf(siteRoot) === 0 ? path.slice(siteRoot.length) : path.replace(/^\//, "");
  var currentLang = "zh";
  var rest = rel;

  for (var i = 0; i < LANGS.length; i++) {
    var d = LANGS[i].dir;
    if (d && (rel === d || rel.indexOf(d + "/") === 0)) {
      currentLang = LANGS[i].code;
      rest = rel.slice(d.length).replace(/^\//, "");
      break;
    }
  }

  var isErrorPage =
    /(^|\/)404\.html$/.test(path) ||
    (document.body && (document.body.hasAttribute("data-kit-error") ||
      document.body.classList.contains("glass-error-page")));

  if (isErrorPage || !rest) rest = "index.html";

  function langOf(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }

  function urlFor(code) {
    var l = langOf(code);
    return siteRoot + (l.dir ? l.dir + "/" : "") + rest;
  }

  function hubUrl() {
    var l = langOf(currentLang);
    return HUB_ORIGIN + "/" + (l.dir ? l.dir + "/" : "");
  }

  function isHubSite() {
    return siteRoot === "/";
  }

  /* ---------------- 语言偏好 ---------------- */
  function saveLang(code) {
    try { window.localStorage.setItem(STORE_KEY, code); } catch (e) {}
  }

  function maybeRedirect() {
    if (isErrorPage) return;
    var saved = null;
    try { saved = window.localStorage.getItem(STORE_KEY); } catch (e) {}
    if (!saved || saved === currentLang) return;
    if (!langOf(saved) || langOf(saved).code !== saved) return;
    var target = urlFor(saved);
    if (target && target !== path) {
      window.location.replace(target + window.location.search + window.location.hash);
    }
  }

  /* ---------------- 返回主站 ---------------- */
  function mountHubLink() {
    if (isHubSite()) return;
    if (document.querySelector(".kit-hub")) return;

    var host =
      document.querySelector(".site-header .nav-inner") ||
      document.querySelector(".site-header .nav.glass") ||
      document.querySelector("header.nav .nav-inner") ||
      document.querySelector("header .nav-inner");

    var a = document.createElement("a");
    a.className = "kit-hub";
    a.href = hubUrl();
    a.setAttribute("aria-label", HUB_LABELS[currentLang] || HUB_LABELS.en);
    a.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10.5V19a1 1 0 0 0 1 1H10v-5h4v5h2.5a1 1 0 0 0 1-1v-8.5"/></svg>' +
      "<span>" + (HUB_LABELS[currentLang] || HUB_LABELS.en) + "</span>";

    if (!host) {
      a.classList.add("kit-hub--floating");
      (document.body || document.documentElement).appendChild(a);
      return;
    }

    var navLinks = host.querySelector(".nav-links");
    if (navLinks) {
      navLinks.insertBefore(a, navLinks.firstChild);
      return;
    }

    var brand = host.querySelector(".brand");
    if (brand && brand.parentNode === host) host.insertBefore(a, brand);
    else host.insertBefore(a, host.firstChild);
  }

  /* ---------------- 页脚语言切换 ---------------- */
  function buildLangMenu() {
    var details = document.createElement("details");
    details.className = "kit-lang";

    var summary = document.createElement("summary");
    summary.setAttribute("aria-label", LANG_LABELS[currentLang] || LANG_LABELS.en);
    summary.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>' +
      '<path d="M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z"/></svg>' +
      "<span>" + (LANG_LABELS[currentLang] || LANG_LABELS.en) + "</span>";

    var menu = document.createElement("div");
    menu.className = "kit-lang-menu";
    menu.setAttribute("role", "menu");

    LANGS.forEach(function (l) {
      var a = document.createElement("a");
      a.href = urlFor(l.code);
      a.textContent = l.label;
      a.setAttribute("data-code", l.code);
      a.setAttribute("hreflang", l.html);
      a.setAttribute("lang", l.html);
      a.setAttribute("role", "menuitem");
      if (l.code === currentLang) a.setAttribute("aria-current", "page");
      a.addEventListener("click", function () { saveLang(l.code); });
      menu.appendChild(a);
    });

    details.appendChild(summary);
    details.appendChild(menu);

    document.addEventListener("click", function (e) {
      if (!details.contains(e.target)) details.removeAttribute("open");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") details.removeAttribute("open");
    });

    return details;
  }

  function mountLangSwitch() {
    if (document.querySelector(".kit-lang")) return;

    var menu = buildLangMenu();
    var legacy =
      document.querySelector("a.footer-lang") ||
      document.querySelector(".footer-bottom a.lang") ||
      document.querySelector("a.language-link");

    if (legacy && legacy.parentNode) {
      legacy.parentNode.replaceChild(menu, legacy);
      return;
    }

    var bottom =
      document.querySelector(".footer-bottom") ||
      document.querySelector(".site-footer .container") ||
      document.querySelector("footer");
    if (bottom) {
      bottom.insertBefore(menu, bottom.firstChild);
      return;
    }
    menu.classList.add("kit-lang--floating");
    (document.body || document.documentElement).appendChild(menu);
  }

  /* ---------------- 统一自定义光标（仅在页面没有自带光标时启用） ---------------- */
  function mountCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.querySelector(".cursor-ring, .kit-cursor-ring")) return;

    var ring = document.createElement("div");
    ring.className = "kit-cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    var dot = document.createElement("div");
    dot.className = "kit-cursor-dot";
    dot.setAttribute("aria-hidden", "true");
    (document.body || document.documentElement).appendChild(ring);
    (document.body || document.documentElement).appendChild(dot);
    document.documentElement.classList.add("kit-cursor-ready");

    var mx = -100, my = -100, rx = -100, ry = -100, shown = false, down = false;
    var hoverSel = "a, button, .btn, [role=\"button\"], summary, .card, .member, .thanks-card, .product-card, .version-card";

    document.addEventListener("mousemove", function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        shown = true;
        ring.style.opacity = "1";
        dot.style.opacity = "1";
      }
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.3;
      ry += (my - ry) * 0.3;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0) scale(" + (down ? 0.86 : 1) + ")";
      window.requestAnimationFrame(loop);
    })();

    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(hoverSel)) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(hoverSel)) ring.classList.remove("is-hover");
    });
    document.addEventListener("mousedown", function () { down = true; });
    document.addEventListener("mouseup", function () { down = false; });
    document.addEventListener("mouseleave", function () {
      ring.style.opacity = "0";
      dot.style.opacity = "0";
      shown = false;
    });
  }

  /* ---------------- 入场动效 ---------------- */
  function mountRise() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    var selector = ".card, .version-card, .product-card, .thanks-card, .member, " +
      ".section-head, .sec-head, .stat, .wide, .spec-panel, .cta-panel, .quote-panel, .compare-panel";
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));

    nodes = nodes.filter(function (el) {
      if (el.hasAttribute("data-reveal")) return false;
      if (el.classList.contains("reveal")) return false;
      if (el.classList.contains("kit-rise")) return false;
      return true;
    });

    if (!nodes.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kit-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    nodes.forEach(function (el, idx) {
      el.classList.add("kit-rise");
      el.style.transitionDelay = Math.min(idx % 6, 5) * 40 + "ms";
      io.observe(el);
    });
  }

  function init() {
    maybeRedirect();
    mountHubLink();
    mountLangSwitch();
    mountCursor();
    mountRise();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
