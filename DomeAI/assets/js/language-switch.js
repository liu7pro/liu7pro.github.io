(() => {
  "use strict";

  const currentScript = document.currentScript;
  const siteBase = currentScript?.getAttribute("data-site-root") || "/";
  const languageKey = "domeos-language";
  const path = window.location.pathname;
  const relativePath = path.startsWith(siteBase) ? path.slice(siteBase.length) : "";
  const isEnglishPath = relativePath === "en" || relativePath.startsWith("en/");
  const currentLanguage = isEnglishPath ? "en" : "zh";

  function routeFor(language) {
    if (!path.startsWith(siteBase)) return null;
    if (language === "en") return isEnglishPath ? path : `${siteBase}en/${relativePath}`;
    if (!isEnglishPath) return path;
    return `${siteBase}${relativePath === "en" ? "" : relativePath.slice(3)}`;
  }

  function detectLanguage() {
    try {
      const saved = window.localStorage.getItem(languageKey);
      if (saved === "en" || saved === "zh") return saved;
    } catch (_) {}
    const systemLanguage = navigator.languages?.[0] || navigator.language || "zh-CN";
    return /^en(?:-|$)/i.test(systemLanguage) ? "en" : "zh";
  }

  const preferredLanguage = detectLanguage();
  if (preferredLanguage !== currentLanguage) {
    const destination = routeFor(preferredLanguage);
    if (destination && destination !== path) {
      window.location.replace(destination + window.location.search + window.location.hash);
      return;
    }
  }

  const style = document.createElement("style");
  style.textContent = `
    .language-toggle {
      display: inline-flex; flex: 0 0 auto; align-items: center; gap: 2px;
      height: 28px; padding: 2px; border: 1px solid var(--border-strong, rgba(255,255,255,.18));
      border-radius: 999px; background: rgba(255,255,255,.07);
      -webkit-backdrop-filter: blur(14px) saturate(150%); backdrop-filter: blur(14px) saturate(150%);
    }
    .language-toggle a {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 28px; height: 22px; padding: 0 7px; border-radius: 999px;
      color: var(--muted, rgba(255,255,255,.7)); font-family: inherit;
      font-size: 10px; font-weight: 700; line-height: 1;
      text-decoration: none; transition: color .18s ease, background .18s ease, box-shadow .18s ease;
    }
    .language-toggle a:hover { color: var(--text, #fff); background: rgba(255,255,255,.1); }
    .language-toggle a[aria-current="page"] {
      color: var(--text, #fff); background: var(--accent-soft, rgba(255,255,255,.16));
      box-shadow: inset 0 1px 0 rgba(255,255,255,.24);
    }
    html[data-theme="light"] .language-toggle, html[data-color-mode="light"] .language-toggle { background: rgba(0,0,0,.035); }
    html[data-theme="light"] .language-toggle a:hover, html[data-color-mode="light"] .language-toggle a:hover { background: rgba(0,0,0,.06); }
    html[data-theme="light"] .language-toggle a[aria-current="page"], html[data-color-mode="light"] .language-toggle a[aria-current="page"] {
      background: var(--accent-soft, rgba(0,0,0,.08)); box-shadow: inset 0 1px 0 rgba(255,255,255,.72);
    }
    .language-toggle--floating { position: fixed; top: 12px; right: 12px; z-index: 10000; }
    @media (max-width: 720px) {
      .language-toggle { height: 26px; }
      .language-toggle a { min-width: 25px; height: 20px; padding: 0 6px; }
      .language-toggle--floating { top: 10px; right: 10px; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  function mountLanguageToggle() {
    if (document.body?.classList.contains("glass-error-page")) {
      const errorPage = `${siteBase}${currentLanguage === "en" ? "en/" : ""}404.html`;
      if (path !== errorPage) {
        window.location.replace(errorPage);
        return;
      }
    }

    const actions = document.querySelector(".nav-actions");
    if (actions?.querySelector(".language-toggle")) return;

    const group = document.createElement("div");
    group.className = "language-toggle";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", currentLanguage === "en" ? "Language" : "语言");
    [["en", "EN"], ["zh", "zh"]].forEach(([language, label]) => {
      const link = document.createElement("a");
      link.href = routeFor(language) || path;
      link.textContent = label;
      link.setAttribute("aria-label", language === "en" ? "Switch to English" : "切换到中文");
      if (language === currentLanguage) link.setAttribute("aria-current", "page");
      link.addEventListener("click", (event) => {
        try { window.localStorage.setItem(languageKey, language); } catch (_) {}
        if (language === currentLanguage) event.preventDefault();
      });
      group.appendChild(link);
    });

    if (!actions) group.classList.add("language-toggle--floating");
    const themeToggle = actions?.querySelector(".theme-toggle");
    if (actions && themeToggle) actions.insertBefore(group, themeToggle);
    else if (actions) actions.insertBefore(group, actions.firstChild);
    else (document.body || document.documentElement).appendChild(group);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountLanguageToggle, { once: true });
  } else {
    mountLanguageToggle();
  }
})();
