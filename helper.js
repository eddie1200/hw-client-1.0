/* Question Helper script. Loaded by the short bookmarklet, which sets window.__QH first. */
(function(){var C=window.__QH;if(!C)return;(function (CFG) {
  var ID = 'gh-gemini-helper', MK = '__gh_mem', PFX = '__GHMEM__', MAX = 200000;
  var KEY = CFG.key, GEM = CFG.p === 'gemini';
  var old = document.getElementById(ID);
  if (old) { old.remove(); return; }
  var host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;top:0;left:0;';
  var root = host.attachShadow({ mode: 'open' });
  var css = [
    '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '[hidden]{display:none!important}',
    '.p{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(380px,calc(100vw - 24px));max-height:min(82vh,calc(100dvh - 24px));display:flex;flex-direction:column;background:#14161a;color:#e8eaed;border:1px solid #2c3038;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.6);font:15px/1.45 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;overflow:hidden}',
    '.h{display:flex;align-items:center;gap:6px;padding:6px 6px 6px 14px;background:#1b1e24;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.h b{flex:1;font-size:14px;font-weight:600}',
    '.ic{width:44px;height:44px;border:0;border-radius:10px;background:transparent;color:#9aa0a6;font-size:18px;touch-action:manipulation}',
    '.c{display:flex;flex-direction:column;gap:8px;padding:12px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    '.b{min-height:50px;padding:10px 14px;border:0;border-radius:12px;font:600 15px/1.25 inherit;color:#fff;touch-action:manipulation;user-select:none;-webkit-user-select:none}',
    '.b:active{filter:brightness(1.25)}.b:disabled{opacity:.5}',
    '.s{background:#2d4a7a}.d{background:#4a2a2e}.g{background:#1f6b4f}.k{background:#262a31}',
    '.m{font-size:13px;color:#9aa0a6;padding:0 2px}',
    '.o{white-space:pre-wrap;word-break:break-word;background:#0d0f12;border:1px solid #2c3038;border-radius:10px;padding:12px;font-size:14px;user-select:text;-webkit-user-select:text}'
  ].join('');
  root.innerHTML = '<style>' + css + '</style>' +
    '<div class="p" id="p">' +
    '<div class="h" id="h"><b>Question Helper</b><button class="ic" id="min" aria-label="Minimize">&#8211;</button><button class="ic" id="x" aria-label="Close">&#10005;</button></div>' +
    '<div class="c" id="c">' +
    '<button class="b s" id="save">Save Page Text to Memory</button>' +
    '<button class="b d" id="clr">Clear Memory</button>' +
    '<button class="b g" id="ask">Solve Current Question using ' + CFG.model + '</button>' +
    '<div class="m" id="m"></div>' +
    '<div class="o" id="o" hidden></div>' +
    '<button class="b k" id="cp" hidden>Copy answer</button>' +
    '</div></div>';
  document.documentElement.appendChild(host);

  function $(i) { return root.getElementById(i); }
  var p = $('p'), h = $('h'), c = $('c'), m = $('m'), o = $('o'), cp = $('cp'), ask = $('ask');
  var lastSel = '';

  function inHost(n) { return n && (n === host || host.contains(n)); }
  function curSel() {
    var s = window.getSelection();
    if (!s || inHost(s.anchorNode)) return '';
    return s.toString().trim();
  }
  function onSel() { var t = curSel(); if (t) lastSel = t; }
  document.addEventListener('selectionchange', onSel);

  function getMem() {
    var v = '';
    try { v = localStorage.getItem(MK) || ''; } catch (e) {}
    if (!v && String(window.name).indexOf(PFX) === 0) v = window.name.slice(PFX.length);
    return v;
  }
  function setMem(v) {
    try { if (v) localStorage.setItem(MK, v); else localStorage.removeItem(MK); } catch (e) {}
    var n = String(window.name);
    if (!n || n.indexOf(PFX) === 0) window.name = v ? PFX + v : '';
  }
  function memInfo() { return 'Memory: ' + getMem().length.toLocaleString() + ' characters'; }
  function status(t, bad) { m.textContent = t; m.style.color = bad ? '#f28b82' : '#9aa0a6'; }

  function pageText() {
    return (document.body.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function visibleText() {
    var out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var r = document.createRange(), n, i = 0;
    while ((n = w.nextNode()) && i++ < 20000) {
      var t = n.nodeValue.trim();
      var el = n.parentElement;
      if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
      r.selectNodeContents(n);
      var b = r.getBoundingClientRect();
      if (b.width > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth) out.push(t);
    }
    return out.join('\n');
  }

  $('save').addEventListener('click', function () {
    try {
      var t = pageText();
      if (!t) { status('No text found on this page.', 1); return; }
      var mem = getMem();
      mem = (mem ? mem + '\n\n' : '') + '### ' + document.title + ' (' + location.href + ')\n' + t;
      if (mem.length > MAX) mem = mem.slice(-MAX);
      setMem(mem);
      status('Saved ' + t.length.toLocaleString() + ' characters. ' + memInfo());
    } catch (e) { status('Could not save: ' + e.message, 1); }
  });

  $('clr').addEventListener('click', function () {
    setMem('');
    o.hidden = true; cp.hidden = true;
    status('Memory cleared. ' + memInfo());
  });

  ask.addEventListener('click', async function () {
    var q = curSel() || lastSel, src = 'selected text';
    if (!q) { q = visibleText(); src = 'visible text'; }
    if (!q.trim()) { status('Nothing to solve. Select the question text and try again.', 1); return; }
    q = q.slice(0, 30000);
    lastSel = '';
    var mem = getMem();
    ask.disabled = true; o.hidden = true; cp.hidden = true;
    status('Asking the model using ' + src + (mem ? ' and memory' : '') + '...');
    var SYS = 'You solve questions. If saved memory is provided, use it as reference material. State the final answer first, then a brief explanation. If the text holds several questions, answer the one that is most complete on screen. If the question is unclear, say what is missing.';
    var USR = (mem ? 'SAVED MEMORY:\n' + mem + '\n\n' : '') + 'QUESTION:\n' + q;
    try {
      var url, hdr = { 'Content-Type': 'application/json' }, body, txt = '';
      if (GEM) {
        url = 'https://generativelanguage.googleapis.com/v1beta/models/' + CFG.model + ':generateContent';
        hdr['x-goog-api-key'] = KEY;
        body = { systemInstruction: { parts: [{ text: SYS }] }, contents: [{ role: 'user', parts: [{ text: USR }] }], generationConfig: { temperature: 0.2 } };
      } else {
        url = CFG.base.replace(/\/+$/, '') + '/chat/completions';
        hdr['Authorization'] = 'Bearer ' + KEY;
        body = { model: CFG.model, temperature: 0.2, messages: [{ role: 'system', content: SYS }, { role: 'user', content: USR }] };
      }
      var res = await fetch(url, { method: 'POST', headers: hdr, body: JSON.stringify(body) });
      var d = await res.json();
      if (!res.ok) throw new Error((d.error && (d.error.message || d.error)) || 'HTTP ' + res.status);
      if (GEM) {
        var cand = d.candidates && d.candidates[0];
        txt = cand && cand.content && cand.content.parts ? cand.content.parts.map(function (x) { return x.text || ''; }).join('') : '';
      } else {
        txt = d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content || '' : '';
      }
      if (!txt) throw new Error('The model returned no text');
      o.textContent = txt.trim(); o.hidden = false; cp.hidden = false;
      status('Answer from ' + CFG.model + ' using ' + src + '. ' + memInfo());
    } catch (e) {
      status('Request failed: ' + e.message, 1);
    }
    ask.disabled = false;
  });

  cp.addEventListener('click', function () {
    var t = o.textContent;
    var done = function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy answer'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
    else { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} a.remove(); }
  });

  $('min').addEventListener('click', function () { c.hidden = !c.hidden; });
  $('x').addEventListener('click', function () { document.removeEventListener('selectionchange', onSel); host.remove(); });

  h.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button')) return;
    var r = p.getBoundingClientRect();
    p.style.left = r.left + 'px'; p.style.top = r.top + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto';
    var dx = e.clientX - r.left, dy = e.clientY - r.top;
    h.setPointerCapture(e.pointerId);
    function mv(ev) {
      p.style.left = Math.max(0, Math.min(innerWidth - p.offsetWidth, ev.clientX - dx)) + 'px';
      p.style.top = Math.max(0, Math.min(innerHeight - p.offsetHeight, ev.clientY - dy)) + 'px';
    }
    function up() { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); }
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });

  status(memInfo());
})(C);})();
