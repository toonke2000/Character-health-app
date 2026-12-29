/* 캐릭터 A·B·C안 비교 화면. 본체(app.js)와 연결되지 않은 미리보기다.
   characterHtml()은 칼로리를 받지 않는다: 먹은 양에 따라 모양이 바뀔 길이 없다. */
(function () {
  'use strict';

  var PLANS = [
    { id: 'a', name: 'A안 · 눈만 있는 오브', desc: '지금 오브에서 별을 빼고 흰 눈 두 점만' },
    { id: 'b', name: 'B안 · 말랑한 모찌', desc: '납작하고 포근한 몸, 점 눈과 작은 미소' },
    { id: 'c', name: 'C안 · 빛 링과 숨은 얼굴', desc: '평소엔 구체, 먹거나 인사할 때만 얼굴' }
  ];
  var STATES = [['idle', '평소'], ['eating', '먹는 중'], ['bowl', '빈 그릇'], ['greet', '인사']];
  var SPEECH = { idle: '안녕! 오늘도 반가워', eating: '제육덮밥 맛있다!', bowl: '같이 먹으니까 좋다!', greet: '왔구나! 오늘도 반가워' };
  var GAUGE_MAX = 1688, GOAL_TOP = 1350, MEAL = { kcal: 650, carb: 85, protein: 30, fat: 21 };
  var OVER_DAY = { kcal: 1480, carb: 190, protein: 66, fat: 48 };
  var EMPTY_DAY = { kcal: 0, carb: 0, protein: 0, fat: 0 };
  var EAT_MS = 1600, GREET_MS = 2200;

  var overDay = false;
  var cols = {};
  var uid = 0;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function use(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  /* ---------- 캐릭터 그림 (148 × 148 기준) ---------- */
  var ART = {
    a: function () {
      return '<span class="orb-sphere"></span><svg viewBox="0 0 148 148"><g class="cmp-face">' +
        '<g class="cmp-open-eyes" fill="var(--cmp-eye)"><ellipse cx="57" cy="76" rx="5.4" ry="7.6"/><ellipse cx="91" cy="76" rx="5.4" ry="7.6"/></g>' +
        '<g class="cmp-happy" fill="none" stroke="var(--cmp-eye)" stroke-width="5" stroke-linecap="round"><path d="M49 79q8-10 16 0M83 79q8-10 16 0"/></g>' +
        '</g></svg>';
    },
    b: function (k) {
      return '<svg viewBox="0 0 148 148"><defs>' +
        '<radialGradient id="mo' + k + '" cx="0.4" cy="0.18" r="0.95"><stop offset="0" stop-color="var(--mochi-top)"/><stop offset="0.45" stop-color="var(--mochi-mid)"/><stop offset="1" stop-color="var(--mochi-low)"/></radialGradient><radialGradient id="sh' + k + '"><stop offset="0.4" stop-color="var(--mochi-shadow)" stop-opacity="0.38"/><stop offset="1" stop-color="var(--mochi-shadow)" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="74" cy="129" rx="60" ry="9" fill="url(#sh' + k + ')"/>' +
        '<path d="M72 30C112 28 143 58 143 93c0 26-24 37-69 37S5 119 5 93C5 60 34 32 72 30z" fill="url(#mo' + k + ')"/>' +
        '<g class="cmp-face"><g fill="var(--mochi-cheek)" opacity="0.5"><ellipse cx="42" cy="95" rx="8" ry="4.6"/><ellipse cx="106" cy="95" rx="8" ry="4.6"/></g>' +
        '<g class="cmp-open-eyes" fill="var(--mochi-face)"><circle cx="56" cy="84" r="4.4"/><circle cx="92" cy="84" r="4.4"/></g>' +
        '<g fill="none" stroke="var(--mochi-face)" stroke-width="3.6" stroke-linecap="round"><path class="cmp-happy" d="M49 86q7-8 14 0M85 86q7-8 14 0"/><path class="cmp-smile" d="M68 92q6 5 12 0"/></g>' +
        '<ellipse class="cmp-chew" cx="74" cy="95" rx="5.4" ry="4.6" fill="var(--mochi-face)"/></g></svg>';
    },
    c: function (k) {
      return '<svg viewBox="0 0 148 148"><defs>' +
        '<linearGradient id="ri' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--orb-lavender)"/><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="1" stop-color="var(--orb-sky)"/></linearGradient>' +
        '<radialGradient id="co' + k + '" cx="0.32" cy="0.26" r="0.9"><stop offset="0" stop-color="var(--orb-lavender)"/><stop offset="0.48" stop-color="var(--orb-periwinkle)"/><stop offset="1" stop-color="var(--orb-blue)"/></radialGradient>' +
        '<radialGradient id="sw' + k + '"><stop offset="0" stop-color="var(--orb-sky)" stop-opacity="0.95"/><stop offset="1" stop-color="var(--orb-sky)" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="lv' + k + '"><stop offset="0" stop-color="var(--orb-lavender)" stop-opacity="0.6"/><stop offset="1" stop-color="var(--orb-lavender)" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="cl' + k + '"><circle cx="74" cy="74" r="56"/></clipPath></defs>' +
        '<g class="cmp-ring" fill="none"><circle cx="74" cy="74" r="69" stroke="var(--orb-periwinkle)" stroke-opacity="0.22" stroke-width="7"/><circle cx="74" cy="74" r="69" stroke="url(#ri' + k + ')" stroke-width="2.6"/></g>' +
        '<circle cx="74" cy="74" r="56" fill="url(#co' + k + ')"/>' +
        '<g clip-path="url(#cl' + k + ')"><g class="cmp-swirl"><ellipse cx="98" cy="98" rx="42" ry="34" fill="url(#sw' + k + ')"/><ellipse cx="46" cy="50" rx="44" ry="36" fill="url(#lv' + k + ')"/></g></g>' +
        '<g class="cmp-face"><g class="cmp-happy" fill="none" stroke="var(--cmp-eye)" stroke-width="4.6" stroke-linecap="round"><path d="M52 74q7-9 14 0M82 74q7-9 14 0"/><path d="M67 86q7 6 14 0"/></g></g></svg>';
    }
  };

  function characterHtml(plan) {
    return '<span class="orb-aura" aria-hidden="true"></span><span class="cmp-body" aria-hidden="true">' + ART[plan](plan + (uid++)) + '</span>';
  }

  /* ---------- 화면 ---------- */
  function columnHtml(p) {
    return '<div class="cmp-col__title"><h2>' + p.name + '</h2><p>' + p.desc + '</p></div>' +
      '<div class="cmp-seg" role="group" aria-label="' + p.name + ' 상태">' +
        STATES.map(function (s) { return '<button type="button" data-state="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<div class="cmp-phone-fit"><div class="phone">' +
        '<div class="status-bar" aria-hidden="true"><span class="status-time tabular">12:40</span><span class="dynamic-island"></span><span class="status-icons">' +
          '<svg class="ios-signal"><use href="#ios-signal"/></svg><svg class="ios-wifi"><use href="#ios-wifi"/></svg><svg class="ios-battery"><use href="#ios-battery"/></svg></span></div>' +
        '<div class="home-header"><p class="home-date">12월 22일 화요일</p><span class="icon-btn-glass"><svg class="icon-md" aria-hidden="true"><use href="#i-profile"/></svg></span></div>' +
        '<section class="stage"><p class="stage-bubble"></p>' +
          '<button type="button" class="orb-wrap cmp-char plan-' + p.id + '" aria-label="캐릭터를 눌러 인사하기">' + characterHtml(p.id) +
            '<span class="orb-action-ring" aria-hidden="true"></span>' +
            '<span class="orb-action-badge" aria-hidden="true">' + use('i-tab-meal') + '</span>' +
            '<span class="orb-prop">' + use('i-bowl') + '<span class="orb-prop__label">빈 그릇</span></span>' +
          '</button><p class="stage-name"></p></section>' +
        '<div inert><div class="undo-toast undo-toast--above-collapsed"><span>점심을 기록했어요</span><span class="undo-toast__action">실행 취소</span></div>' +
        '<section class="expand-sheet"><div class="sheet-handle-btn"><span class="sheet-handle-pill"></span></div><div class="sheet-summary">' +
          '<div class="sheet-top-row"><div class="kcal-readout"><span class="kcal-num tabular"></span><span class="kcal-goal tabular">/ 1,230kcal</span></div>' +
            '<span class="sheet-action-label"><span>자세히</span>' + use('i-chevron-up') + '</span></div>' +
          '<div class="smooth-gauge summary-gauge"><span class="smooth-gauge__zone"></span><span class="smooth-gauge__fill"></span><span class="smooth-gauge__marks"></span></div>' +
          '<p class="summary-macro-line tabular"></p><div class="sheet-divider"></div><div class="cmp-meal"></div></div></section>' +
        '<div class="bottom-nav-wrap"><div class="bottom-nav"><span class="nav-item" aria-current="page">' + use('i-nav-home') + '<span>홈</span></span><span class="nav-item">' + use('i-nav-review') + '<span>돌아보기</span></span><span class="nav-item">' + use('i-nav-character') + '<span>캐릭터</span></span></div><div class="home-indicator"></div></div></div>' +
      '</div></div>' +
      '<p class="cmp-sizes__label">다른 화면에서 쓰는 작은 크기 (82 · 62 · 40)</p>' +
      '<div class="cmp-sizes">' + ['sm', 'xs', 'mini'].map(function (s) {
        return '<div class="orb-wrap orb-wrap--' + s + ' cmp-char cmp-still plan-' + p.id + '">' + characterHtml(p.id) + '</div>'; }).join('') + '</div>';
  }

  function mealRow(logged) {
    return '<div class="meal-row meal-row--quick"><span class="meal-icon' + (logged ? '' : ' meal-icon--active') + '">' + use('i-lunch') + '</span>' +
      '<div class="meal-body">' + (logged
        ? '<span class="meal-text"><span class="meal-title-row"><span class="meal-name">점심</span><svg class="meal-chevron"><use href="#i-chevron"/></svg></span><span class="meal-summary">제육덮밥</span></span><span class="meal-kcal tabular">650kcal</span>'
        : '<span class="meal-name">점심</span>') + '</div>' +
      '<span class="plus-btn' + (logged ? '' : ' plus-btn--accent') + '">' + use('i-plus') + '</span></div>';
  }

  function drawNumbers(col, part) {
    var base = overDay ? OVER_DAY : EMPTY_DAY;
    function at(key) { return Math.round(base[key] + MEAL[key] * part); }
    var kcal = at('kcal');
    var fill = col.q('.smooth-gauge__fill');
    col.q('.kcal-num').textContent = kcal.toLocaleString('ko-KR');
    fill.style.setProperty('--fill', Math.min(100, kcal / GAUGE_MAX * 100) + '%');
    fill.classList.toggle('is-over', kcal > GOAL_TOP);
    col.q('.summary-macro-line').textContent = '탄 ' + at('carb') + 'g · 단 ' + at('protein') + 'g · 지 ' + at('fat') + 'g';
  }

  function setState(id, next) {
    var col = cols[id];
    clearTimeout(col.timer);
    cancelAnimationFrame(col.frame);
    if (next === 'greet') {
      if (col.rest === 'eating') col.rest = 'idle';
      col.timer = setTimeout(function () { setState(id, col.rest); }, GREET_MS);
    } else {
      col.rest = next;
    }
    var eating = next === 'eating';
    var logged = col.rest !== 'idle';

    col.q('.stage').classList.toggle('stage--eating', eating);
    col.all('.cmp-char').forEach(function (el) {
      el.classList.toggle('is-eating', eating);
      el.classList.toggle('is-greeting', next === 'greet');
      el.classList.toggle('is-happy', eating || next === 'greet');
    });
    col.q('.stage .cmp-char').classList.toggle('orb-wrap--md', eating);
    col.q('.orb-action-ring').classList.toggle('hidden', !eating);
    col.q('.orb-action-badge').classList.toggle('hidden', !eating);
    col.q('.undo-toast').classList.toggle('hidden', !eating);
    col.q('.orb-prop').classList.toggle('hidden', eating || !logged);
    col.q('.stage-bubble').textContent = SPEECH[next];
    col.q('.stage-name').textContent = logged ? '몽이 · 6일째 함께' : '몽이 · 5일째 함께';
    col.q('.cmp-meal').innerHTML = mealRow(logged);
    col.all('[data-state]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.state === next)); });

    if (eating && !calm.matches) {
      var start = performance.now();
      (function tick(now) {
        var t = Math.max(0, Math.min(1, (now - start) / EAT_MS));
        drawNumbers(col, t);
        if (t < 1) col.frame = requestAnimationFrame(tick);
      })(start);
    } else {
      drawNumbers(col, logged ? 1 : 0);
    }
    syncAll();
  }

  function pressed(sel, key, value) {
    document.querySelectorAll(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[key] === value)); });
  }

  /* 세 안이 모두 같은 상태일 때만 위쪽 버튼에 표시한다 */
  function syncAll() {
    var now = PLANS.map(function (p) {
      var b = cols[p.id].q('[data-state][aria-pressed="true"]');
      return b && b.dataset.state;
    });
    pressed('[data-all]', 'all', now[0] === now[1] && now[1] === now[2] ? now[0] : '');
  }

  var board = document.getElementById('board');
  var view = window.innerWidth < 700 ? 'a' : 'all';

  function layout() {
    if (window.innerWidth < 700 && view === 'all') view = 'a';
    board.dataset.view = view;
    pressed('[data-view]:not(main)', 'view', view);
    var zoom;
    if (view === 'all') {
      var byWidth = (document.documentElement.clientWidth - 48 - 56) / (390 * 3);
      var byHeight = (window.innerHeight - 230) / 844;
      zoom = Math.min(1, byWidth, Math.max(0.68, byHeight));
    } else {
      zoom = Math.min(1, document.documentElement.clientWidth / 390);
    }
    document.documentElement.style.setProperty('--cmp-zoom', zoom.toFixed(3));
  }

  PLANS.forEach(function (p) {
    var el = document.createElement('section');
    el.className = 'cmp-col';
    el.dataset.plan = p.id;
    el.setAttribute('aria-label', p.name);
    el.innerHTML = columnHtml(p);
    board.appendChild(el);
    cols[p.id] = { rest: 'idle', q: function (s) { return el.querySelector(s); }, all: function (s) { return el.querySelectorAll(s); } };
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-state]');
      if (b) setState(p.id, b.dataset.state);
      else if (ev.target.closest('.stage .cmp-char')) setState(p.id, 'greet');
    });
  });
  PLANS.forEach(function (p) { setState(p.id, 'idle'); });

  document.getElementById('all-seg').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-all]');
    if (b) PLANS.forEach(function (p) { setState(p.id, b.dataset.all); });
  });
  document.getElementById('view-seg').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-view]');
    if (b) { view = b.dataset.view; layout(); }
  });
  document.getElementById('over-day').addEventListener('change', function (ev) {
    overDay = ev.target.checked;
    PLANS.forEach(function (p) { setState(p.id, cols[p.id].rest); });
  });
  window.addEventListener('resize', layout);
  layout();
})();
