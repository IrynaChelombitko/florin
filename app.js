/* Florin prototype interactions. Plain JS, no libraries. */
(function () {
  'use strict';
  var PAGE = document.body.getAttribute('data-page') || '';
  var ROOT = document.querySelector('.phone > div') || document.body;
  var LIGHT = document.body.classList.contains('light');
  var PMAP = {"#EEF3EE": "#13201A", "#0C1512": "#F4F7F3", "#2E403A": "#D7E0DA", "#3A4C45": "#C9D3CD", "#2A3D36": "#DCE5DF", "#93A39B": "#5B6B63", "#4A5C55": "#A9B5AF", "#9CEBB4": "#1F7D49", "#FF9C84": "#C2412A"};
  function P(c) { return LIGHT && PMAP[c] ? PMAP[c] : c; }
  var TMAP = [["background:#EEF3EE;color:#0C1512", "background:#13201A;color:#F4F7F3"], ["#17271F", "#FFFFFF"], ["#0F1A16", "#F4F7F3"], ["#141F1B", "#FFFFFF"], ["#1B2924", "#EEF3EF"], ["#1F2E29", "#EDF2EE"], ["#263630", "#E2E9E4"], ["#22322C", "#E6ECE8"], ["#2E403A", "#D7E0DA"], ["#2A3D36", "#DCE5DF"], ["#22352E", "#E1EEE5"], ["#3A4C45", "#C9D3CD"], ["#93A39B", "#5B6B63"], ["#B3C2BA", "#4B5B53"], ["#C8D4CD", "#4B5B53"], ["#EEF3EE", "#13201A"], ["color:#9CEBB4", "color:#1F7D49"], ["rgba(4,9,7,.62)", "rgba(19,32,26,.35)"], ["color:#FFD59A", "color:#A46A12"]];
  function T(h) { if (!LIGHT) return h; TMAP.forEach(function (m) { h = h.split(m[0]).join(m[1]); }); return h; }

  /* ---------- state ---------- */
  var DEFAULT = { usd: 4820.50, eur: 1265.00, gbp: 312.40, cashback: 18.60, cashbackOn: false,
    alert: null, lang: 'English', mainCur: 'USD', order: null, faceId: true };
  function load() {
    try { var s = JSON.parse(localStorage.getItem('florin-state') || 'null'); return Object.assign({}, DEFAULT, s || {}); }
    catch (e) { return Object.assign({}, DEFAULT); }
  }
  var S = load();
  function save() { try { localStorage.setItem('florin-state', JSON.stringify(S)); } catch (e) {} }
  if (PAGE === 'index') { var keepTheme = S.theme; S = Object.assign({}, DEFAULT); S.theme = keepTheme; save(); }
  if (S.theme === 'light' && !LIGHT) { location.replace('light/' + PAGE + '.html' + location.search); return; }
  if (S.theme === 'dark' && LIGHT) { location.replace('../' + PAGE + '.html' + location.search); return; }

  /* ---------- helpers ---------- */
  var RATE = { USD: 1, EUR: 0.9512, GBP: 0.7891 };
  var SYM = { USD: '$', EUR: '€', GBP: '£' };
  var NAME = { USD: 'dollar', EUR: 'euro', GBP: 'pound' };
  var GRADS = { USD: 'linear-gradient(135deg, #3B7C5B 0%, #1E4433 100%)', EUR: 'linear-gradient(135deg, #3A63A0 0%, #1E3354 100%)', GBP: 'linear-gradient(135deg, #6A4580 0%, #342343 100%)' };
  var FEE = 0.0025;
  function rate(a, b) { return RATE[b] / RATE[a]; }
  function fmt(n) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function bal(c) { return S[c.toLowerCase()]; }
  function total() { return S.usd + S.eur / RATE.EUR + S.gbp / RATE.GBP; }
  function badge(c, w, h, fs) {
    w = w || 30; h = h || 22; fs = fs || 13;
    return '<span aria-hidden="true" style="width:' + w + 'px;height:' + h + 'px;border-radius:6px;flex:none;background:' + GRADS[c] + ';box-shadow:inset 0 0 0 1px rgba(255,255,255,0.18);display:flex;align-items:center;justify-content:center;font-size:' + fs + 'px;font-weight:700;color:#F2F7F3">' + SYM[c] + '</span>';
  }
  var ICON = {
    check: '<svg width="22" height="22" viewBox="0 0 256 256" fill="url(#g-mint)"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"></path></svg>',
    circle: '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Z"></path></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>'
  };

  /* ---------- toast & sheet ---------- */
  function toast(msg) {
    var t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.style.cssText = T('position:absolute;left:50%;top:58px;transform:translate(-50%,-12px);opacity:0;z-index:60;max-width:330px;padding:11px 16px;border-radius:16px;background:#EEF3EE;color:#0C1512;font:600 14px/1.35 "Funnel Sans",sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);transition:all .25s ease;text-align:center');
    t.textContent = msg;
    ROOT.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'translate(-50%,0)'; });
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 300); }, 2200);
  }
  var openSheetEl = null;
  function sheet(title, html, onMount) {
    closeSheet();
    var wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute;inset:0;z-index:50;display:flex;flex-direction:column;justify-content:flex-end';
    wrap.innerHTML = T('<div data-sheet-bg style="position:absolute;inset:0;background:rgba(4,9,7,.62);opacity:0;transition:opacity .25s"></div>' +
      '<div role="dialog" aria-label="' + title + '" data-sheet style="position:relative;max-height:86%;overflow:auto;border-radius:30px 30px 0 0;background:linear-gradient(180deg,#17271F 0%,#0F1A16 45%);border-top:1px solid #2A3D36;padding:10px 20px 34px;color:#EEF3EE;font-family:\'Funnel Sans\',sans-serif;transform:translateY(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1)">' +
      '<span style="display:block;width:40px;height:5px;border-radius:3px;background:#3A4C45;margin:0 auto 14px"></span>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="margin:0;font:700 22px/1.2 \'Funnel Display\',sans-serif;letter-spacing:-.015em">' + title + '</h2>' +
      '<button data-close aria-label="Close" style="width:36px;height:36px;border-radius:18px;border:none;background:#1F2E29;color:#EEF3EE;font-size:18px;cursor:pointer">✕</button></div>' + html + '</div>');
    ROOT.appendChild(wrap);
    openSheetEl = wrap;
    requestAnimationFrame(function () { $('[data-sheet-bg]', wrap).style.opacity = '1'; $('[data-sheet]', wrap).style.transform = 'translateY(0)'; });
    $('[data-sheet-bg]', wrap).onclick = closeSheet;
    $('[data-close]', wrap).onclick = closeSheet;
    if (onMount) onMount($('[data-sheet]', wrap));
    return wrap;
  }
  function closeSheet() {
    if (!openSheetEl) return;
    var w = openSheetEl; openSheetEl = null;
    $('[data-sheet-bg]', w).style.opacity = '0'; $('[data-sheet]', w).style.transform = 'translateY(100%)';
    setTimeout(function () { w.remove(); }, 300);
  }
  function rowHtml(lead, title, sub, right, attrs) {
    return '<button ' + (attrs || '') + ' style="width:100%;min-height:56px;display:flex;align-items:center;gap:12px;padding:8px 0;border:none;border-bottom:1px solid #22322C;background:none;color:#EEF3EE;font-family:inherit;text-align:left;cursor:pointer">' +
      (lead || '') + '<span style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:500">' + title + '</span>' +
      (sub ? '<span style="font-size:12px;color:#93A39B">' + sub + '</span>' : '') + '</span>' + (right || '') + '</button>';
  }
  function chipHtml(label, on, attrs) {
    return '<button ' + (attrs || '') + ' style="flex:1;height:38px;border-radius:19px;border:' + (on ? 'none' : '1px solid #2E403A') + ';background:' + (on ? P('#EEF3EE') : 'transparent') + ';color:' + (on ? P('#0C1512') : P('#EEF3EE')) + ';font:' + (on ? 600 : 400) + ' 14px \'Funnel Sans\',sans-serif;cursor:pointer">' + label + '</button>';
  }
  function ctaHtml(label, attrs) {
    return '<button ' + (attrs || '') + ' style="margin-top:18px;width:100%;height:54px;border-radius:27px;border:none;background:linear-gradient(135deg,#9CEBB4 0%,#D7F27C 100%);color:#0C1512;font:700 16px \'Funnel Sans\',sans-serif;cursor:pointer">' + label + '</button>';
  }
  function avatar(src, size) { return '<img src="' + src + '" alt="" style="width:' + size + 'px;height:' + size + 'px;border-radius:' + size / 2 + 'px;object-fit:cover;flex:none">'; }
  function selectChips(container, attr, onPick) {
    $$('[' + attr + ']', container).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[' + attr + ']', container).forEach(function (x) { x.style.background = 'transparent'; x.style.color = P('#EEF3EE'); x.style.border = '1px solid #2E403A'; x.style.fontWeight = '400'; });
        b.style.background = P('#EEF3EE'); b.style.color = P('#0C1512'); b.style.border = 'none'; b.style.fontWeight = '600';
        onPick(b.getAttribute(attr), b);
      });
    });
  }

  /* ---------- balances everywhere ---------- */
  function paintBalances() {
    $$('[data-bal]').forEach(function (el) {
      var k = el.getAttribute('data-bal');
      if (el.hasAttribute('data-bal-lock')) return;
      var txt = k === 'total' ? '$' + fmt(total()) : (S[k] != null ? SYM[k.toUpperCase()] + fmt(S[k]) : null);
      if (txt == null) return;
      if (S.hidden) { el.textContent = txt.charAt(0) + '••••'; return; }
      if (el.hasAttribute('data-dec')) { var i = txt.lastIndexOf('.'); el.innerHTML = txt.slice(0, i) + '<span style="font-size:' + Math.round(parseFloat(getComputedStyle(el).fontSize) * 0.58) + 'px;opacity:.85">' + txt.slice(i) + '</span>'; }
      else el.textContent = txt;
    });
    $$('[data-alert-chip]').forEach(function (el) {
      if (S.alert) { var last = el.lastChild; if (last && last.nodeType === 3) last.textContent = 'Alert at ' + S.alert.toFixed(4); }
    });
    var ot = $('[data-order-text]');
    if (ot && S.order) {
      var o = S.order;
      ot.textContent = fmt(o.send) + ' ' + o.from + ' to ' + fmt(o.get) + ' ' + o.to + (o.arrived ? ', arrived' : ', arrives by 6 PM');
      if (o.arrived) {
        var title = ot.previousElementSibling; if (title) title.textContent = 'Omar checked your order';
      }
    }
  }
  paintBalances();

  /* ---------- generic controls ---------- */
  $$('[role="switch"]').forEach(function (sw) {
    sw.style.cursor = 'pointer'; sw.tabIndex = 0;
    function paint() {
      var on = sw.getAttribute('aria-checked') === 'true';
      sw.style.background = on ? P('#9CEBB4') : P('#2A3D36');
      var k = sw.firstElementChild; if (k) { k.style.left = on ? '20px' : '2px'; k.style.right = 'auto'; k.style.background = on ? P('#FFFFFF') : P('#C9D3CE'); k.style.transition = 'left .2s'; }
    }
    paint();
    function toggle() { sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); paint(); }
    sw.addEventListener('click', toggle);
    sw.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
  });
  var radios = $$('[role="radio"]');
  radios.forEach(function (r) {
    r.style.cursor = 'pointer'; r.tabIndex = 0;
    r.addEventListener('click', function () {
      radios.forEach(function (x) {
        var on = x === r; x.setAttribute('aria-checked', on ? 'true' : 'false');
        var name = x.querySelector('div > span'); if (name) name.style.fontWeight = on ? '600' : '500';
        var ic = x.lastElementChild; ic.innerHTML = on ? ICON.check : ICON.circle; ic.style.color = on ? P('#9CEBB4') : P('#4A5C55');
      });
      S.lang = r.querySelector('div > span').textContent; save();
    });
  });
  function makeSearch(box, onInput) {
    if (!box) return;
    var span = box.querySelector('span:last-child');
    var input = document.createElement('input');
    input.type = 'search'; input.placeholder = span ? span.textContent : 'Search';
    input.setAttribute('aria-label', input.placeholder);
    input.style.cssText = T('flex:1;min-width:0;height:100%;border:none;outline:none;background:transparent;color:#EEF3EE;font:15px "Funnel Sans",sans-serif');
    if (span) span.replaceWith(input);
    input.addEventListener('input', function () { onInput(input.value.trim().toLowerCase()); });
  }

  /* ---------- shared sheets ---------- */
  function addMoneySheet() {
    var amt = 100, method = 'Apple Pay';
    var methods = [['Apple Pay', 'Instant, no fee'], ['Debit card', 'Visa 4417, instant'], ['Bank transfer', '1 to 2 business days']];
    sheet('Add money', '<div style="display:flex;gap:6px">' + [50, 100, 250, 500].map(function (v) { return chipHtml('$' + v, v === 100, 'data-amt-chip="' + v + '"'); }).join('') + '</div>' +
      '<div style="margin-top:14px">' + methods.map(function (m, i) { return rowHtml('', m[0], m[1], '<span data-mark style="display:flex;color:' + (i === 0 ? P('#9CEBB4') : P('#4A5C55')) + '">' + (i === 0 ? ICON.check : ICON.circle) + '</span>', 'data-method="' + m[0] + '"'); }).join('') + '</div>' +
      ctaHtml('Add $100.00', 'data-go'), function (sh) {
        selectChips(sh, 'data-amt-chip', function (v) { amt = +v; $('[data-go]', sh).textContent = 'Add $' + fmt(amt); });
        $$('[data-method]', sh).forEach(function (b) { b.onclick = function () { method = b.getAttribute('data-method'); $$('[data-method]', sh).forEach(function (x) { var on = x === b; var m = $('[data-mark]', x); m.innerHTML = on ? ICON.check : ICON.circle; m.style.color = on ? P('#9CEBB4') : P('#4A5C55'); }); }; });
        $('[data-go]', sh).onclick = function () { S.usd += amt; save(); paintBalances(); closeSheet(); toast('$' + fmt(amt) + ' added with ' + method); };
      });
  }
  function sendSheet() {
    var people = [['Ama', 'images/ama.jpg'], ['Ken', 'images/ken.jpg'], ['Ruth', 'images/ruth.jpg'], ['Raj', 'images/raj.jpg']];
    var who = 'Ama', amt = 50;
    sheet('Send money', '<div style="display:flex;gap:12px;justify-content:space-between">' + people.map(function (p, i) {
      return '<button data-person="' + p[0] + '" style="display:flex;flex-direction:column;align-items:center;gap:6px;border:none;background:none;color:#EEF3EE;font:500 13px \'Funnel Sans\',sans-serif;cursor:pointer"><span data-ring style="padding:2px;border-radius:32px;background:' + (i === 0 ? 'conic-gradient(from 210deg,#9CEBB4,#D7F27C,#FFD59A,#D9C2FF,#8FD3FF,#9CEBB4)' : 'transparent') + '"><span style="display:block;padding:2px;border-radius:30px;background:#0F1A16">' + avatar(p[1], 52) + '</span></span>' + p[0] + '</button>';
    }).join('') + '<button style="display:flex;flex-direction:column;align-items:center;gap:6px;border:none;background:none;color:#93A39B;font:500 13px \'Funnel Sans\',sans-serif"><span style="width:60px;height:60px;border-radius:30px;border:1px dashed #3A4C45;display:flex;align-items:center;justify-content:center;font-size:24px">+</span>New</button></div>' +
      '<div style="margin-top:18px;display:flex;gap:6px">' + [20, 50, 100, 200].map(function (v) { return chipHtml('$' + v, v === 50, 'data-amt-chip="' + v + '"'); }).join('') + '</div>' +
      '<p style="margin:14px 0 0;font-size:13px;color:#93A39B">From your USD balance, $' + fmt(S.usd) + ' available. No fee between Florin accounts.</p>' +
      ctaHtml('Send $50.00 to Ama', 'data-go'), function (sh) {
        function label() { $('[data-go]', sh).textContent = 'Send $' + fmt(amt) + ' to ' + who; }
        $$('[data-person]', sh).forEach(function (b) { b.onclick = function () { who = b.getAttribute('data-person'); $$('[data-person]', sh).forEach(function (x) { $('[data-ring]', x).style.background = x === b ? 'conic-gradient(from 210deg,#9CEBB4,#D7F27C,#FFD59A,#D9C2FF,#8FD3FF,#9CEBB4)' : 'transparent'; }); label(); }; });
        selectChips(sh, 'data-amt-chip', function (v) { amt = +v; label(); });
        $('[data-go]', sh).onclick = function () { if (amt > S.usd) { toast('Not enough dollars for this transfer'); return; } S.usd -= amt; save(); paintBalances(); closeSheet(); toast('Sent $' + fmt(amt) + ' to ' + who); };
      });
  }
  function requestSheet() {
    sheet('Request money', '<p style="margin:0;font-size:14px;line-height:1.45;color:#B3C2BA">Share your link. Friends can pay you in dollars, euros or pounds.</p>' +
      '<div style="margin-top:16px;height:56px;border-radius:18px;background:#141F1B;border:1px solid #263630;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 16px"><span style="font-size:16px;font-weight:600">florin.app/maya</span>' +
      '<button data-copy style="height:40px;padding:0 16px;border-radius:20px;border:none;background:#EEF3EE;color:#0C1512;font:600 14px \'Funnel Sans\',sans-serif;cursor:pointer">Copy</button></div>' +
      ctaHtml('Share link', 'data-share'), function (sh) {
        $('[data-copy]', sh).onclick = function () { try { navigator.clipboard.writeText('https://florin.app/maya'); } catch (e) {} toast('Link copied'); };
        $('[data-share]', sh).onclick = function () { if (navigator.share) { navigator.share({ title: 'Pay Maya with Florin', url: 'https://florin.app/maya' }).catch(function () {}); } else { toast('Link copied, paste it anywhere'); } closeSheet(); };
      });
  }
  function notificationsSheet() {
    var items = [['Your rate alert is close', 'EUR per USD is 0.9512, your alert is at ' + (S.alert ? S.alert.toFixed(4) : '0.9607'), P('#9CEBB4')],
      ['Omar checked your order', '1,000 USD to 951.20 EUR, today 16:09', P('#9DBDF2')], ['You reached Gold', 'Your exchange fee is now 0.25%', P('#FFD59A')]];
    sheet('Notifications', items.map(function (n) { return rowHtml('<span style="width:10px;height:10px;border-radius:5px;background:' + n[2] + ';flex:none"></span>', n[0], n[1], ''); }).join('') + ctaHtml('See all activity', 'data-all'), function (sh) { $('[data-all]', sh).onclick = function () { location.href = 'activity.html'; }; });
    var dot = $('[data-act="notifications"] span'); if (dot) dot.style.display = 'none';
  }
  function bind(sel, fn) { $$(sel).forEach(function (el) { el.setAttribute('data-bound', ''); el.style.cursor = 'pointer'; el.addEventListener('click', function (e) { e.preventDefault(); fn(el, e); }); }); }
  bind('[data-act="add"], a[href="#add"]', addMoneySheet);
  bind('[data-act="send"], a[href="#send"]', sendSheet);
  bind('[data-act="request"]', requestSheet);
  bind('[data-act="notifications"]', notificationsSheet);

  /* ---------- exchange ---------- */
  if (PAGE === 'exchange') (function () {
    var from = 'USD', to = 'EUR', input = '1000';
    function amount() { var v = parseFloat(input); return isNaN(v) ? 0 : v; }
    function paint() {
      var a = amount(), r = rate(from, to), get = a * r, fee = a * FEE;
      var shown = input === '' ? '0' : input;
      var parts = shown.split('.');
      var intp = Number(parts[0] || 0).toLocaleString('en-US');
      $('[data-amt="send"]').textContent = parts.length > 1 ? intp + '.' + parts[1] : intp;
      $('[data-amt="get"]').textContent = fmt(get);
      $('[data-rate]').textContent = '1 ' + from + ' = ' + r.toFixed(4) + ' ' + to;
      $('[data-fee]').textContent = SYM[from] + fmt(fee);
      $('[data-fee-label]').textContent = 'Gold fee 0.25%' + (S.cashbackOn ? ', cashback applied' : '');
      $('[data-cur-code="send"]').textContent = from; $('[data-cur-code="get"]').textContent = to;
      $('[data-cur-badge="send"]').innerHTML = badge(from); $('[data-cur-badge="get"]').innerHTML = badge(to);
      var over = a + fee > bal(from);
      var bl = $('[data-balline="send"]');
      bl.textContent = over ? 'More than your balance of ' + fmt(bal(from)) + ' ' + from : 'Balance ' + fmt(bal(from)) + ' ' + from;
      bl.style.color = over ? P('#FF9C84') : P('#93A39B');
      $('[data-panel="send"]').style.borderColor = over ? P('#FF7A5C') : P('#3A6B52');
      $('[data-balline="get"]').textContent = 'Balance ' + fmt(bal(to)) + ' ' + to;
      var cta = $('[data-act="review"]');
      var bad = over || a <= 0;
      cta.style.opacity = bad ? '0.45' : '1'; cta.setAttribute('aria-disabled', bad ? 'true' : 'false');
    }
    $$('[data-key]').forEach(function (k) {
      k.addEventListener('click', function () {
        var v = k.getAttribute('data-key');
        if (v === 'del') input = input.slice(0, -1);
        else if (v === '.') { if (input.indexOf('.') < 0) input = (input || '0') + '.'; }
        else {
          if (input.indexOf('.') >= 0 && input.split('.')[1].length >= 2) return;
          if (input.replace('.', '').length >= 9) return;
          input = input === '0' ? v : input + v;
        }
        paint();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (openSheetEl) return;
      var map = { Backspace: 'del', '.': '.', ',': '.' };
      var key = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
      if (key) { var b = $('[data-key="' + key + '"]'); if (b) b.click(); }
    });
    bind('[data-act="swap"]', function () { var t = from; from = to; to = t; input = String(Math.round(amount() * rate(to, from) * 100) / 100 || ''); paint(); });
    bind('[data-pick]', function (el) {
      var side = el.getAttribute('data-pick');
      sheet(side === 'send' ? 'You send' : 'You get', ['USD', 'EUR', 'GBP'].map(function (c) {
        var cur = side === 'send' ? from : to;
        return rowHtml(badge(c, 34, 24, 14), { USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound' }[c], 'Balance ' + SYM[c] + fmt(bal(c)), c === cur ? '<span style="display:flex;color:#9CEBB4">' + ICON.check + '</span>' : '', 'data-cur="' + c + '"');
      }).join(''), function (sh) {
        $$('[data-cur]', sh).forEach(function (b) {
          b.onclick = function () {
            var c = b.getAttribute('data-cur');
            if (side === 'send') { if (c === to) to = from; from = c; } else { if (c === from) from = to; to = c; }
            closeSheet(); paint();
          };
        });
      });
    });
    var timer = $('[data-timer]'), left = +timer.getAttribute('data-timer');
    setInterval(function () { left = Math.max(0, left - 1); timer.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); }, 1000);
    bind('[data-act="review"]', function (el) {
      if (el.getAttribute('aria-disabled') === 'true') { toast(amount() <= 0 ? 'Enter an amount first' : 'That is more than your balance'); return; }
      var a = amount(), get = a * rate(from, to), fee = a * FEE, cb = S.cashbackOn && from === 'USD' ? Math.min(S.cashback, fee) : 0;
      sheet('Check your exchange',
        '<div style="border-radius:18px;background:#141F1B;border:1px solid #22322C;padding:4px 16px">' +
        [['You send', SYM[from] + fmt(a)], ['You get', SYM[to] + fmt(get)], ['Rate', '1 ' + from + ' = ' + rate(from, to).toFixed(4) + ' ' + to], ['Gold fee 0.25%', SYM[from] + fmt(fee)]]
          .concat(cb ? [['Cashback', '−$' + fmt(cb)]] : []).concat([['Arrives', 'Today by 6 PM']])
          .map(function (r, i, arr) { return '<div style="display:flex;justify-content:space-between;padding:12px 0;' + (i < arr.length - 1 ? 'border-bottom:1px solid #22322C;' : '') + 'font-size:15px"><span style="color:#93A39B">' + r[0] + '</span><span style="font-weight:600">' + r[1] + '</span></div>'; }).join('') +
        '</div><p style="margin:12px 0 0;font-size:13px;color:#93A39B">The rate stays locked until the timer runs out.</p>' + ctaHtml('Confirm exchange', 'data-confirm'),
        function (sh) {
          $('[data-confirm]', sh).onclick = function () {
            S[from.toLowerCase()] -= a + fee - cb;
            if (cb) { S.cashback -= cb; S.cashbackOn = false; }
            S.order = { from: from, to: to, send: a, get: get, arrived: false, credited: false };
            save();
            location.href = 'done.html';
          };
        });
    });
    window.__setSend = function (v) { input = String(v); paint(); };
    paint();
  })();

  /* ---------- done ---------- */
  if (PAGE === 'done') (function () {
    var o = S.order || { from: 'USD', to: 'EUR', send: 1000, get: 951.2 };
    var amt = SYM[o.to] + fmt(o.get);
    var note = $('[data-bal]'); if (note) { note.setAttribute('data-bal-lock', ''); note.textContent = SYM[o.to] + fmt(bal(o.to)); }
    $('[data-done-title]').textContent = amt + ' is on its way';
    $('[data-done-chip]').textContent = '+' + amt + ' on the way';
    var t1 = $('[data-step="1"] [data-step-title]'); if (t1) t1.textContent = 'Paid ' + fmt(o.send) + ' ' + o.from;
    var t3 = $('[data-step="3"] [data-step-title]'); if (t3) t3.textContent = amt + ' in your ' + NAME[o.to] + ' balance';
    if (o.arrived) return finish(true);
    setTimeout(function () {
      var s2 = $('[data-step="2"]');
      $('[data-step-title]', s2).textContent = 'Omar checked your order';
      $('[data-step-sub]', s2).textContent = 'Done at 16:09';
    }, 3500);
    setTimeout(function () { finish(false); }, 6500);
    function finish(instant) {
      if (!o.credited) { S[o.to.toLowerCase()] += o.get; o.credited = true; }
      o.arrived = true; S.order = o; save();
      var s3 = $('[data-step="3"]');
      $('[data-step-icon]', s3).innerHTML = '<span style="display:flex">' + ICON.check.replace('width="22" height="22"', 'width="30" height="30"') + '</span>';
      $('[data-step-title]', s3).style.color = P('#EEF3EE');
      $('[data-step-sub]', s3).textContent = 'Arrived 16:10';
      $('[data-done-title]').textContent = amt + ' has arrived';
      $('[data-done-sub]').textContent = 'It is in your ' + NAME[o.to] + ' balance and ready to spend.';
      $('[data-done-chip]').textContent = '+' + amt + ' arrived';
      if (note) { note.textContent = SYM[o.to] + fmt(bal(o.to)); }
      if (!instant) toast(amt + ' arrived in your ' + NAME[o.to] + ' balance');
    }
  })();

  /* ---------- support chat ---------- */
  if (PAGE === 'support') (function () {
    var chat = $('[data-chat]');
    chat.style.bottom = '152px'; chat.style.overflowY = 'auto'; chat.style.paddingBottom = '6px';
    chat.scrollTop = chat.scrollHeight;
    var comp = $('[data-composer]');
    var span = comp.querySelector('span:last-child');
    var input = document.createElement('input');
    input.placeholder = 'Message'; input.setAttribute('aria-label', 'Message');
    input.style.cssText = T('flex:1;min-width:0;border:none;outline:none;background:transparent;color:#EEF3EE;font:15px "Funnel Sans",sans-serif');
    span.replaceWith(input);
    function bubble(text, me) {
      var d = document.createElement('div');
      d.style.cssText = T(me ? 'align-self:flex-end;max-width:250px;padding:10px 14px;border-radius:18px 18px 6px 18px;background:linear-gradient(135deg,#9CEBB4 0%,#D7F27C 100%);color:#0C1512;font-size:15px;line-height:1.4;font-weight:500'
        : 'align-self:flex-start;max-width:262px;padding:10px 14px;border-radius:18px 18px 18px 6px;background:#1B2924;color:#EEF3EE;font-size:15px;line-height:1.4');
      d.textContent = text; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d;
    }
    function reply(q) {
      q = q.toLowerCase();
      if (/fee|cost|charge/.test(q)) return 'As a Gold member you pay 0.25% on every exchange. You see the exact fee before you confirm.';
      if (/alert/.test(q)) return 'Sure. Tap Rate alert on Home and pick your rate, I will make sure you get the notification.';
      if (/thank|that.?s all|bye/.test(q)) return 'Anytime, Maya. Have a lovely evening!';
      if (/where|when|arriv|money/.test(q)) return 'Your euros are already in your balance. You can check them under Home.';
      return 'Got it. Give me a minute to check, I will reply right here.';
    }
    function send(text) {
      text = (text || '').trim(); if (!text) return;
      bubble(text, true); input.value = '';
      var typing = bubble('Omar is typing…', false); typing.style.color = P('#93A39B'); typing.style.fontStyle = 'italic';
      setTimeout(function () { typing.remove(); bubble(reply(text), false); }, 1300);
    }
    bind('[data-act="send-msg"]', function () { send(input.value); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(input.value); });
    $$('[data-quick]').forEach(function (c) { c.style.cursor = 'pointer'; c.addEventListener('click', function () { send(c.textContent); }); });
  })();

  /* ---------- guides ---------- */
  var ARTICLES = {
    'When to exchange before a trip': ['images/guide-airport.jpg', 'Rates move every day, so changing everything at the airport is rarely the best deal. Exchange part of your budget a week or two before you fly and set a rate alert for the rest.', 'Keep a small amount in the local currency for the first day, and pay by card for the rest of the trip.'],
    'Getting paid in euros as a freelancer': ['images/guide-desk.jpg', 'Keep client payments in your euro balance and convert only what you need. That way you choose the moment, not your client.', 'A rate alert tells you when the rate is right for a bigger exchange.'],
    'Card, cash or app: paying abroad without surprises': ['images/guide-cafe.jpg', 'Always pay in the local currency when a card terminal asks. Converting at the terminal usually costs more.', 'Cash is useful for small places, but you rarely need more than a day or two of it.'],
    'Planning a trip budget in two currencies': ['images/guide-map.jpg', 'Split your budget into what you pay before the trip and what you spend there. Exchange the second part gradually.', 'Your Florin balances show both currencies side by side, so you always know what is left.']
  };
  bind('[data-article]', function (el) {
    var t = el.getAttribute('data-article'), a = ARTICLES[t]; if (!a) return;
    sheet('Guide', '<img src="' + a[0] + '" alt="" style="width:100%;height:170px;object-fit:cover;border-radius:18px;display:block">' +
      '<h3 style="margin:16px 0 0;font:700 21px/1.2 \'Funnel Display\',sans-serif">' + t + '</h3>' +
      '<p style="margin:10px 0 0;font-size:15px;line-height:1.55;color:#C8D4CD">' + a[1] + '</p><p style="margin:10px 0 0;font-size:15px;line-height:1.55;color:#C8D4CD">' + a[2] + '</p>');
  });
  if (PAGE === 'guides') (function () {
    var cat = 'All', q = '';
    function filter() {
      $$('[data-cat-item]').forEach(function (it) {
        var ok = (cat === 'All' || it.getAttribute('data-cat-item') === cat) && (!q || it.getAttribute('data-article').toLowerCase().indexOf(q) >= 0);
        it.style.display = ok ? (it.tagName === 'A' && it.style.position === 'relative' ? 'block' : 'flex') : 'none';
      });
    }
    $$('[data-cat]').forEach(function (c) {
      c.style.cursor = 'pointer';
      c.addEventListener('click', function () {
        cat = c.getAttribute('data-cat');
        $$('[data-cat]').forEach(function (x) { var on = x === c; x.style.background = on ? P('#EEF3EE') : 'transparent'; x.style.color = on ? P('#0C1512') : P('#EEF3EE'); x.style.border = on ? 'none' : '1px solid #2E403A'; x.style.fontWeight = on ? '600' : '400'; });
        filter();
      });
    });
    makeSearch($('[data-search="guides"]'), function (v) { q = v; filter(); });
  })();

  /* ---------- language page ---------- */
  if (PAGE === 'index') makeSearch($('[data-search="lang"]'), function (v) {
    $$('[role="radio"]').forEach(function (r) { r.style.display = !v || r.textContent.toLowerCase().indexOf(v) >= 0 ? 'flex' : 'none'; });
  });

  /* ---------- sign up ---------- */
  if (PAGE === 'signup') (function () {
    var ph = $('[data-phone]');
    var input = document.createElement('input');
    input.type = 'tel'; input.value = '(415) 555 0128'; input.setAttribute('aria-label', 'Phone number');
    input.style.cssText = T('flex:1;min-width:0;border:none;outline:none;background:transparent;color:#EEF3EE;font:500 18px "Funnel Sans",sans-serif;letter-spacing:.02em');
    ph.replaceWith(input);
    var caret = input.nextElementSibling; if (caret) caret.remove();
    bind('[data-act="otp"]', function () {
      sheet('Enter the code', '<p style="margin:0;font-size:14px;color:#B3C2BA">We sent it to +1 ' + input.value + '</p>' +
        '<div style="margin-top:18px;display:flex;gap:8px">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span data-d="' + i + '" style="flex:1;height:58px;border-radius:14px;background:#141F1B;border:1px solid #263630;display:flex;align-items:center;justify-content:center;font:700 24px \'Funnel Display\',sans-serif"></span>'; }).join('') + '</div>' +
        '<p data-otp-msg style="margin:14px 0 0;font-size:13px;color:#93A39B">Filling it in from your messages…</p>', function (sh) {
          '482913'.split('').forEach(function (d, i) { setTimeout(function () { var c = $('[data-d="' + i + '"]', sh); c.textContent = d; c.style.borderColor = P('#9CEBB4'); }, 300 + i * 180); });
          setTimeout(function () { $('[data-otp-msg]', sh).textContent = 'Verified. Opening your account…'; $('[data-otp-msg]', sh).style.color = P('#9CEBB4'); }, 1500);
          setTimeout(function () { location.href = 'home.html'; }, 2300);
        });
    });
    bind('[data-act="social"]', function () { toast('Signed in. Welcome to Florin!'); setTimeout(function () { location.href = 'home.html'; }, 900); });
  })();

  /* ---------- rewards ---------- */
  function tiersSheet() {
    var tiers = [['Silver', 'url(images/silver.jpg) center/cover', '0.40% fee, 30 min rate lock', 'Up to $2,000 a quarter'],
      ['Gold', 'url(images/gold.jpg) center/cover', '0.25% fee, 60 min rate lock, 5 free transfers', 'Your tier'],
      ['Diamond', 'url(images/diamond.jpg) center/cover', '0.10% fee, personal manager', 'From $5,000 a quarter']];
    sheet('Tiers', tiers.map(function (t) {
      return rowHtml('<span style="width:56px;height:38px;border-radius:8px;background:' + t[1] + ';flex:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)"></span>', t[0] + (t[0] === 'Gold' ? ' <span style="margin-left:6px;padding:2px 8px;border-radius:10px;background:rgba(255,213,154,.16);color:#FFD59A;font-size:12px;font-weight:600">Current</span>' : ''), t[2], '<span style="font-size:12px;color:#93A39B;max-width:90px;text-align:right">' + t[3] + '</span>');
    }).join('') + '<p style="margin:14px 0 0;font-size:13px;line-height:1.45;color:#93A39B">Your tier is based on how much you exchange each quarter. You need $1,820 more to reach Diamond.</p>');
  }
  bind('[data-act="tiers"]', tiersSheet);
  if (PAGE === 'rewards') (function () {
    var b = $('[data-act="cashback"]');
    function paint() { b.textContent = S.cashbackOn ? 'Applied to next exchange' : 'Use on next exchange'; b.style.background = S.cashbackOn ? P('#9CEBB4') : P('#EEF3EE'); }
    paint();
    b.addEventListener('click', function () { S.cashbackOn = !S.cashbackOn; save(); paint(); toast(S.cashbackOn ? '$' + fmt(S.cashback) + ' cashback will come off your next fee' : 'Cashback saved for later'); });
    var cbAmt = b.previousElementSibling && b.previousElementSibling.lastElementChild; if (cbAmt) cbAmt.textContent = '$' + fmt(S.cashback);
    bind('[data-act="share"]', function () { requestSheet(); });
  })();

  /* ---------- profile ---------- */
  if (PAGE === 'profile') (function () {
    var lv = $('[data-lang-value]'); if (lv) lv.textContent = S.lang;
    var mc = $('[data-main-cur]'); if (mc) mc.textContent = S.mainCur;
    bind('a[href="#lang"]', function () {
      var langs = ['English', 'Español', 'Deutsch', 'Français', 'Polski', 'Українська', 'Português', 'Italiano'];
      sheet('Language', langs.map(function (l) { return rowHtml('', l, '', l === S.lang ? '<span style="display:flex">' + ICON.check + '</span>' : '', 'data-l="' + l + '"'); }).join(''), function (sh) {
        $$('[data-l]', sh).forEach(function (x) { x.onclick = function () { S.lang = x.getAttribute('data-l'); save(); lv.textContent = S.lang; closeSheet(); toast('Language set to ' + S.lang); }; });
      });
    });
    bind('a[href="#currency"]', function () {
      sheet('Main currency', ['USD', 'EUR', 'GBP'].map(function (c) { return rowHtml(badge(c, 34, 24, 14), c, 'Totals on Home are shown in ' + c, c === S.mainCur ? '<span style="display:flex">' + ICON.check + '</span>' : '', 'data-c="' + c + '"'); }).join(''), function (sh) {
        $$('[data-c]', sh).forEach(function (x) { x.onclick = function () { S.mainCur = x.getAttribute('data-c'); save(); mc.textContent = S.mainCur; closeSheet(); }; });
      });
    });
  })();

  /* ---------- wallet ---------- */
  function areaSvg(W, H, vals, lo, hi, target) {
    var pts = vals.map(function (v, i) { return [i * (W / (vals.length - 1)), 8 + (1 - (v - lo) / (hi - lo)) * (H - 16)]; });
    var line = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var area = 'M0,' + H + ' L' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L') + ' L' + W + ',' + H + ' Z';
    var last = pts[pts.length - 1], t = '';
    if (target != null) { var ty = 8 + (1 - (target - lo) / (hi - lo)) * (H - 16); ty = Math.max(2, Math.min(H - 2, ty)); t = '<line x1="0" y1="' + ty.toFixed(1) + '" x2="' + W + '" y2="' + ty.toFixed(1) + '" stroke="#D7F27C" stroke-width="1.4" stroke-dasharray="5 5"></line>'; }
    var id = 'ga' + Math.random().toString(36).slice(2, 7);
    return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" style="display:block;overflow:visible"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CEBB4" stop-opacity=".32"></stop><stop offset="1" stop-color="#9CEBB4" stop-opacity="0"></stop></linearGradient></defs><path d="' + area + '" fill="url(#' + id + ')"></path><polyline points="' + line + '" fill="none" stroke="#9CEBB4" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>' + t + '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4" fill="#9CEBB4" stroke="#0F1A16" stroke-width="2"></circle></svg>';
  }
  function series(n, start, end, wobble, seed) {
    var out = [], x = seed;
    for (var i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; var r = x / 233280 - 0.5; out.push(start + (end - start) * i / (n - 1) + r * wobble); }
    out[n - 1] = end; return out;
  }
  var WEEK = [0.9461, 0.9474, 0.9468, 0.9482, 0.9479, 0.9493, 0.9488, 0.9470, 0.9476, 0.9490, 0.9502, 0.9497, 0.9505, 0.9499, 0.9512];
  var PERIODS = { '1D': [series(24, 0.9498, 0.9512, 0.0012, 3), '+0.15% today'], '1W': [WEEK, '+0.54% this week'], '1M': [series(30, 0.9390, 0.9512, 0.0030, 7), '+1.30% this month'], '1Y': [series(40, 0.9180, 0.9512, 0.0090, 11), '+3.62% this year'] };
  if (PAGE === 'wallet') (function () {
    var box = $('[data-chart="wallet"]');
    var label = box.parentElement.querySelector('span[style*="font-weight: 600"]');
    $$('[data-period]').forEach(function (p) {
      p.style.cursor = 'pointer';
      p.addEventListener('click', function () {
        var k = p.getAttribute('data-period'), d = PERIODS[k];
        $$('[data-period]').forEach(function (x) { var on = x === p; x.style.background = on ? P('#2A3D36') : 'transparent'; x.style.color = on ? P('#EEF3EE') : P('#93A39B'); x.style.fontWeight = on ? '600' : '400'; });
        box.innerHTML = areaSvg(316, 92, d[0], Math.min.apply(null, d[0]), Math.max.apply(null, d[0]));
        if (label) label.textContent = d[1];
      });
    });
    bind('[data-act="more"]', function () {
      sheet('US Dollar account', rowHtml('', 'Download statement', 'November 2026, PDF', '') + rowHtml('', 'Account details', 'Account 4417, held in USD', '') + rowHtml('', 'Hide from Home', 'You can show it again here', ''), function (sh) {
        $$('button', sh).forEach(function (b, i) { if (i === 0) return; b.onclick = function () { closeSheet(); toast(['', 'Statement saved to your files', 'Account details copied', 'Hidden from Home'][i]); }; });
      });
    });
  })();

  /* ---------- rate alert ---------- */
  if (PAGE === 'alert') (function () {
    var NOW = 0.9512, target = S.alert || 0.9607;
    var val = $('[data-alert-value]'), lab = $('[data-alert-label]'), chart = $('[data-chart="alert"]');
    function paint() {
      val.textContent = target.toFixed(4); lab.textContent = 'Your rate ' + target.toFixed(4);
      chart.innerHTML = areaSvg(316, 80, WEEK, 0.9455, Math.max(0.9615, target + 0.0008), target);
    }
    bind('[data-act="alert-dec"]', function () { target = Math.max(0.9, +(target - 0.001).toFixed(4)); paint(); });
    bind('[data-act="alert-inc"]', function () { target = +(target + 0.001).toFixed(4); paint(); });
    var chips = $('[data-alert-pct]').parentElement;
    selectChips(chips, 'data-alert-pct', function (p) {
      if (p === 'Custom') { var v = prompt('Your rate, EUR per USD', target.toFixed(4)); if (v && !isNaN(+v)) target = +(+v).toFixed(4); }
      else target = +(NOW * (1 + parseFloat(p) / 100)).toFixed(4);
      paint();
    });
    bind('[data-act="set-alert"]', function () { S.alert = target; save(); toast('Alert set for ' + target.toFixed(4)); setTimeout(function () { location.href = 'home.html'; }, 900); });
    paint();
  })();


  /* ---------- currency deck (coverflow) ---------- */
  var deckEl = $('[data-deck]');
  if (deckEl && !deckEl.closest('[aria-hidden="true"]')) (function () {
    var slots = $$('[data-slot]', deckEl);
    var POS = [
      'translateX(-176px) translateZ(-150px) rotateY(38deg)',
      'none',
      'translateX(176px) translateZ(-150px) rotateY(-38deg)'
    ];
    var GLOW = { USD: P('#2F7A55'), EUR: P('#3A62A8'), GBP: P('#7A4E96') };
    var order = slots.map(function (s) { return s.getAttribute('data-cur'); });   // [left, center, right]
    if (S.deck && S.deck.length === 3) order = S.deck.slice();
    var byCur = {}; slots.forEach(function (s) { byCur[s.getAttribute('data-cur')] = s; });
    function paint() {
      order.forEach(function (c, i) {
        var el = byCur[c];
        el.style.transform = POS[i];
        el.style.filter = i === 1 ? 'none' : 'brightness(0.62) saturate(0.85)';
        el.style.zIndex = i === 1 ? 3 : 1;
        el.setAttribute('href', 'wallet.html?cur=' + c);
        el.setAttribute('tabindex', i === 1 ? '0' : '-1');
      });
      $$('[data-dot]', deckEl).forEach(function (d, i) {
        var on = d.getAttribute('data-dot') === order[1];
        d.style.width = on ? '18px' : '6px'; d.style.background = on ? P('#EEF3EE') : P('#3A4C45');
      });
      var g = $('[data-deck-glow]', deckEl); if (g) g.style.background = GLOW[order[1]];
      S.deck = order.slice(); save();
    }
    // dots show fixed currency order; map clicks to that currency
    $$('[data-dot]', deckEl).forEach(function (d) { d.style.cursor = 'pointer'; d.style.padding = '0'; });
    function next() { order = [order[1], order[2], order[0]]; paint(); }
    function prev() { order = [order[2], order[0], order[1]]; paint(); }
    function bringToFront(c) { var guard = 0; while (order[1] !== c && guard++ < 3) next(); }
    slots.forEach(function (el) {
      el.addEventListener('click', function (e) {
        var c = el.getAttribute('data-cur');
        if (c !== order[1] || moved) { e.preventDefault(); if (!moved) { if (c === order[2]) next(); else prev(); } }
      });
    });
    $$('[data-dot]', deckEl).forEach(function (d) { d.addEventListener('click', function () { bringToFront(d.getAttribute('data-dot')); }); });
    slots.forEach(function (el) { el.setAttribute('draggable', 'false'); el.addEventListener('dragstart', function (e) { e.preventDefault(); }); });
    $$('img', deckEl).forEach(function (im) { im.setAttribute('draggable', 'false'); });
    // swipe
    var x0 = null, moved = false;
    deckEl.addEventListener('pointerdown', function (e) { x0 = e.clientX; moved = false; });
    deckEl.addEventListener('pointerup', function (e) {
      if (x0 == null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 35) { moved = true; if (dx < 0) next(); else prev(); setTimeout(function () { moved = false; }, 50); }
    });
    deckEl.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });
    // light follows the pointer on the front card
    deckEl.addEventListener('pointermove', function (e) {
      var el = byCur[order[1]], card = el.firstElementChild, r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      if (px < 0 || px > 1 || py < 0 || py > 1) return;
      el.style.transform = 'rotateY(' + ((px - 0.5) * 10).toFixed(1) + 'deg) rotateX(' + ((0.5 - py) * 8).toFixed(1) + 'deg)';
      var sh = $('[data-sheen]', card); if (sh) sh.style.background = 'linear-gradient(115deg, rgba(255,255,255,0) ' + (px * 60) + '%, rgba(255,255,255,0.16) ' + (px * 60 + 14) + '%, rgba(255,255,255,0) ' + (px * 60 + 28) + '%)';
      var hs = $('[data-holo-sheen]', card); if (hs) hs.style.transform = 'translateY(' + ((py - 0.5) * 140 + 30).toFixed(0) + 'px)';
    });
    deckEl.addEventListener('pointerleave', function () { byCur[order[1]].style.transform = 'none'; });
    paint();
  })();

  /* ---------- wallet for any currency ---------- */
  if (PAGE === 'wallet') (function () {
    var m = /cur=(USD|EUR|GBP)/.exec(location.search), cur = m ? m[1] : 'USD';
    var NAMES = { USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound' };
    $$('[data-wallet-card]').forEach(function (c) { c.style.display = c.getAttribute('data-wallet-card') === cur ? 'block' : 'none'; });
    $('[data-wallet-title]').textContent = NAMES[cur];
    var other = cur === 'USD' ? 'EUR' : 'USD';
    $('[data-wallet-pair]').textContent = '1 ' + cur + ' in ' + other;
    $('[data-wallet-rate]').textContent = rate(cur, other).toFixed(4);
    var ex = $('a[href="exchange.html"]'); if (ex) ex.setAttribute('href', 'exchange.html?from=' + cur);
    if (cur !== 'USD') {
      var rows = $$('[data-txn]');
      var swapTile = rows[1] ? rows[1].firstElementChild.outerHTML : '';
      var data = cur === 'EUR'
        ? [[swapTile, 'Exchanged from USD', 'Today 16:09', '+€951.20', true], ['images/ruth.jpg', 'Ruth Keane', 'Received, Monday', '+€60.00', true], ['images/ama.jpg', 'Ama Owusu', 'Sent, last week', '−€25.00', false]]
        : [['images/raj.jpg', 'Raj Mehta', 'Received, Tuesday', '+£40.00', true], [swapTile, 'Exchanged to EUR', 'Last week', '−£120.00', false], ['images/ken.jpg', 'Ken Tanaka', 'Sent, last week', '−£15.00', false]];
      rows.slice(0, 3).forEach(function (r, i) {
        var d = data[i]; if (!d) return;
        var lead = r.firstElementChild;
        var html = d[0].indexOf('images/') === 0 ? avatar(d[0], 40) : d[0];
        var tmp = document.createElement('div'); tmp.innerHTML = html; r.replaceChild(tmp.firstElementChild, lead);
        var title = r.children[1].firstElementChild, sub = title && title.nextElementSibling, amt = r.lastElementChild;
        title.textContent = d[1]; if (sub) sub.textContent = d[2]; amt.textContent = d[3]; amt.style.color = d[4] ? P('#9CEBB4') : P('#EEF3EE');
      });
    }
  })();
  if (PAGE === 'exchange') (function () {
    var m = /from=(USD|EUR|GBP)/.exec(location.search);
    if (m && m[1] !== 'USD') { var b = $('[data-pick="send"]'); if (b) { b.click(); setTimeout(function () { var x = $('[data-cur="' + m[1] + '"]'); if (x) x.click(); }, 50); } }
  })();


  /* ---------- hide balances ---------- */
  var EYE = '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"></path></svg>';
  var EYE_OFF = '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z"></path></svg>';
  $$('[data-act="hide"]').forEach(function (b) { b.innerHTML = S.hidden ? EYE_OFF : EYE; b.setAttribute('aria-label', S.hidden ? 'Show balances' : 'Hide balances'); });
  bind('[data-act="hide"]', function (b) { S.hidden = !S.hidden; save(); b.innerHTML = S.hidden ? EYE_OFF : EYE; b.setAttribute('aria-label', S.hidden ? 'Show balances' : 'Hide balances'); paintBalances(); });

  /* ---------- profile details ---------- */
  function infoRows(rows) {
    return '<div style="border-radius:18px;background:#141F1B;border:1px solid #22322C;padding:2px 16px">' + rows.map(function (r, i) {
      return '<div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;' + (i < rows.length - 1 ? 'border-bottom:1px solid #22322C;' : '') + 'font-size:15px"><span style="color:#93A39B">' + r[0] + '</span><span style="font-weight:600;text-align:right">' + r[1] + '</span></div>';
    }).join('') + '</div>';
  }
  function bar(label, used, max, unit) {
    var pct = Math.min(100, used / max * 100);
    return '<div style="padding:12px 0;border-bottom:1px solid #22322C"><div style="display:flex;justify-content:space-between;font-size:15px"><span>' + label + '</span><span style="color:#93A39B">' + unit + fmt(used).replace('.00', '') + ' of ' + unit + fmt(max).replace('.00', '') + '</span></div>' +
      '<div style="margin-top:8px;height:6px;border-radius:3px;background:#22352E"><div style="width:' + pct + '%;height:6px;border-radius:3px;background:linear-gradient(90deg,#9CEBB4,#D7F27C)"></div></div></div>';
  }
  if (PAGE === 'profile') {
    var rowsP = $$('div').filter(function (d) { return ['47px', '50px', '54px'].indexOf(d.style.height) >= 0 && !d.closest('a'); });
    rowsP.forEach(function (r) {
      var t = (r.innerText || '').split('\n')[0].trim();
      var fn = {
        'Personal details': function () { sheet('Personal details', infoRows([['Name', 'Maya Brooks'], ['Email', 'maya.brooks@mail.com'], ['Phone', '+1 (415) 555 0128'], ['Address', '1180 Valencia St, San Francisco']]) + ctaHtml('Edit details', 'data-edit'), function (sh) { $('[data-edit]', sh).onclick = function () { closeSheet(); toast('Details saved'); }; }); },
        'Payment methods': function () { sheet('Payment methods', [['Visa ending 4417', 'Default for adding money'], ['Apple Pay', 'Instant'], ['Bank account ending 0912', 'Chase, 1 to 2 business days']].map(function (m, i) { return rowHtml('<span style="width:42px;height:30px;border-radius:7px;flex:none;background:' + ['linear-gradient(135deg,#3B7C5B,#1E4433)', P('#EEF3EE'), 'linear-gradient(135deg,#3A63A0,#1E3354)'][i] + '"></span>', m[0], m[1], i === 0 ? '<span style="font-size:12px;color:#9CEBB4;font-weight:600">Default</span>' : ''); }).join('') + ctaHtml('Add a payment method', 'data-add'), function (sh) { $('[data-add]', sh).onclick = function () { closeSheet(); toast('Card added'); }; }); },
        'Limits': function () { sheet('Limits', bar('Exchanges this month', 3180, 10000, '$') + bar('Sending this month', 45.5, 5000, '$') + bar('Adding money today', 250, 2500, '$') + '<p style="margin:14px 0 0;font-size:13px;color:#93A39B">Limits reset on the first of each month. Diamond members get higher limits.</p>'); }
      }[t];
      if (fn) { r.style.cursor = 'pointer'; r.setAttribute('role', 'button'); r.tabIndex = 0; r.addEventListener('click', fn); }
    });
    bind('[aria-label="Edit profile"]', function () { var r = rowsP.filter(function (x) { return /Personal details/.test(x.innerText); })[0]; if (r) r.click(); });
  }

  /* ---------- rewards perks ---------- */
  if (PAGE === 'rewards') {
    var PERKS = {
      'Exchange fee': ['0.25% on every pair', 'Gold members pay 0.25% on every exchange. Silver pays 0.40%, Diamond pays 0.10%.'],
      'Rate lock': ['60 minutes', 'Lock a quote for up to an hour while you check the details. The rate will not change even if the market moves.'],
      'Free transfers': ['3 of 5 left this year', 'Send money to anyone with a Florin account for free. Free transfers reset on January 1.'],
      'Personal manager': ['Unlocks at Diamond', 'A named person on our team who knows your account and helps with larger exchanges. Reach Diamond to unlock it.']
    };
    $$('div').filter(function (d) { return d.style.height === '54px'; }).forEach(function (r) {
      var t = (r.innerText || '').split('\n')[0].trim(), p = PERKS[t]; if (!p) return;
      r.style.cursor = 'pointer'; r.setAttribute('role', 'button'); r.tabIndex = 0;
      r.addEventListener('click', function () { sheet(t, '<p style="margin:0;font:700 26px \'Funnel Display\',sans-serif">' + p[0] + '</p><p style="margin:10px 0 0;font-size:15px;line-height:1.5;color:#C8D4CD">' + p[1] + '</p>' + ctaHtml('See all tiers', 'data-tiers'), function (sh) { $('[data-tiers]', sh).onclick = function () { closeSheet(); setTimeout(tiersSheet, 320); }; }); });
    });
  }

  /* ---------- transaction details ---------- */
  if (PAGE === 'wallet' || PAGE === 'activity') {
    $$('[data-txn]').forEach(function (r) {
      r.style.cursor = 'pointer'; r.setAttribute('role', 'button'); r.tabIndex = 0;
      r.addEventListener('click', function () {
        var last = r.lastElementChild, amtEl = last.tagName === 'DIV' ? last.firstElementChild : last; var title = r.children[1].firstElementChild.textContent, sub = r.children[1].lastElementChild.textContent, amt = amtEl.textContent;
        var lead = r.firstElementChild.outerHTML;
        sheet('Transaction', '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0 16px">' + lead.replace(/width: 40px; height: 40px/g, 'width: 56px; height: 56px').replace(/border-radius: 20px/, 'border-radius: 28px') +
          '<span style="font:700 34px \'Funnel Display\',sans-serif;color:' + (amt.charAt(0) === '+' ? P('#9CEBB4') : P('#EEF3EE')) + '">' + amt + '</span><span style="font-size:15px">' + title + '</span></div>' +
          infoRows([['When', (function (w) { return w.charAt(0).toUpperCase() + w.slice(1); })(sub.replace(/^[A-Za-z]+, /, ''))], ['Status', 'Completed'], ['Reference', 'FL-' + (Math.abs(title.length * 7919) % 900000 + 100000)]]) +
          '<div style="display:flex;gap:8px"><button data-rep style="margin-top:18px;flex:1;height:54px;border-radius:27px;border:none;background:linear-gradient(135deg,#9CEBB4 0%,#D7F27C 100%);color:#0C1512;font:700 16px \'Funnel Sans\',sans-serif;cursor:pointer">Repeat</button><button data-help style="margin-top:18px;flex:1;height:54px;border-radius:27px;border:1px solid #2E403A;background:#141F1B;color:#EEF3EE;font:600 16px \'Funnel Sans\',sans-serif;cursor:pointer">Get help</button></div>',
          function (sh) { $('[data-rep]', sh).onclick = function () { closeSheet(); setTimeout(sendSheet, 320); }; $('[data-help]', sh).onclick = function () { location.href = 'support.html'; }; });
      });
    });
  }

  /* ---------- sign up extras ---------- */
  if (PAGE === 'signup') {
    var ccBtn = $$('button').filter(function (b) { return /^\+\d/.test(b.textContent.trim()); })[0];
    if (ccBtn) {
      ccBtn.setAttribute('data-bound', ''); ccBtn.style.cursor = 'pointer';
      ccBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var list = [['United States', '+1'], ['United Kingdom', '+44'], ['Germany', '+49'], ['Poland', '+48'], ['Ukraine', '+380'], ['Spain', '+34']];
        sheet('Country code', list.map(function (c) { return rowHtml('', c[0], '', '<span style="color:#93A39B">' + c[1] + '</span>', 'data-cc="' + c[1] + '"'); }).join(''), function (sh) {
          $$('[data-cc]', sh).forEach(function (x) { x.onclick = function () { ccBtn.firstChild.textContent = x.getAttribute('data-cc'); closeSheet(); }; });
        });
      });
    }
    $$('a[href="#"]').forEach(function (a) {
      if (!/Terms|Privacy/.test(a.textContent)) return;
      a.setAttribute('data-bound', '');
      a.addEventListener('click', function (e) { e.preventDefault(); sheet(a.textContent, '<p style="margin:0;font-size:15px;line-height:1.55;color:#C8D4CD">This is a concept prototype. In the real app this page would hold the full ' + a.textContent.toLowerCase() + '. Florin and every name, person and amount here are invented.</p>'); });
    });
  }


  if (PAGE === 'exchange') {
    $$('[data-quick-amt]').forEach(function (b) {
      b.style.cursor = 'pointer';
      b.addEventListener('click', function () {
        var code = $('[data-cur-code="send"]').textContent.trim(), k = b.getAttribute('data-quick-amt');
        var max = Math.floor(bal(code) / (1 + FEE) * 100) / 100;
        var v = k === 'max' ? max : Math.floor(bal(code) * (+k) / 100 * 100) / 100;
        window.__setSend && window.__setSend(v.toFixed(2));
      });
    });
  }


  /* ---------- activity filters ---------- */
  if (PAGE === 'activity') (function () {
    var kind = 'all', q = '';
    function filter() {
      $$('[data-txn]').forEach(function (r) {
        var ok = (kind === 'all' || r.getAttribute('data-kind') === kind) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0);
        r.style.display = ok ? 'flex' : 'none';
      });
      $$('[data-group]').forEach(function (g) {
        var n = g.nextElementSibling, any = false;
        while (n && !n.hasAttribute('data-group')) { if (n.hasAttribute('data-txn') && n.style.display !== 'none') any = true; n = n.nextElementSibling; }
        g.style.display = any ? 'block' : 'none';
      });
    }
    $$('[data-kindchip]').forEach(function (c) {
      c.style.cursor = 'pointer';
      c.addEventListener('click', function () {
        kind = c.getAttribute('data-kindchip');
        $$('[data-kindchip]').forEach(function (x) { var on = x === c; x.style.background = on ? P('#EEF3EE') : 'transparent'; x.style.color = on ? P('#0C1512') : P('#EEF3EE'); x.style.border = on ? 'none' : '1px solid #2E403A'; x.style.fontWeight = on ? '600' : '400'; });
        filter();
      });
    });
    makeSearch($('[data-search="activity"]'), function (v) { q = v; filter(); });
  })();


  /* ---------- appearance ---------- */
  $$('[data-theme-value]').forEach(function (el) { el.textContent = LIGHT ? 'Light' : 'Dark'; });
  bind('a[href="#theme"]', function () {
    sheet('Appearance', [['dark', 'Dark', 'Deep green, easy on the eyes at night'], ['light', 'Light', 'Bright and airy for daytime']].map(function (o) {
      var cur = (LIGHT ? 'light' : 'dark') === o[0];
      return rowHtml('<span style="width:42px;height:30px;border-radius:8px;flex:none;border:1px solid #2E403A;background:' + (o[0] === 'dark' ? 'linear-gradient(135deg,#21493A,#0C1512)' : 'linear-gradient(135deg,#D5EEDD,#F4F7F3)') + '"></span>', o[1], o[2], cur ? '<span style="display:flex">' + ICON.check + '</span>' : '', 'data-th="' + o[0] + '"');
    }).join(''), function (sh) {
      $$('[data-th]', sh).forEach(function (x) { x.onclick = function () {
        var t = x.getAttribute('data-th'); S.theme = t; save();
        if ((t === 'light') !== LIGHT) location.href = (t === 'light' ? 'light/' : '../') + PAGE + '.html';
        else closeSheet();
      }; });
    });
  });

  /* ---------- everything else that has no screen yet ---------- */
  $$('a[href="#"], button').forEach(function (el) {
    if (el.closest('[data-sheet]') || el.closest('[aria-hidden="true"]')) return;
    if (el.hasAttribute('data-act') || el.hasAttribute('data-bound') || el.hasAttribute('data-key') || el.hasAttribute('data-pick') || el.hasAttribute('data-article') || el.hasAttribute('data-quick-amt') || el.getAttribute('role') === 'switch') return;
    el.style.cursor = 'pointer';
    el.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      e.preventDefault();
      toast('This part is not in the prototype yet');
    });
  });
})();
