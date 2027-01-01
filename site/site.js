/* Puts Brad's details from brad.js on the page. Everything is added as text, never as HTML. */
(function () {
  var B = window.BRAD;
  B.num = B.phone.replace(/\D/g, ''); if (B.num.length === 10) B.num = '1' + B.num;
  B.sms = (B.textNumber || '').replace(/\D/g, ''); if (B.sms.length === 10) B.sms = '1' + B.sms;
  // a link that ends in ?from=facebook remembers where the customer came from, for this visit only
  try { var from = new URLSearchParams(location.search).get('from'); if (from && B.tracker) sessionStorage.setItem('from', from.slice(0, 60)); } catch (e) { /* storage is off */ }
  function $(i) { return document.getElementById(i); }
  function el(t, x, c) { var n = document.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; }
  function blank(x) { return el('span', x, 'blank'); }
  if (B.draft) $('draft').hidden = false;
  document.querySelectorAll('[data-call]').forEach(function (s) {
    if (B.num) { var a = el('a', 'Call', 'go line'); a.append(el('span', ' ' + B.phone, 'num')); a.setAttribute('aria-label', 'Call ' + B.phone); a.href = 'tel:+' + B.num; s.replaceWith(a); }
    else if (B.draft) { var p = el('span', '', 'go line'); p.append(blank("Brad's number")); s.replaceWith(p); }
    else s.remove();
  });
  document.querySelectorAll('[data-fb]').forEach(function (s) {
    if (!B.facebook && !B.draft) { s.remove(); return; }
    var f = el(B.facebook ? 'a' : 'span', '', 'fb');
    f.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 22v-8.2h2.8l.5-3.4h-3.3V8.3c0-1 .4-1.8 1.9-1.8h1.5V3.6c-.3 0-1.3-.2-2.5-.2-2.7 0-4.400 1.600-4.400 4.500v2.500H7v3.400h3.100V22z"/></svg>';
    if (B.facebook) { f.href = B.facebook; f.target = '_blank'; f.rel = 'noopener'; f.append(el('span', 'Brad on Facebook (opens in a new tab)', 'sr')); s.append(f); }
    else { f.append(el('span', 'Facebook', 'sr')); s.append(f, blank("Link to Brad's page")); }
  });
  document.querySelectorAll('[data-min]').forEach(function (p) { p.textContent = B.jobs; });
  document.querySelectorAll('[data-size]').forEach(function (p) { if (B.size) p.textContent = B.size; else p.remove(); });
  document.querySelectorAll('[data-area]').forEach(function (p) { if (B.area) p.textContent = B.area; else if (B.draft) p.append(blank('Towns Brad serves')); else p.remove(); });
  if (B.license) $('lic').textContent = 'Wisconsin license: ' + B.license; else $('lic').remove();
  var film = $('film'), stop = $('stop');
  if (film) {
    // the video starts by itself unless the visitor's device asks for less motion, and the button always works
    var show = function () { stop.lastChild.textContent = film.paused ? 'Play video' : 'Pause video'; stop.classList.toggle('off', film.paused); };
    film.muted = true; ['play', 'pause'].forEach(function (e) { film.addEventListener(e, show); });
    stop.addEventListener('click', function () { if (film.paused) film.play(); else film.pause(); });
    stop.hidden = false; show();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { var go1 = film.play(); if (go1) go1.catch(show); }
  }
  if (!$('services')) return;
  B.services.forEach(function (s) { var li = el('li'), t = el('a', '', 'card'); t.href = 'book.html#' + s[0].toLowerCase().replace(/\W+/g, '-'); t.target = '_top'; t.append(el('h3', s[0]), el('p', s[1])); li.append(t); $('services').append(li); });
  B.cost.forEach(function (t) { $('cost').append(el('p', t)); });
  B.costUp.forEach(function (c) { var li = el('li'); li.append(el('strong', c[0]), el('span', c[1])); $('up').append(li); });
  if (B.photos && B.photos.length) {
    B.photos.forEach(function (f, i) {
      var li = el('li'), fig = el('figure'), im = el('img'), cap = el('figcaption');
      if (i > 2) im.loading = 'lazy';
      im.alt = f[3]; im.width = f[4]; im.height = f[5]; im.style.aspectRatio = f[4] + '/' + f[5]; im.src = 'img/work/' + f[0] + '.webp';
      cap.append(el('strong', f[1]), el('span', f[2])); li.style.setProperty('--r', f[4] / f[5]);
      fig.append(im, cap); li.append(fig); $('photos').append(li);
    });
    $('jobs').hidden = false;
    var strip = $('strip'), prev = $('prev'), next = $('next');
    var marks = function () { var end = strip.scrollWidth - strip.clientWidth; prev.setAttribute('aria-disabled', strip.scrollLeft < 8); next.setAttribute('aria-disabled', strip.scrollLeft > end - 8); };
    var go = function (dir) {
      // line up the next photo (or the one before) with the left edge of the page text
      var items = [].slice.call($('photos').children), base = items[0].offsetLeft, here = strip.scrollLeft, to = null;
      items.forEach(function (n) { var x = n.offsetLeft - base; if (dir > 0 ? (to === null && x > here + 8) : x < here - 8) to = x; });
      if (to !== null) strip.scrollTo({ left: to, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
    strip.addEventListener('scroll', marks, { passive: true }); window.addEventListener('resize', marks); marks();
  }
  if (B.aboutPhoto) { var ph = el('img', '', 'who'); ph.alt = B.aboutPhoto[1]; ph.width = B.aboutPhoto[2]; ph.height = B.aboutPhoto[3]; ph.loading = 'lazy'; ph.src = B.aboutPhoto[0]; $('me').prepend(ph); $('me').classList.add('pic'); }
  if (B.story.length) B.story.forEach(function (t) { $('story').append(el('p', t)); });
  else { var p = el('p'); p.append(blank("Brad's story goes here, in his own words: how he got started, how long he has done this work, and why he cares about doing it right.")); $('story').append(p); }
  function row(a, b) { var d = el('div'), dd = el('dd'); dd.append(b); d.append(el('dt', a), dd); $('reach').append(d); }
  if (B.num) { var a = el('a', B.phone); a.href = 'tel:+' + B.num; row('Call', a); } else if (B.draft) row('Call', blank("Brad's number"));
  if (B.sms) { var x = el('a', B.textNumber); x.href = 'sms:+' + B.sms; row('Text', x); }
  else if (B.messenger) { var m = el('a', 'Message Brad'); m.href = B.messenger; m.target = '_blank'; m.rel = 'noopener'; m.append(el('span', ' (opens in a new tab)', 'sr')); row('Messenger', m); }
  var t = el('a', 'Pick a day'); t.href = 'book.html'; t.target = '_top'; row('Book', t);
  $('reach-note').textContent = B.expect;
  if (B.hours.length) B.hours.forEach(function (h) { row(h[0], document.createTextNode(h[1])); }); else if (B.draft) row('Hours', blank('Days and times'));
})();
