/* eReport · Round 1 prototype interactions.
   UI only: no network requests, no storage, no real data. */
(function () {
  "use strict";
  var page = document.body.getAttribute("data-page");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Patient app: tabs ---------- */
  if (page === "patient") {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabbar [role=tab]"));
    var scroller = document.querySelector(".phone .screens");

    function selectTab(name, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-tab") === name;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.classList.toggle("active", on);
      });
      if (scroller) scroller.scrollTop = 0;
    }

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t.getAttribute("data-tab")); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === "Home") n = tabs[0];
        if (k === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); selectTab(n.getAttribute("data-tab"), true); }
      });
    });

    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { selectTab(b.getAttribute("data-go")); });
    });

    var hash = (location.hash || "").replace("#", "");
    if (["home", "report", "share", "card"].indexOf(hash) > -1) selectTab(hash);
  }

  /* ---------- Lab portal: send a report ---------- */
  if (page === "lab") {
    var form = document.getElementById("send-form");
    var btn = document.getElementById("send-btn");
    var reset = document.getElementById("reset-btn");
    var rows = document.getElementById("sent-rows");
    var added = null;

    function show(state) {
      document.querySelectorAll(".delivery .state").forEach(function (s) {
        s.hidden = s.getAttribute("data-state") !== state;
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = "Sending…";
      show("sending");
      setTimeout(function () {
        show("sent");
        btn.textContent = "Sent";
        if (window.innerWidth < 980) {
          document.querySelector(".delivery").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        }
        if (!added) {
          added = document.createElement("tr");
          added.innerHTML = "<td>10:42</td><td>Rahima B.</td><td>HbA1c, glucose, creatinine, CBC</td><td><span class=\"st sent\">Delivered</span></td>";
          rows.insertBefore(added, rows.firstChild);
        }
      }, reduceMotion ? 300 : 1600);
    });

    reset.addEventListener("click", function () {
      show("idle");
      btn.disabled = false;
      btn.textContent = "Send to patient";
      btn.focus();
    });
  }

  /* ---------- Doctor view: one-time code ---------- */
  if (page === "doctor") {
    var codeForm = document.getElementById("code-form");
    var inputs = Array.prototype.slice.call(codeForm.querySelectorAll("input"));
    var err = document.getElementById("code-err");
    var gate = document.getElementById("gate");
    var record = document.getElementById("record");
    var timerEl = document.getElementById("timer");
    var endBtn = document.getElementById("end-btn");
    var ticking = null;

    inputs.forEach(function (inp, i) {
      inp.addEventListener("input", function () {
        inp.value = inp.value.replace(/\D/g, "").slice(-1);
        err.textContent = "";
        if (inp.value && inputs[i + 1]) inputs[i + 1].focus();
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !inp.value && inputs[i - 1]) inputs[i - 1].focus();
      });
      inp.addEventListener("paste", function (e) {
        var text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "");
        if (!text) return;
        e.preventDefault();
        inputs.forEach(function (x, j) { x.value = text[j] || ""; });
        (inputs[Math.min(text.length, inputs.length) - 1] || inputs[0]).focus();
      });
    });

    function startTimer() {
      var left = 30 * 60;
      clearInterval(ticking);
      function draw() {
        var m = Math.floor(left / 60), s = left % 60;
        timerEl.textContent = "Access ends in " + m + ":" + (s < 10 ? "0" : "") + s;
      }
      draw();
      ticking = setInterval(function () { left = Math.max(0, left - 1); draw(); }, 1000);
    }

    function openRecord() {
      gate.hidden = true;
      record.hidden = false;
      startTimer();
      record.setAttribute("tabindex", "-1");
      record.focus({ preventScroll: true });
    }

    codeForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = inputs.map(function (x) { return x.value; }).join("");
      if (code.length < 6) { err.textContent = "Enter all six digits."; return; }
      if (code !== "482917") { err.textContent = "That code didn’t work. Try the sample code 482 917."; return; }
      openRecord();
    });

    endBtn.addEventListener("click", function () {
      clearInterval(ticking);
      record.hidden = true;
      gate.hidden = false;
      inputs[0].focus();
    });

    if (/[?&]open=1/.test(location.search)) openRecord();
  }
})();
