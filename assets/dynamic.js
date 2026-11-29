/* Shows the weekly-edited lists (events, class timings, jobs) and the live clocks. */
(function () {
  var PK = "Asia/Karachi";
  var SAFE = /^(https?:\/\/|mailto:)/i;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function parse(s) { var d = new Date(s); return isNaN(d.getTime()) ? null : d; }
  function safeUrl(u) { u = String(u || "").trim(); return SAFE.test(u) ? u : ""; }
  function fmt(d, tz, zoneName) {
    var o = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz };
    if (zoneName) o.timeZoneName = "short";
    return new Intl.DateTimeFormat("en-GB", o).format(d);
  }
  function localLine(d) {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    if (tz === PK) return "";
    return fmt(d, undefined, true);
  }
  function link(text, href, cls) {
    var a = el("a", cls, text);
    a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }
  function message(box, attr, fallback) {
    box.appendChild(el("p", "empty", box.getAttribute(attr) || fallback));
  }
  function wa(text) { return window.eraWhatsApp ? window.eraWhatsApp(text) : ""; }

  /* ---------- Events ---------- */
  function collectEvents() {
    var data = window.ERA_EVENTS;
    if (!Array.isArray(data)) return null;
    var now = Date.now(), items = [];
    data.forEach(function (e) {
      var d = parse(e && e.start);
      if (!d) { console.warn("ERA events: check the start date of", e && e.title); return; }
      var mins = Number(e.durationMinutes) || 120;
      if (d.getTime() + mins * 60000 < now) return;
      items.push({ e: e, d: d });
    });
    items.sort(function (a, b) { return a.d - b.d; });
    return items;
  }
  function eventCard(it) {
    var e = it.e, d = it.d;
    var card = el("article", "event");
    var date = el("div", "event-date");
    date.appendChild(el("span", "day", new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: PK }).format(d)));
    date.appendChild(el("span", "mon", new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: PK }).format(d)));
    var body = el("div", "event-body");
    if (e.type) body.appendChild(el("p", "type", e.type));
    body.appendChild(el("h3", null, e.title || "Event"));
    body.appendChild(el("p", "when", fmt(d, PK) + " PKT"));
    var loc = localLine(d);
    if (loc) body.appendChild(el("p", "when local", "Your time: " + loc));
    if (e.description) body.appendChild(el("p", "desc", e.description));
    var u = safeUrl(e.link);
    if (u) {
      body.appendChild(link(e.linkText || "Join", u, "btn btn-gold"));
    } else {
      var w = wa("Hello ERA Academy, I would like to join: " + (e.title || "the next event"));
      if (w) body.appendChild(link("Join on WhatsApp", w, "btn btn-gold"));
    }
    card.appendChild(date); card.appendChild(body);
    return card;
  }
  function renderEvents(box) {
    box.textContent = "";
    var items = collectEvents();
    if (items === null) { message(box, "data-error", "The list could not be loaded."); return 0; }
    if (!items.length) { message(box, "data-empty", "Nothing is scheduled right now."); return 0; }
    var limit = parseInt(box.getAttribute("data-limit"), 10);
    if (limit) items = items.slice(0, limit);
    if (limit) {
      var list = el("div", "event-list");
      items.forEach(function (it) { list.appendChild(eventCard(it)); });
      box.appendChild(list);
      return items.length;
    }
    var weekEnd = Date.now() + 7 * 86400000;
    var week = items.filter(function (i) { return i.d.getTime() <= weekEnd; });
    var later = items.filter(function (i) { return i.d.getTime() > weekEnd; });
    [["This week", week], ["Later", later]].forEach(function (g) {
      if (!g[1].length) return;
      var grp = el("div", "ev-group");
      grp.appendChild(el("h3", null, g[0]));
      var list = el("div", "event-list");
      g[1].forEach(function (it) { list.appendChild(eventCard(it)); });
      grp.appendChild(list); box.appendChild(grp);
    });
    return items.length;
  }

  /* ---------- Class timings ---------- */
  function renderSchedule(box) {
    box.textContent = "";
    var data = window.ERA_SCHEDULE;
    if (!Array.isArray(data)) { message(box, "data-error", "The timetable could not be loaded."); return; }
    var now = Date.now(), rows = [];
    data.forEach(function (s) {
      var d = parse(s && s.start);
      if (!d) { console.warn("ERA schedule: check the start date of", s && s.course); return; }
      var mins = Number(s.durationMinutes) || 120;
      if (d.getTime() + mins * 60000 < now) return;
      rows.push({ s: s, d: d, mins: mins });
    });
    rows.sort(function (a, b) { return a.d - b.d; });
    if (!rows.length) { message(box, "data-empty", "Class timings are shared when you enrol."); return; }
    var ul = el("ul", "slots");
    rows.forEach(function (r) {
      var li = el("li", "slot");
      var head = el("div");
      head.appendChild(el("h3", null, r.s.course || "Class"));
      if (r.s.note) head.appendChild(el("p", "len", r.s.note));
      var when = el("p", "when", fmt(r.d, PK) + " PKT");
      var loc = localLine(r.d);
      if (loc) when.appendChild(el("span", "when local", "Your time: " + loc));
      var hrs = r.mins % 60 === 0 ? (r.mins / 60) + (r.mins === 60 ? " hour" : " hours") : r.mins + " minutes";
      li.appendChild(head); li.appendChild(when); li.appendChild(el("p", "len", hrs));
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }

  /* ---------- Jobs ---------- */
  function renderJobs(box, filterBox) {
    box.textContent = "";
    var data = window.ERA_JOBS;
    if (!Array.isArray(data)) { message(box, "data-error", "The job list could not be loaded."); return; }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var jobs = data.filter(function (j) {
      if (!j || !j.title || !safeUrl(j.link)) { console.warn("ERA jobs: a job needs a title and an https:// link:", j && j.title); return false; }
      if (j.closes) { var c = parse(j.closes + "T23:59:59"); if (c && c.getTime() < Date.now()) return false; }
      return true;
    });
    jobs.sort(function (a, b) { return String(b.posted || "").localeCompare(String(a.posted || "")); });
    if (!jobs.length) { message(box, "data-empty", "No openings are listed right now."); if (filterBox) filterBox.hidden = true; return; }

    var state = "all";
    function draw() {
      box.textContent = "";
      var shown = jobs.filter(function (j) { return state === "all" || j.source === state; });
      if (!shown.length) { box.appendChild(el("p", "empty", "No jobs in this group right now. Try another group.")); return; }
      var ul = el("ul", "jobs");
      shown.forEach(function (j) {
        var li = el("li", "job");
        var main = el("div");
        main.appendChild(el("p", "tag", j.source === "academy" ? "At ERA Academy" : "From the market"));
        main.appendChild(el("h3", null, j.title));
        var org = [j.company, j.location].filter(Boolean).join(", ");
        if (org) main.appendChild(el("p", "org", org));
        if (j.description) main.appendChild(el("p", "desc", j.description));
        var side = el("div", "side");
        if (j.type) side.appendChild(el("p", null, j.type));
        var pd = j.posted ? parse(j.posted + "T00:00:00") : null;
        if (pd) side.appendChild(el("p", null, "Posted " + new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(pd)));
        if (j.closes) { var cd = parse(j.closes + "T00:00:00"); if (cd) side.appendChild(el("p", null, "Apply by " + new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(cd))); }
        side.appendChild(link("Apply", safeUrl(j.link), "btn btn-gold"));
        li.appendChild(main); li.appendChild(side); ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (filterBox) {
      filterBox.textContent = "";
      [["all", "All jobs"], ["academy", "At ERA Academy"], ["market", "From the market"]].forEach(function (f) {
        var b = el("button", null, f[1]);
        b.type = "button"; b.setAttribute("aria-pressed", f[0] === "all" ? "true" : "false");
        b.addEventListener("click", function () {
          state = f[0];
          filterBox.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          draw();
        });
        filterBox.appendChild(b);
      });
    }
    draw();
  }

  /* ---------- Clocks ---------- */
  function tick() {
    var now = new Date();
    document.querySelectorAll("[data-clock]").forEach(function (n) {
      var tz = n.getAttribute("data-clock") === "pk" ? PK : undefined;
      n.textContent = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(now);
    });
  }
  function zoneNames() {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    document.querySelectorAll("[data-local-zone]").forEach(function (n) { n.textContent = (tz || "Your time zone").replace(/_/g, " "); });
  }

  /* ---------- Start ---------- */
  var ev = document.getElementById("events-list");
  if (ev) renderEvents(ev);
  var teaser = document.getElementById("events-teaser");
  if (teaser) {
    var count = renderEvents(teaser);
    var section = teaser.closest("section");
    if (section && !count) section.hidden = true;
  }
  var tt = document.getElementById("timetable");
  if (tt) renderSchedule(tt);
  var jb = document.getElementById("jobs-list");
  if (jb) renderJobs(jb, document.getElementById("job-filters"));
  if (document.querySelector("[data-clock]")) { tick(); setInterval(tick, 20000); zoneNames(); }
})();
