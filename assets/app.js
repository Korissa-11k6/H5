/* 替她，再选一次 —— 交互引擎 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var STATE = window.STATE = {};
  var STORE_KEY = 'night147.endings.v2';

  var messagesEl = $('messages');
  var choicesEl = $('choices');
  var promptEl = $('prompt');
  var chapterEl = $('chapter-label');
  var dotsEl = $('chapter-dots');
  var progressEl = $('progress-fill');
  var tapHint = $('tap-hint');

  var runToken = 0;
  var fast = false;
  var timers = [];
  var busy = false;
  var soundOn = true;
  var audioCtx = null;

  /* ── 工具 ─────────────────────────────── */
  function fmt(n) {
    if (!isFinite(n)) n = 0;
    return (Math.round(n * 10) / 10).toString();
  }
  function resolve(v) {
    return typeof v === 'function' ? v(STATE) : v;
  }
  function line() {
    return LINES[STATE.line] || null;
  }
  function resetState(lineKey) {
    STATE = window.STATE = {
      line: lineKey || 'live',
      hours: 0, income: 0, cost: 0, risk: 0, study: 0, promise: 0,
      userSteps: [], stepNo: 0, divergedAt: null, nodeId: null
    };
  }

  function wait(ms) {
    return new Promise(function (res) {
      if (fast) return res();
      var id = setTimeout(function () { res(); }, ms);
      timers.push({ id: id, res: res });
    });
  }
  function flush() {
    fast = true;
    timers.forEach(function (t) { clearTimeout(t.id); t.res(); });
    timers = [];
  }

  /* ── 音效 ─────────────────────────────── */
  function tone(freq, dur, gain, type) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.value = 0.0001;
      o.connect(g); g.connect(audioCtx.destination);
      var t = audioCtx.currentTime;
      g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  function sndMessage() { tone(660, 0.09, 0.03, 'sine'); }
  function sndTap() { tone(320, 0.07, 0.04, 'triangle'); }

  /* ── 屏幕切换 ─────────────────────────── */
  function showPane(id) {
    ['screen-intro', 'screen-choose', 'screen-chat', 'screen-ending'].forEach(function (p) {
      var node = $(p);
      if (!node) return;
      node.classList.toggle('is-active', p === id);
    });
  }

  /* ── 消息渲染 ─────────────────────────── */
  function scrollBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function bubble(m) {
    var row = document.createElement('div');

    if (m.kind === 'stamp') {
      row.className = 'row row--stamp';
      row.innerHTML = '<span class="stamp">' + m.text + '</span>';
      return row;
    }
    if (m.kind === 'system') {
      row.className = 'row row--system';
      row.innerHTML = '<span class="sysline">' + m.text + '</span>';
      return row;
    }
    if (m.kind === 'note') {
      row.className = 'row row--note';
      row.innerHTML = '<p class="note">' + m.text + '</p>';
      return row;
    }
    if (m.kind === 'me') {
      row.className = 'row row--me';
      var b = document.createElement('div');
      b.className = 'bubble bubble--me';
      b.textContent = m.text;
      row.appendChild(b);
      return row;
    }

    row.className = 'row row--in';
    var av = document.createElement('span');
    av.className = 'avatar';
    av.style.background = m.color || '#4a5568';
    av.textContent = m.avatar || (m.name || '?').slice(0, 1);
    var wrap = document.createElement('div');
    wrap.className = 'row__body';
    if (m.name) {
      var nm = document.createElement('span');
      nm.className = 'row__name';
      nm.textContent = m.name;
      wrap.appendChild(nm);
    }
    var bub = document.createElement('div');
    bub.className = 'bubble bubble--in';
    bub.textContent = m.text;
    wrap.appendChild(bub);
    row.appendChild(av);
    row.appendChild(wrap);
    return row;
  }

  function typingRow() {
    var row = document.createElement('div');
    row.className = 'row row--in row--typing';
    row.innerHTML =
      '<span class="avatar" style="background:#4a5568">…</span>' +
      '<div class="bubble bubble--in bubble--typing"><i></i><i></i><i></i></div>';
    return row;
  }

  function append(m, animate) {
    var node = bubble(m);
    if (animate === false) node.classList.add('no-anim');
    messagesEl.appendChild(node);
    scrollBottom();
  }

  /* ── 揭晓卡 / 结算卡 ──────────────────── */
  function appendReveal(c) {
    var r = resolve(c.reveal);
    if (!r) return;
    var row = document.createElement('div');
    row.className = 'row row--reveal no-anim';
    var box = document.createElement('div');
    box.className = 'reveal reveal--' + STATE.line;

    var tag = document.createElement('span');
    tag.className = 'reveal__tag';
    tag.textContent = '她当时的选择';

    var quote = document.createElement('p');
    quote.className = 'reveal__quote';
    quote.textContent = r.quote || '';

    var text = document.createElement('p');
    text.className = 'reveal__text';
    text.textContent = r.text || '';

    var result = document.createElement('p');
    result.className = 'reveal__result';
    result.textContent = r.result || '';

    box.appendChild(tag);
    if (r.quote) box.appendChild(quote);
    box.appendChild(text);
    box.appendChild(result);
    row.appendChild(box);
    messagesEl.appendChild(row);
    scrollBottom();
    sndMessage();
  }

  function appendSettle(c) {
    var s = resolve(c.settle);
    if (!s) return;
    var row = document.createElement('div');
    row.className = 'row row--settle no-anim';
    var box = document.createElement('div');
    box.className = 'settle';

    var tag = document.createElement('span');
    tag.className = 'settle__tag';
    tag.textContent = s.title || '这一步的账';

    box.appendChild(tag);

    var rows = document.createElement('div');
    rows.className = 'settle__rows';
    (s.rows || []).forEach(function (r) {
      var lr = document.createElement('div');
      lr.className = 'settle__row';
      var k = document.createElement('span');
      k.textContent = r.k;
      var v = document.createElement('b');
      v.textContent = r.v;
      if (r.tone === 'bad') v.className = 'is-bad';
      else if (r.tone === 'good') v.className = 'is-good';
      lr.appendChild(k);
      lr.appendChild(v);
      rows.appendChild(lr);
    });
    box.appendChild(rows);

    if (s.note) {
      var note = document.createElement('p');
      note.className = 'settle__note';
      note.textContent = s.note;
      box.appendChild(note);
    }

    row.appendChild(box);
    messagesEl.appendChild(row);
    scrollBottom();
  }

  /* ── 节点播放 ─────────────────────────── */
  function setHeader(node) {
    $('chat-title').textContent = node.title || '';
    $('chat-sub').textContent = node.sub || '';
    $('sb-clock').textContent = node.time || '';
  }

  function setChapter(node) {
    chapterEl.textContent = node.chapter;
    progressEl.style.width = (Math.min(node.step, 4) / 4 * 100) + '%';
    dotsEl.innerHTML = '';
    for (var i = 1; i <= 4; i++) {
      var d = document.createElement('i');
      if (i <= node.step) d.className = 'on';
      if (i === node.step) d.className = 'on now';
      dotsEl.appendChild(d);
    }
  }

  async function playNode(nodeId) {
    var L = line();
    var node = L.nodes[nodeId];
    if (!node) { console.warn('缺少节点', nodeId); return; }

    var token = ++runToken;
    STATE.nodeId = nodeId;
    fast = !!window.__FAST__;
    busy = true;
    timers = [];

    setHeader(node);
    setChapter(node);
    choicesEl.innerHTML = '';
    promptEl.textContent = '';
    promptEl.classList.remove('is-on');
    choicesEl.classList.remove('is-on');
    tapHint.classList.add('is-on');

    var noticeEl = $('notice');
    if (node.notice) {
      noticeEl.textContent = node.notice;
      noticeEl.hidden = false;
    } else {
      noticeEl.hidden = true;
      noticeEl.textContent = '';
    }

    var msgs = resolve(node.messages) || [];
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      if (token !== runToken) return;
      if (m.kind === 'in') {
        if (!fast) {
          var t = typingRow();
          messagesEl.appendChild(t);
          scrollBottom();
          await wait(380);
          if (token !== runToken) return;
          t.remove();
        }
      }
      append(m);
      if (m.kind !== 'stamp' && m.kind !== 'note') sndMessage();
      await wait(m.kind === 'note' ? 760 : 430);
      if (token !== runToken) return;
    }

    tapHint.classList.remove('is-on');
    showChoices(node);
    scrollBottom();
    requestAnimationFrame(scrollBottom);
    setTimeout(scrollBottom, 220);
    busy = false;
  }

  function showChoices(node) {
    var list = resolve(node.choices) || [];
    promptEl.textContent = resolve(node.prompt) || '';
    promptEl.classList.add('is-on');
    choicesEl.innerHTML = '';

    list.forEach(function (c, idx) {
      var btn = document.createElement('button');
      btn.className = 'choice';
      btn.type = 'button';
      btn.style.animationDelay = (idx * 70) + 'ms';
      var note = resolve(c.note);
      btn.innerHTML =
        '<span class="choice__idx">' + String.fromCharCode(65 + idx) + '</span>' +
        '<span class="choice__body"><span class="choice__label"></span>' +
        (note ? '<span class="choice__note"></span>' : '') + '</span>' +
        '<span class="choice__arrow">→</span>';
      btn.querySelector('.choice__label').textContent = resolve(c.label);
      if (note) btn.querySelector('.choice__note').textContent = note;
      btn.addEventListener('click', function () { choose(c); });
      choicesEl.appendChild(btn);
    });
    choicesEl.classList.add('is-on');

    if (window.__AUTOPICK__) {
      var first = choicesEl.querySelector('.choice');
      if (first) setTimeout(function () { first.click(); }, 260);
    }
  }

  function applyEffects(fx) {
    if (!fx) return;
    Object.keys(fx).forEach(function (k) {
      var v = fx[k];
      if (k === 'hours' || k === 'income' || k === 'cost') {
        STATE[k] = (STATE[k] || 0) + v;
      } else if (k === 'risk' || k === 'study') {
        STATE[k] = Math.min(2, (STATE[k] || 0) + v);
      } else {
        STATE[k] = v;
      }
    });
  }

  async function choose(c) {
    if (busy) return;
    busy = true;
    sndTap();

    choicesEl.classList.remove('is-on');
    promptEl.classList.remove('is-on');
    choicesEl.innerHTML = '';

    var said = resolve(c.say);
    if (said) {
      append({ kind: 'me', text: said });
      await wait(420);
    }

    // 记录这一步
    var stepLabel = resolve(c.step);
    STATE.stepNo += 1;
    if (stepLabel) {
      STATE.userSteps.push(stepLabel);
      if (c.real !== true && STATE.divergedAt === null) {
        STATE.divergedAt = STATE.stepNo;
      }
    }

    applyEffects(resolve(c.effects) || {});

    appendReveal(c);
    appendSettle(c);

    if (c.ending) {
      await wait(1200);
      finish(c.ending);
      return;
    }
    if (c.next) {
      await wait(1200);
      playNode(c.next);
      return;
    }
    busy = false;
  }

  /* ── 选人屏 ───────────────────────────── */
  var LINE_ORDER = ['live', 'desk', 'makeup'];

  function renderChoose() {
    var wrap = $('choose-cards');
    wrap.innerHTML = '';
    LINE_ORDER.forEach(function (key) {
      var L = LINES[key];
      var card = L.card;
      var btn = document.createElement('button');
      btn.className = 'ccard ccard--' + key;
      btn.type = 'button';

      var hint = document.createElement('span');
      hint.className = 'ccard__hint';
      hint.textContent = card.hint;

      var name = document.createElement('h3');
      name.className = 'ccard__name';
      name.textContent = L.hero.name;

      var tag = document.createElement('p');
      tag.className = 'ccard__tag';
      tag.textContent = card.tag;

      var desc = document.createElement('p');
      desc.className = 'ccard__desc';
      desc.textContent = card.desc;

      var foot = document.createElement('div');
      foot.className = 'ccard__foot';
      var money = document.createElement('span');
      money.textContent = card.money;
      var risk = document.createElement('em');
      risk.textContent = card.risk;
      foot.appendChild(money);
      foot.appendChild(risk);

      btn.appendChild(hint);
      btn.appendChild(name);
      btn.appendChild(tag);
      btn.appendChild(desc);
      btn.appendChild(foot);
      btn.addEventListener('click', function () { startLine(key); });
      wrap.appendChild(btn);
    });
  }

  /* ── 结局 ─────────────────────────────── */
  function unlock(key) {
    var list = [];
    try { list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); }
    catch (e) { list = []; }
    if (list.indexOf(key) === -1) list.push(key);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {}
    return list;
  }
  function unlocked() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function renderIntroCollected() {
    var list = unlocked();
    var box = $('intro-collected');
    if (!list.length) { box.innerHTML = ''; return; }
    var names = list.map(function (k) { return ENDINGS[k] ? ENDINGS[k].title : ''; }).filter(Boolean);
    box.innerHTML = '<span class="collected__tag">已解锁 ' + list.length + '/' + Object.keys(ENDINGS).length + '</span>' +
      names.slice(0, 6).map(function (n) { return '<span class="collected__chip">' + n + '</span>'; }).join('');
  }

  function renderDual() {
    var L = line();
    var box = $('end-dual');
    var user = STATE.userSteps.slice();
    var real = L.realSteps.slice();

    var cols = '';
    var userCol = user.map(function (s, i) {
      var off = real[i] && s !== real[i];
      return '<li class="' + (off ? 'off' : '') + '">' + s + '</li>';
    }).join('');
    var realCol = real.map(function (s, i) {
      var off = user[i] && s !== user[i];
      return '<li class="' + (off ? 'off' : '') + '">' + s + '</li>';
    }).join('');

    box.innerHTML =
      '<div class="dualtrack__col"><span class="dualtrack__head dualtrack__head--you">你走的</span><ol>' + userCol + '</ol></div>' +
      '<div class="dualtrack__col"><span class="dualtrack__head">' + L.hero.name + ' 走的（真实）</span><ol>' + realCol + '</ol></div>';

    var d = $('end-diverge');
    if (STATE.divergedAt !== null) {
      d.innerHTML = '你们在第 <b>' + STATE.divergedAt + '</b> 步分开——<span>她多做了一个，你没做的动作。</span>';
    } else if (user.length && user.length === real.length) {
      d.innerHTML = '你和她，走了一模一样的路。';
    } else {
      d.innerHTML = '';
    }
  }

  function renderBill() {
    var L = line();
    var rows = L.bill ? L.bill(STATE) : [];
    var html = '';
    rows.forEach(function (r) {
      var tone = r.tone === 'bad' ? ' class="is-bad"' : r.tone === 'good' ? ' class="is-good"' : '';
      html += '<div class="bill__row"><span>' + r.k + '</span><b' + tone + '>' + r.v + '</b></div>';
    });
    $('end-bill').innerHTML = html;
  }

  function renderCompare() {
    var L = line();
    $('end-compare').innerHTML = '<p class="compare__note">' + (L.compare || '') + '</p>';
  }

  function renderCards() {
    $('end-cards').innerHTML = DATA.map(function (d) {
      return '<div class="card">' +
        '<p class="card__num">' + d.num + '</p>' +
        '<p class="card__label">' + d.label + '</p>' +
        '<p class="card__sub">' + d.sub + '</p>' +
        '<p class="card__src">' + d.source + '</p>' +
        '</div>';
    }).join('');
  }

  function renderSources() {
    $('end-sources').innerHTML =
      '<p class="sources__title">数据来源</p>' +
      SOURCES.map(function (s, i) {
        var num = '<span>' + (i + 1) + '</span>';
        if (s.url) {
          return '<a class="sources__item" href="' + s.url + '" target="_blank" rel="noopener">' + num + s.name + '</a>';
        }
        return '<div class="sources__item">' + num + s.name + '</div>';
      }).join('') +
      '<p class="sources__note">本作品中的对话、人物与金额来自 2026 年 11 月采访（人物均为化名）；问卷数据来自本组《大学生副业经历调查》，其余引自上述来源。</p>';
  }

  function finish(key) {
    var e = ENDINGS[key];
    if (!e) { e = ENDINGS.live_scammed; key = 'live_scammed'; }
    STATE.lastEnding = key;
    var L = line();

    showPane('screen-ending');
    $('sb-clock').textContent = '20:00';
    $('end-no').textContent = '结局 · ' + L.hero.name;
    $('end-title').textContent = e.title;
    $('end-tag').textContent = e.tag;
    $('end-body').textContent = e.body(STATE);

    vidSetup();
    renderDual();
    renderBill();
    renderCompare();
    renderCards();
    renderSources();

    var all = unlock(key);
    $('end-collected').textContent = '已解锁 ' + all.length + ' / ' + Object.keys(ENDINGS).length + ' 种结局';

    $('ending-scroll').scrollTop = 0;
    var pane = $('screen-ending');
    pane.classList.remove('is-active');
    void pane.offsetWidth;
    pane.classList.add('is-active');
  }

  /* ── 结局视频 ─────────────────────────── */
  var vidBlock = $('end-video');
  var vid = $('end-video-el');
  var vplayBtn = $('vplay');
  var vsoundBtn = $('vsound');
  var vidBound = false;

  function vidSync() { vsoundBtn.hidden = !(vid.muted && !vid.paused); }
  function vidShowPlay(label) {
    $('vplay-label').textContent = label || '播放';
    vplayBtn.hidden = false;
  }
  function vidPlay(unmute) {
    if (unmute) vid.muted = false;
    var p = vid.play();
    if (p && p.then) p.then(vidSync).catch(function () { vidShowPlay(); });
  }
  function vidSetup() {
    var cfg = window.ENDING_VIDEO || {};
    if (!cfg.src) { vidBlock.hidden = true; return; }
    vidBlock.classList.toggle('vblock--portrait', cfg.aspect !== '16:9' && cfg.aspect !== '4:3');
    vidBlock.style.setProperty('--vid-ratio', cfg.aspect === '16:9' ? '16 / 9' : cfg.aspect === '4:3' ? '4 / 3' : '9 / 16');
    if (!vidBound) {
      vidBound = true;
      vid.muted = true;
      vid.setAttribute('playsinline', '');
      if (cfg.poster) vid.poster = cfg.poster;
      vid.src = cfg.src;
      $('vcap').textContent = cfg.caption || '';
      vid.addEventListener('play', function () { vplayBtn.hidden = true; vidSync(); });
      vid.addEventListener('pause', function () { if (!vid.ended) vidShowPlay('继续'); vidSync(); });
      vid.addEventListener('ended', function () { vidShowPlay('重播'); vsoundBtn.hidden = true; });
      vid.addEventListener('error', function () { vidBlock.hidden = true; });
      vplayBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (vid.ended) { try { vid.currentTime = 0; } catch (err) {} }
        vidPlay(true);
      });
      $('vstage').addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        if (vid.paused) vidPlay(true); else vid.pause();
      });
      vsoundBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        vid.muted = false;
        vidSync();
      });
    }
    vidBlock.hidden = false;
    vidShowPlay('播放');
    if (vid.currentTime > 0.2) { try { vid.currentTime = 0; } catch (err) {} }
    if (cfg.autoplay) {
      setTimeout(function () {
        if (vidBlock.hidden) return;
        var p = vid.play();
        if (p && p.then) p.then(function () { vplayBtn.hidden = true; vidSync(); }).catch(function () {});
      }, 700);
    }
  }
  function vidStop() {
    if (!vidBound) return;
    try { vid.pause(); } catch (err) {}
    vplayBtn.hidden = false;
    vsoundBtn.hidden = true;
  }

  /* ── 启动 ─────────────────────────────── */
  function startLine(key) {
    resetState(key);
    vidStop();
    showPane('screen-chat');
    messagesEl.innerHTML = '';
    playNode(LINES[key].start);
  }

  function backIntro() {
    runToken++;
    busy = false;
    vidStop();
    showPane('screen-intro');
    $('sb-clock').textContent = '22:10';
    renderIntroCollected();
  }

  function backChoose() {
    runToken++;
    busy = false;
    vidStop();
    showPane('screen-choose');
  }

  $('btn-start').addEventListener('click', function () {
    tone(520, 0.12, 0.05, 'sine');
    renderChoose();
    showPane('screen-choose');
  });
  $('btn-back-intro').addEventListener('click', backIntro);
  $('btn-again').addEventListener('click', function () { backChoose(); });
  $('btn-home').addEventListener('click', backIntro);
  $('btn-quit').addEventListener('click', backChoose);

  messagesEl.addEventListener('click', function () {
    if (!busy) return;
    flush();
  });

  $('btn-sound').addEventListener('click', function () {
    soundOn = !soundOn;
    this.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    this.classList.toggle('is-off', !soundOn);
    if (soundOn) tone(520, 0.1, 0.04, 'sine');
  });

  /* ── 预览钩子 ───────────────────────────
   * ?line=makeup&scene=makeup2&fast=1&static=1
   * ?line=desk&ending=desk_steady&static=1
   */
  function bootFromQuery() {
    var p;
    try { p = new URLSearchParams(location.search); } catch (e) { return false; }

    // 分享落地：显示朋友的结果
    var share = p.get('share');
    if (share && ENDINGS[share]) {
      var fe = ENDINGS[share];
      $('friend-result').hidden = false;
      $('friend-text').textContent = '「' + fe.title + '」—— 你也来替她选一次吧。';
    }

    var lineKey = p.get('line');
    var scene = p.get('scene');
    var ending = p.get('ending');
    if (p.get('choose') === '1') {
      renderChoose();
      showPane('screen-choose');
      return true;
    }
    if (!lineKey && !scene && !ending) return false;

    if (p.get('static') === '1') document.documentElement.classList.add('no-motion');
    window.__FAST__ = p.get('fast') === '1';
    window.__AUTOPICK__ = p.get('autopick') === '1';

    if (!lineKey) lineKey = 'live';
    resetState(lineKey);

    if (ending) {
      finish(ending);
      return true;
    }
    showPane('screen-chat');
    messagesEl.innerHTML = '';
    playNode(scene || LINES[lineKey].start);
    return true;
  }

  /* ── 分享 / 邀请 ─────────────────────── */
  var sheet = $('share-sheet');
  var posterEl = $('poster');
  var guideEl = $('guide');
  var toastEl = $('toast');

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }

  function buildShareUrl() {
    var key = STATE.lastEnding || 'live_scammed';
    var base = (location.origin && location.origin !== 'null' && location.origin !== 'file://')
      ? location.origin + location.pathname
      : location.href.split('?')[0];
    return base + '?share=' + encodeURIComponent(key);
  }

  function copyText(txt) {
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? res() : rej(new Error('execCommand'));
      } catch (e) { rej(e); }
    });
  }

  function openShare() {
    var e = ENDINGS[STATE.lastEnding] || ENDINGS.live_scammed;
    var L = line();
    $('share-sub').textContent = '你走到了「' + e.title + '」· ' + L.hero.name;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeShare() { sheet.hidden = true; document.body.style.overflow = ''; }

  function makePoster() {
    var L = line();
    var e = ENDINGS[STATE.lastEnding] || ENDINGS.live_scammed;
    var W = 720, H = 1080;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');

    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#eef3fb');
    g.addColorStop(1, '#d9e5f6');
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    x.fillStyle = '#2f6fe4';
    x.font = '600 26px sans-serif';
    x.fillText('替她，再选一次', 56, 92);

    x.fillStyle = '#17233d';
    x.font = '22px sans-serif';
    x.fillText(L.hero.name + ' · ' + L.card.tag, 56, 138);

    x.fillStyle = '#17233d';
    x.font = 'bold 72px sans-serif';
    x.fillText(e.title, 56, 250);

    x.fillStyle = '#5a6b85';
    x.font = '26px sans-serif';
    var div = STATE.divergedAt
      ? ('你和 ' + L.hero.name + '，在第 ' + STATE.divergedAt + ' 步分开')
      : ('你和 ' + L.hero.name + '，走了一样的路');
    x.fillText(div, 56, 314);

    x.strokeStyle = 'rgba(47,111,228,.4)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(56, 356); x.lineTo(W - 56, 356); x.stroke();

    var rows = (L.bill && L.bill(STATE)) || [];
    var y = 416;
    rows.forEach(function (r) {
      x.fillStyle = '#5a6b85';
      x.font = '22px sans-serif';
      x.fillText(r.k, 56, y);
      x.textAlign = 'right';
      x.fillStyle = r.tone === 'bad' ? '#e0523f' : r.tone === 'good' ? '#1f9d6c' : '#17233d';
      x.font = 'bold 24px sans-serif';
      x.fillText(r.v, W - 56, y);
      x.textAlign = 'left';
      y += 52;
    });

    x.fillStyle = '#2f6fe4';
    x.font = 'bold 28px sans-serif';
    x.fillText('你也来替她选一次 →', 56, H - 72);
    x.fillStyle = '#8b98ad';
    x.font = '18px sans-serif';
    x.fillText('校园副业 · 互动报道', 56, H - 40);

    return c.toDataURL('image/png');
  }

  function showPoster() {
    $('poster-img').src = makePoster();
    posterEl.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closePoster() { posterEl.hidden = true; document.body.style.overflow = ''; }

  function showGuide() {
    closeShare();
    guideEl.hidden = false;
  }
  function closeGuide() { guideEl.hidden = true; }

  $('btn-share').addEventListener('click', openShare);
  $('share-mask').addEventListener('click', closeShare);
  $('share-close').addEventListener('click', closeShare);
  $('share-poster').addEventListener('click', function () { closeShare(); showPoster(); });
  $('poster-mask').addEventListener('click', closePoster);
  $('poster-close').addEventListener('click', closePoster);
  $('share-guide').addEventListener('click', showGuide);
  $('guide-mask').addEventListener('click', closeGuide);
  $('guide-close').addEventListener('click', closeGuide);
  $('share-copy').addEventListener('click', function () {
    copyText(buildShareUrl()).then(function () { toast('邀请链接已复制'); }).catch(function () { toast('复制失败，请用右上角···分享'); });
  });

  /* ── 数据新闻图集 ─────────────────────── */
  var dnEl = $('datanews');
  function renderDataNews() {
    $('datanews-body').innerHTML = DATA_NEWS.map(function (d) {
      return '<img src="' + d.src + '" alt="数据新闻图表" loading="lazy" />';
    }).join('');
  }
  $('btn-data').addEventListener('click', function () {
    renderDataNews();
    dnEl.hidden = false;
    document.body.style.overflow = 'hidden';
  });
  function closeDataNews() { dnEl.hidden = true; document.body.style.overflow = ''; }
  $('datanews-mask').addEventListener('click', closeDataNews);
  $('datanews-close').addEventListener('click', closeDataNews);

  renderIntroCollected();
  bootFromQuery();
})();
