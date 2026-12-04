/* eReport · Round 1 static prototype
   UI behaviour only. No network calls, no storage, no AI: every result
   on screen is sample data written into the HTML. The real pipeline is
   built from 11 December 2026 (see docs/build-plan.md). */

(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var page = document.body.getAttribute('data-page');

  /* ---------- lab portal: simulated pipeline ---------- */
  if (page === 'lab') {
    var steps = Array.prototype.slice.call(document.querySelectorAll('#steps li'));
    var sendBtn = document.getElementById('send');
    var resetBtn = document.getElementById('reset');
    var sent = document.getElementById('sent');
    var timer = null;

    var paint = function (doneCount, running) {
      steps.forEach(function (li, i) {
        li.classList.toggle('done', i < doneCount);
        li.classList.toggle('run', running && i === doneCount);
      });
      var finished = doneCount >= steps.length;
      sent.classList.toggle('show', finished);
      sendBtn.hidden = finished;
      resetBtn.hidden = !finished;
      sendBtn.disabled = running && !finished;
    };

    var run = function () {
      var i = 0;
      paint(0, true);
      timer = window.setInterval(function () {
        i += 1;
        paint(i, i < steps.length);
        if (i >= steps.length) { window.clearInterval(timer); }
      }, 700);
    };

    sendBtn.addEventListener('click', run);
    resetBtn.addEventListener('click', function () {
      window.clearInterval(timer);
      paint(0, false);
    });

    var state = params.get('state');
    if (state === 'done') { paint(steps.length, false); }
    if (state === 'run') { paint(Number(params.get('step') || 0), true); }
  }

  /* ---------- patient app: tabs ---------- */
  if (page === 'patient') {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
    var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
    var scroller = document.querySelector('.screens');

    var show = function (id) {
      screens.forEach(function (s) { s.classList.toggle('active', s.id === id); });
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === id;
        t.classList.toggle('active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      scroller.scrollTop = 0;
    };

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t.getAttribute('data-tab')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-go')); });
    });

    var tab = params.get('tab');
    if (tab && document.getElementById(tab)) { show(tab); }
  }

  /* ---------- doctor view: code gate ---------- */
  if (page === 'doctor') {
    var gate = document.getElementById('gate');
    var record = document.getElementById('record');
    var form = document.getElementById('code-form');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input'));

    inputs.forEach(function (input, i) {
      input.addEventListener('input', function () {
        input.value = input.value.replace(/\D/g, '').slice(0, 1);
        if (input.value && inputs[i + 1]) { inputs[i + 1].focus(); }
      });
    });

    var open = function () {
      gate.hidden = true;
      record.classList.add('show');
      window.scrollTo(0, 0);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = inputs.map(function (x) { return x.value; }).join('');
      if (code.length === 6) { open(); }
    });

    if (params.get('state') === 'open') { open(); }
  }
})();
