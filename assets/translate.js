/*
  Language menu and automatic translation, with consent.

  - A visitor whose browser language is on our list is ASKED, in their own language, whether they want
    the site translated. Nothing is sent to Google, and no Google script is loaded, until they say yes.
  - Translation is done by Google Translate, which receives the page text and the visitor's IP address.
  - "Keep English" is remembered. Choosing English in the menu withdraws consent.
  - Cookies set by this site (all functional, no tracking):
      era_lang    the language the visitor chose
      era_consent set only after the visitor agrees to Google Translate
      googtrans   read by Google Translate; set only after consent
  - Edit the list of languages in site-config.js.
*/
(function () {
  var cfg = window.ERA_CONFIG || {};
  var LABELS = {
    es: "Español", de: "Deutsch", it: "Italiano", ja: "日本語", fr: "Français", pt: "Português",
    ar: "العربية", nl: "Nederlands", ko: "한국어", "zh-CN": "中文（简体）", ur: "اردو"
  };
  var TEXT = {
    es: ["¿Traducir este sitio al español? Para ello usamos Google Translate, que recibe el texto de la página y su dirección IP.", "Traducir", "Mantener inglés", "Privacidad"],
    de: ["Diese Website ins Deutsche übersetzen? Dafür nutzen wir Google Translate; Google erhält dabei den Seitentext und Ihre IP-Adresse.", "Übersetzen", "Englisch beibehalten", "Datenschutz"],
    it: ["Tradurre questo sito in italiano? Usiamo Google Translate, che riceve il testo della pagina e il tuo indirizzo IP.", "Traduci", "Resta in inglese", "Privacy"],
    ja: ["このサイトを日本語に翻訳しますか？翻訳にはGoogle翻訳を使用し、ページのテキストとIPアドレスがGoogleに送信されます。", "翻訳する", "英語のままにする", "プライバシー"],
    fr: ["Traduire ce site en français ? Nous utilisons Google Translate, qui reçoit le texte de la page et votre adresse IP.", "Traduire", "Garder l'anglais", "Confidentialité"],
    pt: ["Traduzir este site para português? Usamos o Google Tradutor, que recebe o texto da página e o seu endereço IP.", "Traduzir", "Manter em inglês", "Privacidade"],
    ar: ["هل تريد ترجمة هذا الموقع إلى العربية؟ نستخدم لذلك Google Translate، الذي يتلقى نص الصفحة وعنوان IP الخاص بك.", "ترجمة", "البقاء بالإنجليزية", "الخصوصية"],
    nl: ["Deze site vertalen naar het Nederlands? Hiervoor gebruiken we Google Translate, dat de paginatekst en je IP-adres ontvangt.", "Vertalen", "Engels houden", "Privacy"],
    ko: ["이 사이트를 한국어로 번역할까요? 번역에는 Google 번역을 사용하며, Google이 페이지 텍스트와 IP 주소를 받습니다.", "번역", "영어 유지", "개인정보"],
    "zh-CN": ["要将本网站翻译成中文吗？我们使用谷歌翻译，谷歌会收到页面文字和您的 IP 地址。", "翻译", "保持英文", "隐私"],
    ur: ["کیا اس سائٹ کا اردو میں ترجمہ کریں؟ اس کے لیے ہم Google Translate استعمال کرتے ہیں، جو صفحے کا متن اور آپ کا IP ایڈریس وصول کرتا ہے۔", "ترجمہ کریں", "انگریزی رہنے دیں", "رازداری"]
  };
  var RTL = { ar: 1, ur: 1 };
  var list = (cfg.languages || []).filter(function (c) { return LABELS[c] && TEXT[c]; });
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

  var saved = getCookie("era_lang");
  var consent = getCookie("era_consent") === "1";
  if (saved && saved !== "en" && list.indexOf(saved) === -1) saved = "en";

  // Without consent, no translation: remove any leftover Google cookie.
  var translating = saved && saved !== "en" && consent;
  if (translating) setCookie("googtrans", "/en/" + saved);
  else clearCookie("googtrans");
  var current = translating ? saved : "en";

  // What to offer: a saved language that lost its consent, or the browser language on a first visit
  var offer = "";
  if (!translating) {
    if (saved && saved !== "en") offer = saved;
    else if (!saved) { var g = detect(); if (g !== "en") offer = g; }
  }

  function accept(code) {
    setCookie("era_consent", "1");
    setCookie("era_lang", code);
    setCookie("googtrans", "/en/" + code);
    location.reload();
  }
  function useEnglish() {
    setCookie("era_lang", "en");
    clearCookie("era_consent");
    clearCookie("googtrans");
    location.reload();
  }
  function keepEnglish() {
    setCookie("era_lang", "en");
    clearCookie("era_consent");
    clearCookie("googtrans");
    var b = document.getElementById("consent-banner");
    if (b) b.remove();
    var sel = document.getElementById("lang-select");
    if (sel) sel.value = "en";
  }

  function showBanner(code) {
    var old = document.getElementById("consent-banner");
    if (old) old.remove();
    var t = TEXT[code];
    var b = document.createElement("div");
    b.id = "consent-banner";
    b.className = "consent";
    b.setAttribute("role", "region");
    b.setAttribute("aria-label", "Translation / " + LABELS[code]);
    b.setAttribute("translate", "no");
    b.setAttribute("lang", code);
    b.setAttribute("dir", RTL[code] ? "rtl" : "ltr");
    var p = document.createElement("p");
    p.textContent = t[0] + " ";
    var a = document.createElement("a");
    a.href = "privacy.html"; a.textContent = t[3];
    p.appendChild(a);
    var yes = document.createElement("button");
    yes.type = "button"; yes.className = "btn btn-gold"; yes.textContent = t[1];
    yes.addEventListener("click", function () { accept(code); });
    var no = document.createElement("button");
    no.type = "button"; no.className = "btn btn-ghost"; no.textContent = t[2];
    no.addEventListener("click", keepEnglish);
    var row = document.createElement("div");
    row.className = "consent-actions";
    row.appendChild(yes); row.appendChild(no);
    b.appendChild(p); b.appendChild(row);
    document.body.appendChild(b);
  }

  function choose(code) {
    if (code === "en") { useEnglish(); return; }
    if (consent) { setCookie("era_lang", code); setCookie("googtrans", "/en/" + code); location.reload(); return; }
    showBanner(code);   // ask first; nothing is sent to Google yet
  }

  var FAIL = {
    es: "La traducción no está disponible ahora. Se muestra el inglés.",
    de: "Die Übersetzung ist gerade nicht verfügbar. Es wird Englisch angezeigt.",
    it: "La traduzione non è disponibile al momento. Viene mostrato l'inglese.",
    ja: "現在、翻訳を利用できません。英語で表示しています。",
    fr: "La traduction n'est pas disponible pour le moment. L'anglais est affiché.",
    pt: "A tradução não está disponível agora. Exibindo em inglês.",
    ar: "الترجمة غير متاحة حاليًا. يتم عرض الصفحة بالإنجليزية.",
    nl: "Vertalen is nu niet beschikbaar. Engels wordt getoond.",
    ko: "지금은 번역을 사용할 수 없습니다. 영어로 표시합니다.",
    "zh-CN": "翻译暂时不可用，当前显示英文。",
    ur: "ترجمہ اس وقت دستیاب نہیں۔ انگریزی دکھائی جا رہی ہے۔"
  };
  function failNotice() {
    if (document.getElementById("translate-fail")) return;
    var d = document.createElement("div");
    d.id = "translate-fail"; d.className = "consent"; d.setAttribute("role", "status");
    d.setAttribute("translate", "no"); d.setAttribute("lang", saved);
    d.setAttribute("dir", RTL[saved] ? "rtl" : "ltr");
    var p = document.createElement("p"); p.textContent = FAIL[saved] || FAIL.es;
    d.appendChild(p);
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 9000);
  }
  function isTranslated() {
    return /translated-(ltr|rtl)/.test(document.documentElement.className);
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
      // The cookie alone is not always enough. Drive Google's own language box as well.
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        if (isTranslated()) { clearInterval(timer); return; }
        var combo = document.querySelector("select.goog-te-combo");
        if (combo && combo.value !== saved) {
          combo.value = saved;
          combo.dispatchEvent(new Event("change"));
        }
        if (tries >= 20) { clearInterval(timer); if (!isTranslated()) failNotice(); }
      }, 500);
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=eraTranslateInit";
    s.async = true;
    s.onerror = failNotice;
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
    if (translating) loadGoogle();
    else if (offer) showBanner(offer);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
