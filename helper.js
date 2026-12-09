/* Question Helper script. Loaded by the short bookmarklet, which sets window.__QH first. */
(function(){var C=window.__QH;if(!C)return;(function (CFG) {
  var ID = 'gh-gemini-helper', MK = '__gh_mem', PFX = '__GHMEM__', MAX = 200000;
  var KEY = CFG.key, GEM = CFG.p === 'gemini', LIM = GEM ? 120000 : 12000;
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
    '.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.grid .b{min-height:46px;font-size:14px}',
    '.row{display:flex;gap:8px}.in{flex:1;min-width:0;min-height:50px;padding:0 12px;background:#0d0f12;color:#e8eaed;border:1px solid #2c3038;border-radius:12px;font:16px/1.2 inherit}.go{flex:none;padding:10px 18px}',
    '.o{white-space:pre-wrap;word-break:break-word;background:#0d0f12;border:1px solid #2c3038;border-radius:10px;padding:12px;font-size:14px;user-select:text;-webkit-user-select:text}'
  ].join('');
  root.innerHTML = '<style>' + css + '</style>' +
    '<div class="p" id="p">' +
    '<div class="h" id="h"><b>Question Helper</b><button class="ic" id="min" aria-label="Minimize">&#8211;</button><button class="ic" id="x" aria-label="Close">&#10005;</button></div>' +
    '<div class="c" id="c">' +
    '<button class="b s" id="save">Save Page Text to Memory</button>' +
    '<button class="b d" id="clr">Clear Memory</button>' +
    '<button class="b g" id="ask">Solve Current Question using ' + CFG.model + '</button>' +
    '<div class="grid"><button class="b k" id="sum">Summarise</button><button class="b k" id="eli">Explain simply</button><button class="b k" id="def">Define word</button><button class="b k" id="quiz">Quiz me</button></div>' +
    '<div class="row"><input class="in" id="qin" placeholder="Ask your own question..." enterkeyhint="send" autocomplete="off"><button class="b s go" id="go">Ask</button></div>' +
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

  var BASE = 'You help a person understand text from a web page. Be accurate and concise. If saved memory is provided, use it as reference material. ';
  var busy = false;
  function pick(whole) {
    var q = curSel() || lastSel, src = 'selected text';
    if (!q) { if (whole) { q = pageText(); src = 'whole page'; } else { q = visibleText(); src = 'visible text'; } }
    return { q: (q || '').slice(0, 30000), src: src };
  }
  function memBlock() { var mem = getMem(); return mem ? 'SAVED MEMORY:\n' + mem + '\n\n' : ''; }
  function ok(t) { if (!t || !t.trim()) { status('Nothing found. Select some text first.', 1); return false; } return true; }
  async function call(sys, usr, label) {
    if (busy) return;
    busy = true;
    var all = root.querySelectorAll('.b');
    all.forEach(function (x) { x.disabled = true; });
    o.hidden = true; cp.hidden = true;
    status(label);
    if (usr.length > LIM) usr = usr.slice(0, Math.floor(LIM * 0.4)) + '\n\n[...trimmed to fit the provider limit...]\n\n' + usr.slice(-Math.floor(LIM * 0.6));
    try {
      var url, hdr = { 'Content-Type': 'application/json' }, body, txt = '';
      if (GEM) {
        url = 'https://generativelanguage.googleapis.com/v1beta/models/' + CFG.model + ':generateContent';
        hdr['x-goog-api-key'] = KEY;
        body = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: usr }] }], generationConfig: { temperature: 0.2 } };
      } else {
        url = CFG.base.replace(/\/+$/, '') + '/chat/completions';
        hdr['Authorization'] = 'Bearer ' + KEY;
        body = { model: CFG.model, temperature: 0.2, messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }] };
      }
      var res = await fetch(url, { method: 'POST', headers: hdr, body: JSON.stringify(body) });
      var raw = await res.text(), d = {};
      try { d = JSON.parse(raw); } catch (e) {}
      if (!res.ok) {
        var em = d.error && (d.error.message || d.error);
        if (typeof em !== 'string') em = em ? JSON.stringify(em) : raw.slice(0, 200);
        throw new Error('HTTP ' + res.status + ': ' + (em || res.statusText) + (res.status === 429 || res.status === 413 ? ' (rate limit or too much text: select less text or clear memory, then retry)' : ''));
      }
      if (GEM) {
        var cand = d.candidates && d.candidates[0];
        txt = cand && cand.content && cand.content.parts ? cand.content.parts.map(function (x) { return x.text || ''; }).join('') : '';
      } else {
        txt = d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content || '' : '';
      }
      if (!txt) throw new Error('The model returned no text');
      o.textContent = txt.trim(); o.hidden = false; cp.hidden = false;
      status('Done with ' + CFG.model + '. ' + memInfo());
    } catch (e) {
      status('Request failed: ' + e.message + (e.name === 'TypeError' ? ' (blocked by this site, or no network)' : ''), 1);
    }
    all.forEach(function (x) { x.disabled = false; });
    busy = false;
  }

  ask.addEventListener('click', function () {
    var x = pick(false);
    if (!ok(x.q)) return;
    lastSel = '';
    call(BASE + 'State the final answer first, then a brief explanation. If the text holds several questions, answer the one that is most complete on screen. If the question is unclear, say what is missing.', memBlock() + 'QUESTION:\n' + x.q, 'Solving from ' + x.src + '...');
  });
  $('sum').addEventListener('click', function () {
    var x = pick(true);
    if (!ok(x.q)) return;
    call(BASE + 'Summarise the text as 5 short bullet points, then one sentence giving the main idea.', 'TEXT:\n' + x.q, 'Summarising ' + x.src + '...');
  });
  $('eli').addEventListener('click', function () {
    var x = pick(false);
    if (!ok(x.q)) return;
    call(BASE + 'Explain the text in plain, simple language a 12 year old could follow. Add a short everyday example if it helps.', 'TEXT:\n' + x.q, 'Explaining ' + x.src + '...');
  });
  $('def').addEventListener('click', function () {
    var w = curSel() || lastSel;
    if (!ok(w)) return;
    call(BASE + 'Define the word or phrase as it is used in the context. Give its part of speech, a one-line meaning in simple words, and one short example sentence.', 'WORD OR PHRASE: ' + w.slice(0, 300) + '\n\nCONTEXT:\n' + visibleText().slice(0, 3000), 'Defining...');
  });
  $('quiz').addEventListener('click', function () {
    var mem = getMem(), t = mem || pageText().slice(0, 30000);
    if (!ok(t)) return;
    call(BASE + 'Write 5 practice questions that test understanding of the text, mixing recall and inference. Number them. Put the answers at the end under a line that says ANSWERS (cover until ready).', 'TEXT:\n' + t, 'Writing a quiz from ' + (mem ? 'memory' : 'this page') + '...');
  });
  var qin = $('qin');
  ['keydown', 'keyup', 'keypress'].forEach(function (t) {
    qin.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') $('go').click(); });
  });
  $('go').addEventListener('click', function () {
    var question = qin.value.trim();
    if (!question) { status('Type a question first.', 1); return; }
    var sel = curSel() || lastSel;
    var ctx = sel ? 'SELECTED TEXT:\n' + sel.slice(0, 30000) : 'PAGE TEXT:\n' + pageText().slice(0, 20000);
    call(BASE + 'Answer the question using the text and memory. If the answer is not in them, say so, then answer from general knowledge and note that you did.', memBlock() + ctx + '\n\nQUESTION: ' + question, 'Thinking...');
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
