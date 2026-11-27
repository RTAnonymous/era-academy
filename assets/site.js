(function () {
  var cfg = window.ERA_CONFIG || {};
  function val(k) { return String(cfg[k] || "").trim(); }

  // Elements tied to one setting: show only when it has a value
  document.querySelectorAll("[data-config]").forEach(function (el) {
    var key = el.getAttribute("data-config");
    var v = val(key);
    if (!v) { el.hidden = true; return; }
    var a = el.tagName === "A" ? el : el.querySelector("a");
    if (a) {
      if (key === "email") { a.href = "mailto:" + v; }
      else { a.href = v; a.target = "_blank"; a.rel = "noopener"; }
    }
    var fill = el.querySelector("[data-fill]");
    if (fill) fill.textContent = v;
  });

  // Blocks shown only if at least one of several settings has a value
  document.querySelectorAll("[data-any]").forEach(function (el) {
    var keys = el.getAttribute("data-any").split(",");
    var any = keys.some(function (k) { return val(k.trim()); });
    if (!any) el.hidden = true;
  });
})();
