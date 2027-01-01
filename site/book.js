/* Writes the booking message. Nothing is stored or emailed: the customer sends it to Brad in Messenger,
   or by text if textNumber is filled in in brad.js. */
(function () {
  var B = window.BRAD, $ = function (i) { return document.getElementById(i); };
  function radios(box, name, list, first) {
    list.forEach(function (o, i) {
      var l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span');
      r.type = 'radio'; r.name = name; r.value = o[1]; r.id = name + i; r.checked = i === first; s.textContent = o[0];
      if (o[2]) r.setAttribute('aria-label', o[2]);
      l.append(r, s); $(box).append(l);
    });
  }
  var asked = B.services.map(function (s) { return '#' + s[0].toLowerCase().replace(/\W+/g, '-'); }).indexOf(location.hash);  // a service card on the first page was clicked
  function checks(box, name, list, first) {
    list.forEach(function (o, i) {
      var l = document.createElement('label'), c = document.createElement('input'), t = document.createElement('span');
      c.type = 'checkbox'; c.name = name; c.value = o[1]; c.id = name + i; c.checked = o[2] !== undefined && o[2] === first; t.textContent = o[0]; l.append(c, t); $(box).append(l);
    });
  }
  function picked(n) { return [].map.call(document.querySelectorAll('input[name=' + n + ']:checked'), function (c) { return c.value; }); }
  // most services are one choice. "picks" in brad.js splits a service into smaller choices, like Hunting land
  var choices = []; B.services.forEach(function (s, i) { (B.picks[s[0]] || [s[0]]).forEach(function (n) { choices.push([n, n, i]); }); });
  checks('svc', 'svc', choices.concat([['Something else', 'Something else', -2]]), asked);
  checks('land', 'land', B.land, -1);
  // an acres box for each job that can be priced by the acre. It shows once the job is checked
  B.byAcre.forEach(function (n, i) {
    var d = document.createElement('div'), l = document.createElement('label'), t = document.createElement('input');
    d.id = 'acre-row' + i; l.className = 'lab'; l.htmlFor = 'acre' + i; l.textContent = n + ': about how many acres?';
    t.className = 't'; t.id = 'acre' + i; t.type = 'number'; t.min = '0'; t.step = 'any'; t.inputMode = 'decimal'; t.placeholder = 'Like 0.5 or 3'; d.append(l, t); $('acres').append(d);
  });
  function acresFor(n) { var i = B.byAcre.indexOf(n), x = i < 0 ? 0 : parseFloat($('acre' + i).value); return x > 0 ? x : 0; }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function length(d) { return d + (d === 1 ? ' day' : ' days'); }
  function guess() {
    var jobs = picked('svc'), acres = jobs.reduce(function (n, j) { return n + acresFor(j); }, 0);
    if (!acres) return null;
    var g = window.estimate(B.rates, acres, land()); g.other = jobs.filter(function (j) { return B.byAcre.indexOf(j) < 0; }); g.blank = jobs.filter(function (j) { return B.byAcre.indexOf(j) > -1 && !acresFor(j); }); g.text = g.price.map(money).join(' to '); return g;
  }
  function land() { return picked('land'); }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  $('ball-n').textContent = B.ballparkNote;

  /* the calendar: shows the days Brad works, from tomorrow to daysAhead */
  var now = new Date(), first = plus(new Date(now.getFullYear(), now.getMonth(), now.getDate()), 1), last = plus(first, B.daysAhead - 1);
  var day = null, view, focusDay;
  function plus(x, n) { return new Date(x.getFullYear(), x.getMonth(), x.getDate() + n); }
  function open(x) { return x >= first && x <= last && B.closedDays.indexOf(x.getDay()) < 0; }
  function long(x) { return x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
  function same(a, b) { return a instanceof Date && b instanceof Date && +a === +b; }
  function seek(x, step) { while (x >= first && x <= last) { if (open(x)) return x; x = plus(x, step); } return null; }
  function monthOf(x) { return new Date(x.getFullYear(), x.getMonth(), 1); }
  function stop(b, off) { b.setAttribute('aria-disabled', off); }
  ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].forEach(function (n) {
    var t = document.createElement('th'); t.scope = 'col'; t.abbr = n; t.textContent = n.slice(0, 3); $('dow').append(t);
  });
  function draw() {
    $('month').textContent = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    stop($('prev'), view <= monthOf(first)); stop($('next'), view >= monthOf(last));
    var g = $('grid'), x = plus(view, -view.getDay()), m = view.getMonth(); g.textContent = '';
    if (!focusDay || focusDay.getMonth() !== m) focusDay = seek(view < first ? first : view, 1);
    do {
      var tr = document.createElement('tr');
      for (var i = 0; i < 7; i++, x = plus(x, 1)) {
        var td = document.createElement('td');
        if (x.getMonth() === m) {
          if (open(x)) {
            var b = document.createElement('button'); b.type = 'button'; b.textContent = x.getDate();
            b.setAttribute('aria-label', long(x)); b.dataset.t = +x; b.tabIndex = same(x, focusDay) ? 0 : -1;
            td.setAttribute('aria-selected', same(x, day)); td.append(b);
          } else { td.textContent = x.getDate(); td.setAttribute('aria-disabled', 'true'); }
        }
        tr.append(td);
      }
      g.append(tr);
    } while (x.getMonth() === m);
  }
  function go(n) { view = new Date(view.getFullYear(), view.getMonth() + n, 1); focusDay = null; draw(); }
  function choose(x) {
    day = x; $('any').setAttribute('aria-pressed', x === 'Any day');
    if (x instanceof Date) focusDay = x;
    draw(); $('slot-h').textContent = x instanceof Date ? long(x) : 'Any day';
    $('times').hidden = false; $('done').hidden = true; clearWhen(); show();
  }
  function clearWhen() { if (day && on('time')) $('when-e').textContent = ''; }
  function toDay() { var b = $('grid').querySelector('[tabindex="0"]'); if (b) b.focus(); }
  $('prev').addEventListener('click', function () { if (view > monthOf(first)) go(-1); });
  $('next').addEventListener('click', function () { if (view < monthOf(last)) go(1); });
  $('any').addEventListener('click', function () { choose('Any day'); });
  $('grid').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { choose(new Date(+b.dataset.t)); toDay(); } });
  $('grid').addEventListener('keydown', function (e) {
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], to;
    if (step) to = seek(plus(focusDay, step), step);
    else if (e.key === 'Home') to = seek(plus(focusDay, -focusDay.getDay()) < first ? first : plus(focusDay, -focusDay.getDay()), 1);
    else if (e.key === 'End') to = seek(plus(focusDay, 6 - focusDay.getDay()) > last ? last : plus(focusDay, 6 - focusDay.getDay()), -1);
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); $(e.key === 'PageUp' ? 'prev' : 'next').click(); toDay(); return; }
    else return;
    e.preventDefault(); if (to) { focusDay = to; view = monthOf(to); draw(); toDay(); }
  });
  radios('times', 'time', B.times.concat('Any time').map(function (t) { return [t, t]; }), -1);
  /* near the end of a month, open on the next one. The back arrow still reaches the last few days */
  view = monthOf(seek(first, 1) || first);
  var ahead = plus(first, 4); if (monthOf(ahead) > view && monthOf(ahead) <= monthOf(last)) view = monthOf(ahead);
  draw();

  function on(n) { var c = document.querySelector('input[name=' + n + ']:checked'); return c ? c.value : ''; }
  function v(i) { return $(i).value.trim(); }
  // the box for other work shows when the job is small, or is one Brad prices after he sees it
  function roomy() { var g = guess(), jobs = picked('svc'); return g ? !g.fills : jobs.length > 0 && !jobs.some(function (j) { return B.byAcre.indexOf(j) > -1; }); }
  function more() { return roomy() ? v('more') : ''; }
  function text() {
    var g = guess(), jobs = picked('svc').map(function (j) { var a = acresFor(j); return j + (a ? ' (' + a + (a === 1 ? ' acre)' : ' acres)') : ''); });
    return 'Hi Brad, this is ' + (v('name') || '(your name)') + '.\nI need: ' + (jobs.join(', ') || '(pick a job)') + (land().length ? '\nLand: ' + land().join(', ') : '') + (g ? '\nEstimate from your page: ' + g.text + ', ' + length(g.days) + ', plus $5 a mile' : '') + (more() ? '\nIf there is time: ' + more() : '') + '\nWhere: ' + (v('town') || '(town or road)') + '\nDay: ' + (day instanceof Date ? long(day) : day || '(pick a day)') + '\nTime: ' + (on('time') || '(pick a time)') + (v('tel') ? '\nPhone: ' + v('tel') : '') + (v('note') ? '\nNote: ' + v('note') : '');
  }
  function put(id, t) { if ($(id).textContent !== t) $(id).textContent = t; }
  function show() {
    var jobs = picked('svc'), g = guess(), why;
    B.byAcre.forEach(function (n, i) { $('acre-row' + i).hidden = jobs.indexOf(n) < 0; });
    put('msg', text()); put('price', g ? g.text + ', plus travel' : '');
    if (g) {
      why = !g.fills ? 'That is one full ' + B.rates.hoursInDay[0] + '-hour day with me and my machine, at ' + money(g.hour) + ' an hour. Travel is $5 a mile.' : 'About ' + length(g.days) + ' of work, ' + B.rates.hoursInDay.join(' to ') + ' hours a day, at ' + money(g.hour) + ' an hour. Travel is $5 a mile.';
      if (land().length) why += ' Easy ground is ' + money(B.rates.easyHour) + ' an hour. Yours is more because of the ' + list(land()) + '.';
      if (acresFor('Food plots')) why += ' ' + B.plotTip;
      if (g.blank.length) why += ' Add the acres for ' + list(g.blank).toLowerCase() + ' to count that too.';
      if (g.other.length) why += ' It does not count ' + list(g.other).toLowerCase() + '. I price that after I see it.';
      if (g.days > 5) why += ' ' + B.bigTip;
      if (!g.fills) why += ' ' + B.smallTip;
    } else why = jobs.length && !jobs.some(function (j) { return B.byAcre.indexOf(j) > -1; }) ? B.noAcres : B.ballpark;
    put('ball', why); $('more-row').hidden = !roomy();
    if (jobs.length) put('svc-e', '');
  }
  $('form').addEventListener('input', function (e) { show(); clearWhen(); $('done').hidden = true; if (e.target.id && $(e.target.id + '-e') && v(e.target.id)) { e.target.removeAttribute('aria-invalid'); $(e.target.id + '-e').textContent = ''; } });
  show();

  /* if a tracker address is set in brad.js, a copy of the request goes to the Google Sheet. It never holds up the customer */
  $('expect').textContent = B.expect;
  $('keep').hidden = !B.tracker;
  var id = ''; (window.crypto.getRandomValues(new Uint8Array(12))).forEach(function (n) { id += ('0' + n.toString(16)).slice(-2); });  // one per visit, so pressing the button twice doesn't count twice
  function save() {
    if (!B.tracker) return;
    var g = guess(), from = ''; try { from = sessionStorage.getItem('from') || ''; } catch (e) { /* storage is off */ }
    var acres = picked('svc').filter(acresFor).map(function (j) { return j + ' ' + acresFor(j); }).join(', ');
    try {
      fetch(B.tracker, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ id: id, website: v('website'), from: from, name: v('name'), town: v('town'), phone: v('tel'), jobs: picked('svc').join(', '), acres: acres && acres + ' acres', land: land().join(', '), ballpark: g ? g.text : '', day: (day instanceof Date ? long(day) : day) + ', ' + on('time'), note: (more() ? 'If there is time: ' + more() + (v('note') ? '. ' : '') : '') + v('note') }) }).catch(function () { /* the message still works */ });
    } catch (e) { /* the message still works */ }
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null, need = !day ? 'Please pick a day.' : !on('time') ? 'Please pick a time.' : '';
    $('when-e').textContent = need;
    if (need) bad = day ? $('time0') : $('grid').querySelector('[tabindex="0"]');
    if (!picked('svc').length) { $('svc-e').textContent = 'Please pick at least one job.'; bad = $('svc0'); }
    [['name', 'Please add your name.'], ['town', 'Please add the town or nearest road.']].forEach(function (f) {
      var miss = !v(f[0]); $(f[0] + '-e').textContent = miss ? f[1] : '';
      if (miss) { $(f[0]).setAttribute('aria-invalid', 'true'); bad = bad || $(f[0]); } else $(f[0]).removeAttribute('aria-invalid');
    });
    if (bad) { bad.focus(); return; }
    save();
    var msg = text(), box = $('done'), p = document.createElement('p'), copyBtn = document.createElement('button');
    box.textContent = ''; box.hidden = false;
    copyBtn.type = 'button'; copyBtn.className = 'go line'; copyBtn.textContent = 'Copy the message';
    function copy(ok, no) { try { navigator.clipboard.writeText(msg).then(ok, no); } catch (err) { no(); } }
    copyBtn.addEventListener('click', function () {
      copy(function () { copyBtn.textContent = 'Copied'; }, function () { copyBtn.textContent = 'Press and hold the message to copy it'; });
    });
    if (B.sms) {
      p.textContent = "Press Send in your messages app. If it didn't open, copy the message and text it to " + B.textNumber + '.';
      box.append(p, copyBtn);
      location.href = 'sms:+' + B.sms + '?&body=' + encodeURIComponent(msg);
      return;
    }
    var a = document.createElement('a'), sr = document.createElement('span');
    a.className = 'go'; a.href = B.messenger; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open Messenger';
    sr.className = 'sr'; sr.textContent = ' (opens in a new tab)'; a.append(sr);
    p.textContent = 'Copy your message, then open Messenger, paste it and press Send. No Messenger? Call ' + B.phone + ' and leave a voicemail. ' + B.expect;
    box.append(p, a, copyBtn);
    copy(function () { copyBtn.textContent = 'Copied'; p.textContent = 'Your message is copied. Open Messenger, paste it and press Send. No Messenger? Call ' + B.phone + ' and leave a voicemail. ' + B.expect; a.focus(); }, function () { copyBtn.focus(); });
  });
})();
