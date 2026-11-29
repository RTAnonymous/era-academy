(function () {
  var cfg = window.ERA_CONFIG || {};
  function val(k) { return String(cfg[k] || "").trim(); }

  // Build the WhatsApp link from the number and message
  var num = val("whatsappNumber").replace(/\D/g, "");
  function waLink(text) {
    if (!num) return "";
    var msg = text || val("whatsappMessage");
    return "https://wa.me/" + num + (msg ? "?text=" + encodeURIComponent(msg) : "");
  }
  if (!val("whatsappUrl")) cfg.whatsappUrl = waLink();
  window.eraWhatsApp = waLink;

  function pick(keys) {
    var list = keys.split("|");
    for (var i = 0; i < list.length; i++) {
      var k = list[i].trim(), v = val(k);
      if (v) return { key: k, value: v };
    }
    return null;
  }

  // Elements tied to a setting (or "a|b" = first one that has a value)
  document.querySelectorAll("[data-config]").forEach(function (el) {
    var p = pick(el.getAttribute("data-config"));
    if (!p) { el.hidden = true; return; }
    var a = el.tagName === "A" ? el : el.querySelector("a");
    if (a) {
      if (p.key === "email") { a.href = "mailto:" + p.value; }
      else if (p.key === "phone") { a.href = "tel:" + p.value.replace(/[^\d+]/g, ""); }
      else { a.href = p.value; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    }
    var fill = el.querySelector("[data-fill]");
    if (fill) fill.textContent = p.value;
  });

  // Blocks shown only if at least one of several settings has a value
  document.querySelectorAll("[data-any]").forEach(function (el) {
    var keys = el.getAttribute("data-any").split(",");
    var any = keys.some(function (k) { return val(k.trim()); });
    if (!any) el.hidden = true;
  });
})();
