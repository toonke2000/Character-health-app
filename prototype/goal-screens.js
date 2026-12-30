/* 처음 시작 화면, 온보딩, 목표 탭, 목표 고치기
   - 계산과 저장은 goal.js, 홈의 숫자와 막대는 app.js가 맡는다
   - 흐름: 음식 하나로 연습 → 방향 → 성별 → 몸 정보 → 활동량 → 목표 체중과 속도 → 하루 목표 → 홈 */
(function () {
  'use strict';

  var Goal = window.Goal;
  var EAT_MS = 1600;
  var KCAL_STEP = 50;
  var KCAL_MIN = 500;
  var KCAL_MAX = 6000;
  var RATIO_STEP = 5;
  var REPEAT_TAP_MS = 400;

  /* 연습용 음식. 값은 foods/dishes.js의 1인분과 같다 (비빔밥·김밥·김치찌개) */
  var PRACTICE = [
    { name: '비빔밥', amount: '1인분 450g', kcal: 639, carb: 85, protein: 31, fat: 19 },
    { name: '김밥', amount: '1인분 230g', kcal: 322, carb: 46, protein: 11, fat: 10 },
    { name: '김치찌개', amount: '1인분 400g', kcal: 244, carb: 12, protein: 15, fat: 15 }
  ];

  var DIRECTIONS = [
    { id: 'lose', label: '체중을 줄이고 싶어요', sub: '천천히 줄이는 목표를 만들어요' },
    { id: 'keep', label: '지금 체중을 지키고 싶어요', sub: '쓰는 만큼 먹는 목표를 만들어요' },
    { id: 'none', label: '목표 없이 기록만 할래요', sub: '바로 홈으로 가요. 나중에 정해도 돼요' }
  ];
  var SEXES = [
    { id: 'female', label: '여성' },
    { id: 'male', label: '남성' },
    { id: 'unspecified', label: '선택 안 함' }
  ];
  var PREGNANT = [
    { id: 'no', label: '아니요' },
    { id: 'yes', label: '네' },
    { id: 'unspecified', label: '답하지 않을래요' }
  ];
  var ACTIVITIES = [
    { id: 'low', label: '거의 앉아서 지내요', sub: '따로 하는 운동은 없어요' },
    { id: 'light', label: '가볍게 움직여요', sub: '일주일에 1~3일 운동해요' },
    { id: 'active', label: '자주 움직여요', sub: '일주일에 3~5일 운동해요' },
    { id: 'very', label: '아주 많이 움직여요', sub: '거의 매일 힘든 운동을 해요' }
  ];
  var PACES = [
    { id: 0.25, label: '천천히' },
    { id: 0.5, label: '보통' },
    { id: 0.75, label: '조금 빠르게' }
  ];
  var MACROS = [
    { id: 'carb', label: '탄수화물' },
    { id: 'protein', label: '단백질' },
    { id: 'fat', label: '지방' }
  ];
  var BLOCK_TEXT = {
    pregnant: '임신이나 모유 수유 중에는 필요한 열량이 달라서, 앱이 목표를 계산하지 않아요.',
    unknown: '임신이나 모유 수유 중에는 필요한 열량이 달라요. 답을 모르면 맞는 목표를 만들 수 없어서 계산하지 않아요.',
    underAge: '19세가 안 됐다면 필요한 열량이 달라서, 앱이 목표를 계산하지 않아요.'
  };
  /* 고른 것에 맞춘 오브의 혼잣말과 움직임. 고른 답에만 반응하고, 숫자(체중·칼로리)에는 반응하지 않는다 */
  var REACTIONS = {
    direction: {
      lose: ['다이어트가 목적이시군요! 무리 없이 같이 해 봐요', 'hop'],
      keep: ['지금 체중을 지키고 싶으시군요! 좋아요', 'nod'],
      none: ['부담 없이 기록부터 시작해 봐요!', 'wink']
    },
    activity: {
      low: ['실내 활동이 많으시군요! 생활에 맞춰 계산할게요', 'nod'],
      light: ['가볍게 꾸준히 움직이시네요! 좋아요', 'nod'],
      active: ['활동량이 꽤 많으시군요! 든든하게 계산해 드릴게요', 'nod'],
      very: ['운동량이 정말 대단해요! 에너지도 넉넉히 챙겨 드릴게요', 'nod']
    },
    pace: {
      0.25: ['천천히 오래 가는 게 제일 편해요!', 'nod'],
      0.5: ['가장 균형 잡힌 속도예요! 같이 가 봐요', 'nod'],
      0.75: ['조금 속도감을 내고 싶으시군요! 잘 챙겨 드릴게요', 'nod']
    }
  };
  var SEX_REACTION = ['알려 주셔서 감사해요! 잘 기억해 둘게요', 'nod'];
  /* 화면에 막 들어왔을 때의 한 줄 */
  var GREETINGS = {
    direction: '편하게 골라 주세요!',
    sex: '하나만 알려 주세요!',
    body: '편하게 적어 주세요!',
    activity: '가까운 쪽으로 골라 주세요!',
    pace: '편한 속도로 골라 주세요!',
    result: '적어 주신 정보로 하루 목표를 계산했어요!',
    edit: '편하게 바꿔 보세요!'
  };
  var AFTER_BODY = '적어 주신 정보를 바탕으로 딱 맞는 하루 목표 계산에 도움을 드릴게요!';
  var STEP_NUMBER = { direction: 1, sex: 2, body: 3, activity: 4, pace: 5 };

  var app = null;          // app.js가 넘겨 준 연결
  var store = null;
  var step = null;         // 지금 보이는 온보딩 화면. 없으면 null
  var isFirstRun = false;  // 처음 시작한 흐름인가. 목표 탭에서 연 흐름이면 false
  var answers = {};
  var edit = null;         // 고치는 중인 { kcal(글자), ratio }
  var warning = null;
  var practice = null;
  var formError = null;    // { field, text }
  var speech = '';         // 오브 옆 말풍선. 화면을 옮기거나 고를 때만 바뀐다
  var tab = 'home';
  var eatRaf = null;
  var isEating = false;
  var screenChangedAt = -Infinity;

  var phone = document.getElementById('app');
  var els = {
    flow: document.getElementById('flow'),
    main: document.getElementById('flow-main'),
    head: document.getElementById('flow-head'),
    intro: document.getElementById('flow-intro'),
    stage: document.getElementById('flow-stage'),
    bubble: document.getElementById('flow-bubble'),
    orb: document.getElementById('flow-orb'),
    sheet: document.getElementById('flow-sheet'),
    warn: document.getElementById('flow-warn'),
    view: document.getElementById('goal-view'),
    nav: document.querySelector('.bottom-nav')
  };

  /* ---------------------------------------------------------------
     작은 도구
     --------------------------------------------------------------- */
  function fmt(n) { return Number(n).toLocaleString('ko-KR'); }

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  function find(list, id) { return list.filter(function (item) { return item.id === id; })[0]; }

  /* 일주일에 줄어드는 kg. 고른 속도 그대로면 그 값, 아니면 소수 첫째 자리까지 */
  function weeklyText(kg) {
    var picked = PACES.filter(function (p) { return Math.abs(p.id - kg) < 0.01; })[0];
    return String(picked ? picked.id : Math.max(0.1, Math.round(kg * 10) / 10)) + 'kg';
  }

  function todayText(day) {
    var parts = day.split('-');
    return Number(parts[1]) + '월 ' + Number(parts[2]) + '일';
  }

  /* ---------------------------------------------------------------
     화면 조각
     --------------------------------------------------------------- */
  function primary(action, label) {
    return '<button type="button" class="btn-primary flow-btn" data-flow="' + action + '"><span data-live="primary">' + label + '</span></button>';
  }

  function secondary(action, label) {
    return '<button type="button" class="btn-secondary flow-btn" data-flow="' + action + '">' + label + '</button>';
  }

  function textButton(action, label) {
    return '<button type="button" class="flow-text-btn" data-flow="' + action + '">' + label + '</button>';
  }

  function heading(title, why) {
    return '<div class="flow-heading"><h2 class="flow-title" tabindex="-1">' + title + '</h2>' + (why ? '<p>' + why + '</p>' : '') + '</div>';
  }

  function info(text) { return '<p class="flow-info">' + text + '</p>'; }

  function label(text) { return '<p class="flow-label">' + text + '</p>'; }

  /* 하나만 고르는 줄 */
  function row(group, item, isPicked, right) {
    return '<button type="button" class="flow-row' + (isPicked ? ' is-picked' : '') + '" data-pick="' + group + '" data-value="' + item.id + '" aria-pressed="' + isPicked + '">' +
      '<span class="flow-row__text"><b>' + item.label + '</b><small>' + item.sub + '</small></span>' +
      (right ? '<span class="flow-row__right tabular">' + right + '</span>' : '') +
      '<span class="flow-row__mark" aria-hidden="true">' + (isPicked ? icon('i-check') : '') + '</span>' +
      '</button>';
  }

  function chips(group, items, picked, name) {
    return '<div class="choice-group" role="group" aria-label="' + name + '">' + items.map(function (item) {
      var on = item.id === picked;
      return '<button type="button" class="choice-btn flow-chip' + (on ? ' choice-btn--selected' : '') + '" data-pick="' + group + '" data-value="' + item.id + '" aria-pressed="' + on + '">' + item.label + '</button>';
    }).join('') + '</div>';
  }

  function field(id, name, unit, inputmode) {
    var hasError = formError && formError.field === id;
    return '<label class="flow-field"><span>' + name + '</span>' +
      '<span class="flow-field__box"><input id="flow-' + id + '" data-type="' + id + '" value="' + esc(answers.form[id]) + '" inputmode="' + inputmode + '" autocomplete="off"' +
      (hasError ? ' aria-invalid="true" aria-describedby="flow-form-error"' : '') + '><small>' + unit + '</small></span></label>';
  }

  /* 숫자를 직접 적거나 − + 로 바꾸는 칸 */
  function stepper(id, value, unit, name) {
    return '<div class="capsule-stepper flow-stepper">' +
      '<button type="button" class="capsule-stepper__btn" data-nudge="' + id + '" data-dir="-1" aria-label="' + name + ' 줄이기">' + icon('i-minus') + '</button>' +
      '<label class="flow-stepper__value"><input data-type="' + id + '" value="' + esc(value) + '" size="' + Math.max(2, String(value).length) + '" inputmode="numeric" autocomplete="off" aria-label="' + name + '"><small>' + unit + '</small></label>' +
      '<button type="button" class="capsule-stepper__btn" data-nudge="' + id + '" data-dir="1" aria-label="' + name + ' 늘리기">' + icon('i-plus') + '</button>' +
      '</div>';
  }

  function ratioStepper(macro, value) {
    return '<div class="capsule-stepper flow-stepper">' +
      '<button type="button" class="capsule-stepper__btn" data-nudge="' + macro.id + '" data-dir="-1" aria-label="' + macro.label + ' 비율 줄이기">' + icon('i-minus') + '</button>' +
      '<span class="flow-stepper__value tabular"><b>' + value + '</b><small>%</small></span>' +
      '<button type="button" class="capsule-stepper__btn" data-nudge="' + macro.id + '" data-dir="1" aria-label="' + macro.label + ' 비율 늘리기">' + icon('i-plus') + '</button>' +
      '</div>';
  }

  /* 하루 목표 숫자, 범위 띠, 탄단지 */
  function goalNumbers(view) {
    var left = (view.low / view.axisMax * 100).toFixed(1);
    var width = ((view.high - view.low) / view.axisMax * 100).toFixed(1);
    return '<div class="flow-goal">' +
      '<p class="kcal-readout"><span class="kcal-num tabular">' + fmt(view.kcal) + '</span><span class="kcal-goal">kcal</span></p>' +
      '<div class="smooth-gauge flow-gauge" aria-hidden="true" style="--zone-left: ' + left + '%; --zone-width: ' + width + '%;"><span class="smooth-gauge__zone"></span></div>' +
      '<p class="detail-range tabular">목표 범위 ' + fmt(view.low) + '~' + fmt(view.high) + 'kcal</p>' +
      '</div>' +
      '<ul class="flow-macros">' + MACROS.map(function (m) {
        return '<li><span>' + m.label + '</span><b class="tabular">' + view.macros[m.id] + 'g</b></li>';
      }).join('') + '</ul>';
  }

  function lines(items) {
    return '<dl class="flow-lines tabular">' + items.map(function (item) {
      return '<div' + (item[2] ? ' class="is-strong"' : '') + '><dt>' + item[0] + '</dt><dd>' + item[1] + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* ---------------------------------------------------------------
     온보딩 화면. 저마다 { size, title?, bubble?, body, foot }을 돌려준다
     size: intro(큰 오브와 떠 있는 카드) · tall(보통 시트) · low(긴 시트) · blocked(가운데 오브)
     tall과 low에서는 오브가 시트 위 왼쪽에 걸쳐 들여다보고, 말풍선(speech)이 오른쪽에 선다
     --------------------------------------------------------------- */
  var SCREENS = {
    intro: function () {
      return {
        size: 'intro',
        title: '먹은 음식을 고르면<br>숫자가 바로 보여요',
        bubble: '안녕하세요! 하나 골라 볼까요?',
        body: '<div class="flow-heading flow-heading--sm"><h3>하나 눌러 보세요</h3><small>연습이라서 기록에는 남지 않아요</small></div>' +
          '<div class="flow-rows">' + PRACTICE.map(function (food, i) {
            return row('practice', { id: i, label: food.name, sub: food.amount }, false, food.kcal + 'kcal');
          }).join('') + '</div>',
        foot: textButton('to-direction', '연습 없이 시작하기')
      };
    },

    eat: function () {
      return {
        size: 'intro',
        title: '이렇게 한 끼<br>기록이 끝나요',
        bubble: practice.name + ' 맛있어요!',
        body: '<div class="flow-eaten tabular"><p class="kcal-readout"><span id="flow-eat-kcal" class="kcal-num">' + practice.kcal + '</span><span class="kcal-goal">kcal</span></p>' +
          '<p>탄 <span id="flow-eat-carb">' + practice.carb + '</span>g · 단 <span id="flow-eat-protein">' + practice.protein + '</span>g · 지 <span id="flow-eat-fat">' + practice.fat + '</span>g</p></div>' +
          '<p class="flow-next-copy">나에게 맞는 하루 목표도 함께 정해 볼까요? 질문 5개면 돼요.</p>',
        foot: primary('to-direction', '시작하기')
      };
    },

    direction: function () {
      return {
        size: 'tall',
        body: heading('어떻게 쓰고 싶어요?', '고른 것에 맞춰 하루 목표를 계산해요.') +
          '<div class="flow-rows">' + DIRECTIONS.map(function (d) { return row('direction', d, answers.direction === d.id); }).join('') + '</div>',
        foot: primary('next', answers.direction === 'none' ? '목표 없이 시작하기' : '다음')
      };
    },

    sex: function () {
      var asksPregnant = answers.sex && answers.sex !== 'male';
      return {
        size: 'tall',
        body: heading('성별을 알려 주세요', '몸이 쓰는 열량이 성별에 따라 달라서 물어봐요.') +
          chips('sex', SEXES, answers.sex, '성별') +
          (asksPregnant
            ? '<div class="flow-more"><div class="flow-heading flow-heading--sm"><h3>임신 중이거나 모유 수유 중인가요?</h3><small>이때는 필요한 열량이 달라서 물어봐요.</small></div>' + chips('pregnant', PREGNANT, answers.pregnant, '임신이나 모유 수유 여부') + '</div>'
            : ''),
        foot: primary('next', '다음')
      };
    },

    body: function () {
      return {
        size: 'low',
        body: heading('몸 정보를 알려 주세요', '하루에 쓰는 열량을 계산할 때만 써요.') +
          '<div class="flow-form">' + field('birthYear', '태어난 해', '년', 'numeric') +
          '<div class="flow-form__pair">' + field('height', '키', 'cm', 'decimal') + field('weight', '지금 체중', 'kg', 'decimal') + '</div>' +
          '<div data-live="form-error" aria-live="polite">' + (formError ? '<p id="flow-form-error" class="flow-form-error">' + formError.text + '</p>' : '') + '</div></div>' +
          info('적은 내용은 이 휴대폰의 브라우저에만 저장돼요. 다른 곳으로 보내지 않아요.'),
        foot: primary('next', '다음')
      };
    },

    activity: function () {
      return {
        size: 'low',
        body: heading('평소에 얼마나 움직여요?', '딱 맞지 않아도 괜찮아요. 가까운 쪽을 골라 주세요.') +
          '<div class="flow-rows">' + ACTIVITIES.map(function (a) { return row('activity', a, answers.activity === a.id); }).join('') + '</div>',
        foot: primary('next', '다음')
      };
    },

    pace: function () {
      var lightest = Goal.lightestWeight(answers.height);
      var isTooLight = answers.targetWeight !== '' && Number(answers.targetWeight) < lightest.kg;
      return {
        size: 'low',
        body: heading('얼마나, 어떤 속도로 줄일까요?', '언제든 목표 탭에서 바꿀 수 있어요.') +
          '<div>' + label('목표 체중') + stepper('targetWeight', answers.targetWeight, 'kg', '목표 체중') +
          '<div data-live="target-note" aria-live="polite">' + (isTooLight
            ? info('키 ' + answers.height + 'cm에서 ' + lightest.exact + 'kg보다 가벼우면 저체중 범위예요. ' + lightest.kg + 'kg부터 고를 수 있어요.')
            : '') + '</div></div>' +
          '<div>' + label('속도') + '<div class="flow-rows">' + PACES.map(function (p) {
            var plan = Goal.propose(answers, p.id);
            var sub = plan.isFloored
              ? p.id + 'kg 계산이지만 실제로는 약 ' + weeklyText(plan.weekly)
              : '일주일에 약 ' + p.id + 'kg';
            return row('pace', { id: p.id, label: p.label, sub: sub }, answers.pace === p.id, fmt(plan.kcal) + 'kcal');
          }).join('') + '</div></div>',
        foot: primary('next', isTooLight ? lightest.kg + 'kg으로 바꾸기' : '하루 목표 보기')
      };
    },

    /* 줄이는 목표를 만들지 않는 경우: 이미 가볍거나, 쓰는 열량이 안전 기준에 가깝다 */
    keep: function () {
      var isLight = Goal.heaviestTarget(answers.weight) < Goal.lightestWeight(answers.height).kg;
      return {
        size: 'blocked',
        body: heading('지금 체중을 지키는 건 어때요?', isLight
          ? '지금 체중에서 더 줄이면 저체중 범위가 될 수 있어서, 줄이는 목표는 만들지 않아요.'
          : '하루에 쓰는 열량이 약 ' + fmt(Math.round(Goal.dailyBurn(answers) / 10) * 10) + 'kcal예요. 여기서 더 줄이면 필요한 영양소를 채우기 어려워서, 줄이는 목표는 만들지 않아요.') +
          info('체중을 조절하고 싶다면 의사나 영양사와 먼저 상의해 주세요.'),
        foot: primary('choose-keep', '체중 지키는 목표 보기') + textButton('choose-none', '목표 없이 기록만 하기')
      };
    },

    blocked: function () {
      return {
        size: 'blocked',
        body: heading('지금은 기록만 함께할게요', BLOCK_TEXT[Goal.blockReason(answers)]) +
          '<p class="flow-next-copy">식사 기록과 칼로리, 탄단지는 그대로 볼 수 있어요.</p>' +
          info('체중을 조절하고 싶다면 의사나 영양사와 먼저 상의해 주세요.'),
        foot: primary('accept-blocked', '목표 없이 시작하기')
      };
    },

    result: function () {
      var plan = Goal.propose(answers);
      var burn = Math.round(plan.burn / 10) * 10;
      var items = [['하루에 쓰는 열량', '약 ' + fmt(burn) + 'kcal']];
      if (plan.cut) items.push(['일주일에 ' + answers.pace + 'kg 줄이기', '− ' + fmt(Math.round(plan.cut)) + 'kcal']);
      items.push(['하루 목표', fmt(plan.kcal) + 'kcal', true]);
      return {
        size: 'low',
        body: heading('하루 목표를 만들었어요') +
          goalNumbers(Goal.view({ kcal: plan.kcal, ratio: Goal.DEFAULT_RATIO }, answers)) +
          lines(items) +
          (plan.isFloored
            ? info('그대로 계산하면 ' + fmt(plan.raw) + 'kcal라서 ' + fmt(plan.kcal) + 'kcal로 맞췄어요.' + (plan.cut ? ' 일주일에 약 ' + weeklyText(plan.weekly) + ' 속도가 돼요.' : ''))
            : '') +
          '<p class="flow-caption">계산으로 어림한 값이라 실제와 다를 수 있어요.<br>언제든 바꿀 수 있어요.</p>',
        foot: primary('accept-goal', '이 목표로 시작하기') + textButton('open-edit', '직접 고치기')
      };
    },

    edit: function () {
      var kcal = Number(edit.kcal);
      var r = Goal.range(kcal, Goal.floorOf(profileInUse()));
      var g = Goal.grams(kcal, edit.ratio);
      return {
        size: 'low',
        body: heading('목표 고치기') +
          '<div>' + label('하루 칼로리') + stepper('kcal', edit.kcal, 'kcal', '하루 칼로리') +
          '<p class="flow-caption tabular"><span data-live="edit-range">' + (kcal >= KCAL_MIN ? '목표 범위 ' + fmt(r.low) + '~' + fmt(r.high) + 'kcal · ' : '') + '</span>한 번에 50kcal씩 바뀌어요</p></div>' +
          '<div>' + label('탄수화물 · 단백질 · 지방의 비율') + '<div class="flow-ratios">' + MACROS.map(function (m) {
            return '<div class="flow-ratio"><p><b>' + m.label + '</b><small class="tabular" data-live="g-' + m.id + '">' + g[m.id] + 'g</small></p>' + ratioStepper(m, edit.ratio[m.id]) + '</div>';
          }).join('') + '</div>' +
          '<p class="flow-caption">' + (Goal.outOfRange(edit.ratio).length
            ? '권장 비율은 탄 50~65 · 단 10~20 · 지 15~30%예요.'
            : '합이 100%가 되게 나머지는 자동으로 맞춰요.') + '</p></div>',
        foot: primary('save-edit', '저장하기')
      };
    }
  };

  /* 목표 고치기에서 쓰는 내 정보: 온보딩 중이면 방금 답한 것, 아니면 저장된 것 */
  function profileInUse() { return edit && edit.fromResult ? answers : store.profile; }

  /* ---------------------------------------------------------------
     그리기
     --------------------------------------------------------------- */
  function renderHead() {
    var hasBack = step !== 'intro' && step !== 'eat';
    var number = STEP_NUMBER[step];
    var total = answers.direction === 'keep' ? 4 : 5;
    var dots = '';
    for (var i = 1; i <= total; i++) dots += '<span' + (i <= number ? ' class="is-on"' : '') + '></span>';
    els.head.innerHTML =
      (hasBack ? '<button type="button" class="icon-btn-glass" data-flow="back" aria-label="뒤로">' + icon('i-back') + '</button>' : '<span></span>') +
      (number ? '<div class="flow-dots" role="img" aria-label="질문 ' + total + '개 중 ' + number + '번째">' + dots + '</div>' : '<span></span>') +
      (number && isFirstRun ? '<button type="button" class="flow-skip" data-flow="skip">건너뛰기</button>' : '<span></span>');
  }

  function sheetHtml(screen) {
    return '<div class="flow-sheet__body">' + screen.body + '</div><div class="flow-sheet__foot">' + screen.foot + '</div>';
  }

  function render() {
    var isOpen = step !== null;
    els.flow.classList.toggle('hidden', !isOpen);
    phone.classList.toggle('is-flow', isOpen);
    phone.classList.toggle('is-goal-tab', !isOpen && tab === 'goal');
    renderTab();
    if (!isOpen) return;

    var screen = SCREENS[step]();
    var hadFocus = els.sheet.contains(document.activeElement) ? document.activeElement : null;
    var focusKey = hadFocus && ['data-pick', 'data-nudge', 'data-flow', 'data-type'].filter(function (a) { return hadFocus.hasAttribute(a); })[0];
    var oldBody = els.sheet.querySelector('.flow-sheet__body');
    var scroll = oldBody ? oldBody.scrollTop : 0;
    var isNew = els.flow.getAttribute('data-step') !== step;

    els.flow.setAttribute('data-step', step);
    els.flow.className = 'flow flow--' + screen.size;
    renderHead();
    els.intro.innerHTML = screen.title ? '<h2 class="flow-intro__title" tabindex="-1">' + screen.title + '</h2>' : '';
    var bubble = screen.bubble || speech;
    if (els.bubble.textContent !== bubble) els.bubble.textContent = bubble;
    els.bubble.classList.toggle('hidden', !bubble);
    els.stage.classList.toggle('is-eating', isEating);
    els.stage.classList.toggle('stage--eating', isEating);
    els.sheet.innerHTML = sheetHtml(screen);

    if (isNew) {
      screenChangedAt = performance.now();
      els.sheet.classList.remove('is-entering');
      void els.sheet.offsetWidth; // 나타나는 움직임을 처음부터 다시 한다
      els.sheet.classList.add('is-entering');
      els.flow.querySelector('.flow-title, .flow-intro__title').focus({ preventScroll: true });
      return;
    }
    els.sheet.querySelector('.flow-sheet__body').scrollTop = scroll;
    if (!focusKey) return;
    var same = Array.prototype.filter.call(els.sheet.querySelectorAll('[' + focusKey + ']'), function (el) {
      return ['data-pick', 'data-value', 'data-nudge', 'data-dir', 'data-flow', 'data-type'].every(function (a) {
        return el.getAttribute(a) === hadFocus.getAttribute(a);
      });
    })[0];
    if (same) same.focus({ preventScroll: true });
  }

  /* 글자를 적는 동안에는 적는 칸을 다시 만들지 않고, 딸린 숫자와 안내만 바꾼다 */
  function renderLive() {
    var draft = document.createElement('div');
    draft.innerHTML = sheetHtml(SCREENS[step]());
    draft.querySelectorAll('[data-live]').forEach(function (next) {
      var now = els.sheet.querySelector('[data-live="' + next.getAttribute('data-live') + '"]');
      if (now.innerHTML !== next.innerHTML) now.innerHTML = next.innerHTML;
    });
  }

  function go(next) {
    app.hideNotice();
    speech = step === 'body' && next === 'activity' ? AFTER_BODY : GREETINGS[next] || '';
    step = next;
    formError = null;
    saveDraft();
    render();
  }

  /* 처음 시작한 흐름만 답을 남겨 이어서 하게 한다. 다시 계산하기는 끝낼 때까지 지금 목표를 건드리지 않는다 */
  function saveDraft() {
    if (!isFirstRun || !STEP_NUMBER[step] && ['keep', 'blocked', 'result'].indexOf(step) < 0) return;
    store.draft = { step: step, answers: answers };
    Goal.write(store);
  }

  /* ---------------------------------------------------------------
     목표 탭
     --------------------------------------------------------------- */
  function renderTab() {
    els.view.classList.toggle('hidden', step !== null || tab !== 'goal');
    els.nav.querySelectorAll('[data-tab]').forEach(function (btn) {
      if (btn.getAttribute('data-tab') === tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (tab !== 'goal') return;

    var goal = Goal.current(store);
    var body;
    if (goal && goal.kcal) {
      var p = store.profile;
      var weekly = Goal.weeklyLoss(goal.burn, goal.kcal);
      var items = [['방향', p.direction === 'lose' ? '체중 줄이기' : '체중 지키기']];
      if (p.direction === 'lose') items.push(['목표 체중', p.targetWeight + 'kg']);
      if (p.direction === 'lose' && weekly >= 0.05) {
        items.push(['속도', '일주일에 약 ' + (goal.kcal === Goal.propose(p).raw && !goal.isManual ? p.pace + 'kg' : weeklyText(weekly))]);
      }
      items.push(['시작한 날', todayText(goal.from)]);
      body = '<div>' + label('하루 목표') + goalNumbers(Goal.view(goal, p)) + '</div>' + lines(items) +
        '<div class="flow-sheet__foot">' + primary('open-edit', '목표 고치기') + textButton('recalculate', '내 정보로 다시 계산하기') + '</div>';
    } else {
      var why = goal && BLOCK_TEXT[goal.reason];
      body = '<div class="flow-heading"><h2>아직 하루 목표가 없어요</h2><p>' + (why || '정하지 않아도 기록은 그대로 할 수 있어요. 질문 몇 개에 답하면 하루 목표를 만들어 드려요.') + '</p></div>' +
        '<div class="flow-sheet__foot">' + primary('recalculate', why ? '내 정보 다시 적기' : '하루 목표 만들기') + '</div>';
    }
    els.view.innerHTML = '<h1 id="goal-view-title" class="home-date goal-view__title" tabindex="-1">목표</h1>' +
      '<div class="goal-view__orb"><div class="orb-wrap orb-wrap--sm" role="img" aria-label="함께하는 파란 친구"><span class="orb-aura" aria-hidden="true"></span><span class="orb-sphere"><span class="char-mount">' + window.createCharacterSvg('goal') + '</span></span></div></div>' +
      '<div class="goal-card">' + body + '</div>';
  }

  function openTab(next, moveFocus) {
    tab = next;
    step = null;
    els.flow.removeAttribute('data-step');
    render();
    if (moveFocus && tab === 'goal') document.getElementById('goal-view-title').focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------
     연습으로 한 번 먹어 보기
     --------------------------------------------------------------- */
  function stopEating() {
    if (eatRaf !== null) cancelAnimationFrame(eatRaf);
    eatRaf = null;
    isEating = false;
    els.stage.classList.remove('is-eating', 'stage--eating');
  }

  function startEating(food) {
    practice = food;
    isEating = true;
    go('eat');
    var isStill = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var began = performance.now();
    function frame(now) {
      var t = Math.min(1, Math.max(0, (now - began) / EAT_MS));
      var eased = isStill ? 1 : 1 - Math.pow(1 - t, 3);
      ['kcal', 'carb', 'protein', 'fat'].forEach(function (key) {
        document.getElementById('flow-eat-' + key).textContent = Math.round(food[key] * eased);
      });
      if (t < 1) eatRaf = requestAnimationFrame(frame);
      else stopEating();
    }
    frame(began);
  }

  /* ---------------------------------------------------------------
     다음 · 뒤로
     --------------------------------------------------------------- */
  function parseBody() {
    var f = answers.form;
    var year = Goal.thisYear();
    var birthYear = /^\d{4}$/.test(f.birthYear) ? Number(f.birthYear) : 0;
    if (birthYear < year - 100 || birthYear > year) return { field: 'birthYear', text: '태어난 해를 네 자리로 적어 주세요. 예: 1999' };
    answers.birthYear = birthYear;
    if (Goal.maybeUnderAge(birthYear)) return null;
    var height = Number(f.height);
    var weight = Number(f.weight);
    if (!(height >= 120 && height <= 220)) return { field: 'height', text: '키는 120~220cm 사이로 적어 주세요.' };
    if (!(weight >= 30 && weight <= 250)) return { field: 'weight', text: '체중은 30~250kg 사이로 적어 주세요.' };
    if (answers.height !== height || answers.weight !== weight) answers.targetWeight = null;
    answers.height = height;
    answers.weight = weight;
    return null;
  }

  function next() {
    if (step === 'direction') {
      if (!answers.direction) return app.notice('하나 골라 주세요');
      if (answers.direction === 'none') return finishWithoutGoal('chosen');
      answers.cameFromKeep = false;
      return go('sex');
    }
    if (step === 'sex') {
      if (!answers.sex) return app.notice('하나 골라 주세요');
      if (answers.sex !== 'male' && !answers.pregnant) return app.notice('임신이나 모유 수유 여부도 골라 주세요');
      /* 태어난 해는 다음 화면에서 다시 확인하므로 여기서는 보지 않는다 */
      return go(Goal.blockReason({ sex: answers.sex, pregnant: answers.pregnant }) ? 'blocked' : 'body');
    }
    if (step === 'body') {
      formError = parseBody();
      if (formError) {
        var wrong = formError.field;
        render();
        document.getElementById('flow-' + wrong).focus();
        return undefined;
      }
      return go(Goal.blockReason(answers) ? 'blocked' : 'activity');
    }
    if (step === 'activity') {
      if (!answers.activity) return app.notice('하나 골라 주세요');
      if (answers.direction !== 'lose') return go('result');
      if (!Goal.canLose(answers)) return go('keep');
      if (!answers.targetWeight) answers.targetWeight = Math.min(Goal.heaviestTarget(answers.weight), Math.max(Goal.lightestWeight(answers.height).kg, Math.round(answers.weight * 0.93)));
      if (!answers.pace) answers.pace = 0.5;
      return go('pace');
    }
    if (step === 'pace') {
      var target = Number(answers.targetWeight);
      var lightest = Goal.lightestWeight(answers.height).kg;
      if (!target) return app.notice('목표 체중을 적어 주세요');
      if (target < lightest) {
        answers.targetWeight = lightest;
        saveDraft();
        return render();
      }
      if (target > Goal.heaviestTarget(answers.weight)) return app.notice('목표 체중은 지금 체중보다 가볍게 적어 주세요');
      answers.targetWeight = target;
      return go('result');
    }
    return undefined;
  }

  function back() {
    if (step === 'edit') {
      if (edit.fromResult) { edit = null; return go('result'); }
      edit = null;
      return openTab('goal', true);
    }
    if (step === 'direction' && !isFirstRun) return openTab('goal', true);
    if (step === 'keep') return go('activity');
    if (step === 'blocked') return go(answers.sex !== 'male' && answers.pregnant !== 'no' ? 'sex' : 'body');
    if (step === 'result') {
      if (answers.cameFromKeep) {
        answers.direction = 'lose';
        answers.cameFromKeep = false;
        return go('keep');
      }
      return go(answers.direction === 'lose' ? 'pace' : 'activity');
    }
    return go({ direction: 'intro', sex: 'direction', body: 'sex', activity: 'body', pace: 'activity' }[step]);
  }

  /* ---------------------------------------------------------------
     저장하고 끝내기
     --------------------------------------------------------------- */
  function profileFromAnswers() {
    var p = {};
    ['direction', 'sex', 'pregnant', 'birthYear', 'height', 'weight', 'activity', 'targetWeight', 'pace'].forEach(function (key) {
      if (answers[key] !== undefined && answers[key] !== null) p[key] = answers[key];
    });
    if (p.sex === 'male') delete p.pregnant;
    if (p.direction !== 'lose') { delete p.targetWeight; delete p.pace; }
    return p;
  }

  function finish(goal, profile, message) {
    var wasFirstRun = isFirstRun;
    goal.from = app.today();
    store.done = true;
    store.draft = null;
    store.profile = profile;
    Goal.addGoal(store, goal);
    var isSaved = Goal.write(store);
    stopEating();
    isFirstRun = false;
    edit = null;
    app.onGoal(store);
    openTab(wasFirstRun ? 'home' : 'goal', true);
    if (wasFirstRun) app.onFirstHome();
    if (!isSaved) app.notice('저장하지 못했어요. 다시 시도해 주세요');
    else if (!wasFirstRun) app.notice(message);
  }

  function finishWithoutGoal(reason) {
    var isBlocked = !!BLOCK_TEXT[reason];
    finish({ kcal: null, reason: reason }, isBlocked ? profileFromAnswers() : store.profile, '이제 목표 없이 기록만 해요');
  }

  function acceptGoal() {
    var plan = Goal.propose(answers);
    finish({ kcal: plan.kcal, ratio: Goal.DEFAULT_RATIO, burn: plan.burn, isManual: false }, profileFromAnswers(), '하루 목표를 바꿨어요');
  }

  function saveEdit(kcal, ratio) {
    var fromResult = edit.fromResult;
    var burn = fromResult ? Goal.dailyBurn(answers) : Goal.current(store).burn;
    closeWarning();
    finish({ kcal: kcal, ratio: ratio, burn: burn, isManual: true }, fromResult ? profileFromAnswers() : store.profile, '하루 목표를 바꿨어요');
  }

  function trySaveEdit() {
    var kcal = Number(edit.kcal);
    if (!(kcal >= KCAL_MIN && kcal <= KCAL_MAX)) return app.notice('하루 칼로리는 ' + fmt(KCAL_MIN) + '~' + fmt(KCAL_MAX) + 'kcal 사이로 적어 주세요');
    warning = Goal.check(kcal, edit.ratio, profileInUse());
    if (!warning) return saveEdit(kcal, edit.ratio);
    return renderWarning(kcal);
  }

  /* ---------------------------------------------------------------
     낮은 목표 안내 (GL-02). 저장을 누를 때만 나오고, 가장 강한 것 하나로 묶는다
     --------------------------------------------------------------- */
  function renderWarning(kcal) {
    var profile = profileInUse() || {};
    var isFemale = profile.sex === 'female';
    var TITLES = {
      strong: '의사와 먼저 상의해 주세요',
      floor: fmt(warning.floor) + 'kcal보다 적은 목표예요',
      cut: '하루에 줄이는 양이 많은 목표예요',
      carb: '탄수화물이 100g보다 적은 목표예요'
    };
    var TEXTS = {
      strong: ['하루 800kcal 이하는 건강을 해칠 수 있어요.', '이만큼 줄이는 식사는 의료진이 살펴보면서 해야 해요.'],
      floor: [
        '질병관리청은 체중을 줄일 때 ' + (isFemale ? '여성은 보통 하루 1,200~1,500kcal' : '남성은 보통 하루 1,500~1,800kcal') + '로 계획하라고 안내해요.' +
          (profile.sex === 'unspecified' ? ' 성별을 고르지 않아 더 넉넉한 기준으로 알려 드려요.' : ''),
        '이보다 적으면 필요한 영양소를 채우기 어려울 수 있어요.'
      ],
      cut: ['하루에 쓰는 열량보다 1,000kcal 넘게 적어요. 일주일에 0.5~1kg씩 천천히 줄이는 편이 좋아요.'],
      carb: ['우리 몸에는 하루에 평균 100g쯤의 탄수화물이 필요해요.']
    };
    var items = [];
    warning.reasons.forEach(function (r) { items = items.concat(TEXTS[r]); });
    var isKcalSafe = warning.kcal === kcal;
    var isRatioSafe = warning.ratio.carb === edit.ratio.carb;
    var fixes = [];
    if (!isKcalSafe) fixes.push(fmt(warning.kcal) + 'kcal');
    if (!isRatioSafe) fixes.push('탄수화물 ' + warning.ratio.carb + '%');
    els.warn.innerHTML = '<div class="modal-overlay" data-flow="close-warning"></div>' +
      '<div class="flow-sheet flow-warn__sheet is-entering"><h2 id="flow-warn-title" class="flow-title">' + TITLES[warning.reasons[0]] + '</h2>' +
      '<ul>' + items.map(function (text) { return '<li>' + text + '</li>'; }).join('') + '</ul>' +
      '<div class="flow-sheet__foot">' +
      '<button type="button" class="btn-primary flow-btn" data-flow="save-safe">' + fixes.join(' · ') + '로 바꾸기</button>' +
      secondary('save-anyway', warning.reasons[0] === 'strong' ? '상의했어요. 이대로 저장하기' : isKcalSafe ? '이대로 저장하기' : fmt(kcal) + 'kcal로 저장하기') +
      '</div></div>';
    els.warn.classList.remove('hidden');
    els.main.setAttribute('inert', '');
    screenChangedAt = performance.now();
    els.warn.focus({ preventScroll: true });
  }

  function closeWarning() {
    if (!warning) return;
    warning = null;
    els.warn.classList.add('hidden');
    els.warn.innerHTML = '';
    els.main.removeAttribute('inert');
    var saveBtn = els.sheet.querySelector('[data-flow="save-edit"]');
    if (saveBtn) saveBtn.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------
     누르기와 적기
     --------------------------------------------------------------- */
  function startQuestions() {
    var p = store.profile || {};
    answers = JSON.parse(JSON.stringify(p));
    answers.form = { birthYear: p.birthYear || '', height: p.height || '', weight: p.weight || '' };
    go('direction');
  }

  var ACTIONS = {
    'to-direction': function () { stopEating(); go('direction'); },
    next: next,
    back: back,
    skip: function () { finishWithoutGoal('skipped'); },
    'choose-keep': function () { answers.direction = 'keep'; answers.cameFromKeep = true; go('result'); },
    'choose-none': function () { finishWithoutGoal('chosen'); },
    'accept-blocked': function () { finishWithoutGoal(Goal.blockReason(answers)); },
    'accept-goal': acceptGoal,
    'open-edit': function () {
      var goal = Goal.current(store);
      edit = step === 'result'
        ? { kcal: String(Goal.propose(answers).kcal), ratio: Goal.DEFAULT_RATIO, fromResult: true }
        : { kcal: String(goal.kcal), ratio: goal.ratio, fromResult: false };
      go('edit');
    },
    recalculate: startQuestions,
    'save-edit': trySaveEdit,
    'save-safe': function () { saveEdit(warning.kcal, warning.ratio); },
    'save-anyway': function () { saveEdit(Number(edit.kcal), edit.ratio); },
    'close-warning': closeWarning
  };

  function pick(group, value) {
    app.hideNotice();
    if (group === 'practice') return startEating(PRACTICE[Number(value)]);
    answers[group] = group === 'pace' ? Number(value) : value;
    if (group === 'sex' && value === 'male') delete answers.pregnant;
    saveDraft();
    var reaction = REACTIONS[group] ? REACTIONS[group][value] : SEX_REACTION;
    speech = reaction[0];
    render();
    return window.OrbMotion.play(els.orb, reaction[1]);
  }

  function nudge(id, dir) {
    if (id === 'kcal') {
      edit.kcal = String(Math.min(KCAL_MAX, Math.max(KCAL_MIN, (Number(edit.kcal) || 0) + dir * KCAL_STEP)));
    } else if (id === 'targetWeight') {
      answers.targetWeight = Math.min(Goal.heaviestTarget(answers.weight), Math.max(30, (Number(answers.targetWeight) || 0) + dir));
      saveDraft();
    } else {
      edit.ratio = Goal.shiftRatio(edit.ratio, id, dir * RATIO_STEP);
    }
    render();
  }

  function onClick(e) {
    var el = e.target.closest('[data-flow], [data-pick], [data-nudge]');
    if (!el) return;
    /* 빠르게 두 번 누를 때 두 번째 누르기가 새로 나타난 화면의 버튼을 누르지 않게 한다. 키보드로 누른 것은 막지 않는다 */
    if (e.detail > 0 && performance.now() - screenChangedAt < REPEAT_TAP_MS) return;
    if (el.hasAttribute('data-flow')) ACTIONS[el.getAttribute('data-flow')]();
    else if (el.hasAttribute('data-pick')) pick(el.getAttribute('data-pick'), el.getAttribute('data-value'));
    else nudge(el.getAttribute('data-nudge'), Number(el.getAttribute('data-dir')));
  }

  /* 오브의 눈이 손끝을 따라간다. 적는 동안에는 말없이 적는 칸만 바라본다 */
  function followPointer(e) { window.OrbMotion.lookAt(els.orb, e.clientX, e.clientY); }
  function followField(e) {
    if (!e.target.hasAttribute('data-type')) return;
    var box = e.target.getBoundingClientRect();
    window.OrbMotion.lookAt(els.orb, box.left + box.width / 2, box.top + box.height / 2);
  }
  els.flow.addEventListener('pointerdown', followPointer);
  els.flow.addEventListener('pointermove', followPointer);
  els.flow.addEventListener('focusin', followField);
  els.flow.addEventListener('input', followField);

  els.flow.addEventListener('click', onClick);
  els.view.addEventListener('click', onClick);
  els.nav.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-tab]');
    if (btn) openTab(btn.getAttribute('data-tab'), false);
  });

  els.flow.addEventListener('input', function (e) {
    var id = e.target.getAttribute('data-type');
    if (!id) return;
    var hasDecimal = id === 'height' || id === 'weight';
    var parts = e.target.value.replace(hasDecimal ? /[^0-9.]/g : /[^0-9]/g, '').split('.');
    var clean = parts[0].slice(0, id === 'birthYear' || id === 'kcal' ? 4 : 3) + (parts.length > 1 ? '.' + parts[1].slice(0, 1) : '');
    if (clean !== e.target.value) e.target.value = clean;
    if (id === 'kcal') edit.kcal = clean;
    else if (id === 'targetWeight') answers.targetWeight = clean;
    else {
      answers.form[id] = clean;
      if (formError && formError.field === id) {
        formError = null;
        e.target.removeAttribute('aria-invalid');
      }
    }
    if (e.target.size !== 20) e.target.size = Math.max(2, clean.length);
    saveDraft();
    renderLive();
  });

  els.flow.addEventListener('keydown', function (e) {
    if (e.isComposing) return;
    if (e.key === 'Escape' && warning) closeWarning();
    if (e.key !== 'Enter' || !e.target.hasAttribute('data-type')) return;
    /* 적는 칸에서 Enter: 다음 칸으로, 마지막 칸이면 다음 화면으로 */
    e.preventDefault();
    var fields = Array.prototype.slice.call(els.sheet.querySelectorAll('.flow-field input'));
    var following = fields[fields.indexOf(e.target) + 1];
    if (fields.length && following) following.focus();
    else if (step === 'edit') trySaveEdit();
    else next();
  });

  /* 다른 탭에서 목표를 바꾸거나 지웠으면 이 탭도 맞춘다. 고치는 중이면 하던 일을 지킨다 */
  window.addEventListener('storage', function (e) {
    if (e.key !== Goal.STORE_KEY && e.key !== null) return;
    if (step !== null && !isFirstRun) return;
    open();
  });

  /* 저장된 것에 맞춰 처음 화면을 정한다 */
  function open() {
    stopEating();
    closeWarning();
    store = Goal.read();
    app.onGoal(store);
    /* 이미 식사 기록이 있는 사람에게는 온보딩을 띄우지 않는다 */
    isFirstRun = !store.done && !app.hasRecords();
    if (!isFirstRun) return openTab(tab, false);
    tab = 'home';
    answers = store.draft ? store.draft.answers : { form: { birthYear: '', height: '', weight: '' } };
    els.flow.removeAttribute('data-step');
    return go(store.draft ? store.draft.step : 'intro');
  }

  window.GoalScreens = {
    start: function (connection) {
      app = connection;
      document.getElementById('flow-char-mount').innerHTML = window.createCharacterSvg('flow');
      open();
    },
    /* 기록 모두 지우기: 내 정보와 목표도 지우고 처음 화면으로 간다 */
    reset: function () {
      Goal.clear();
      edit = null;
      open();
    }
  };
})();
