/*
  Language menu and automatic translation.

  - On a visitor's first visit, their browser language is applied automatically.
  - The language menu (top corner) lets them change it at any time. Their choice is remembered.
  - Translation is done by Google Translate, which is loaded only when a language other than English is active.
  - Edit the list of languages in site-config.js.
*/
(function () {
  var cfg = window.ERA_CONFIG || {};
  var LABELS = {
    es: "Español", de: "Deutsch", it: "Italiano", ja: "日本語", fr: "Français", pt: "Português",
    ar: "العربية", nl: "Nederlands", ko: "한국어", "zh-CN": "中文（简体）", ur: "اردو"
  };
  var list = (cfg.languages || []).filter(function (c) { return LABELS[c]; });
  if (!list.length) return;

  function getCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? m[1] : "";
  }
  function setCookie(name, value) {
    document.cookie = name + "=" + value + "; path=/; max-age=31536000; SameSite=Lax";
  }
  function clearCookie(name) {
    var host = location.hostname;
    document.cookie = name + "=; path=/; max-age=0";
    document.cookie = name + "=; path=/; max-age=0; domain=" + host;
    document.cookie = name + "=; path=/; max-age=0; domain=." + host;
  }

  // Pick a language from the browser's language list, in the visitor's order of preference
  function detect() {
    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    var traditional = false;   // browsers list Traditional Chinese as "zh-TW" and then plain "zh"
    for (var i = 0; i < langs.length; i++) {
      var l = String(langs[i]).toLowerCase();
      var base = l.split("-")[0];
      if (!base) continue;
      if (base === "en") return "en";
      if (base === "zh") {
        if (/-(tw|hk|mo)\b|hant/.test(l)) { traditional = true; continue; }
        if (traditional) continue;
        if (list.indexOf("zh-CN") > -1) return "zh-CN";
        continue;
      }
      for (var j = 0; j < list.length; j++) {
        if (list[j].toLowerCase() === base) return list[j];
      }
    }
    return "en";
  }

  var current = getCookie("era_lang");

  if (!current) {
    var guess = detect();
    if (guess !== "en") {
      setCookie("era_lang", guess);
      setCookie("googtrans", "/en/" + guess);
      // Reload once so the translation applies before the page is shown. Only if the cookie was saved.
      if (getCookie("era_lang") === guess) { location.reload(); return; }
    }
    current = "en";
  }
  if (current !== "en" && list.indexOf(current) === -1) current = "en";

  if (current === "en") clearCookie("googtrans");
  else setCookie("googtrans", "/en/" + current);

  function choose(code) {
    setCookie("era_lang", code);
    if (code === "en") clearCookie("googtrans"); else setCookie("googtrans", "/en/" + code);
    location.reload();
  }

  function loadGoogle() {
    var holder = document.getElementById("google_translate_element");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "google_translate_element";
      holder.setAttribute("translate", "no");
      document.body.appendChild(holder);
    }
    window.eraTranslateInit = function () {
      new window.google.translate.TranslateElement(
        { pageLanguage: "en", includedLanguages: list.join(","), autoDisplay: false },
        "google_translate_element"
      );
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=eraTranslateInit";
    s.async = true;
    document.head.appendChild(s);
  }

  function start() {
    var bar = document.getElementById("langbar");
    var sel = document.getElementById("lang-select");
    if (bar && sel) {
      var first = document.createElement("option");
      first.value = "en"; first.textContent = "English";
      sel.appendChild(first);
      list.forEach(function (c) {
        var o = document.createElement("option");
        o.value = c; o.textContent = LABELS[c];
        sel.appendChild(o);
      });
      sel.value = current;
      sel.addEventListener("change", function () { choose(sel.value); });
      bar.hidden = false;
    }
    if (current !== "en") loadGoogle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
