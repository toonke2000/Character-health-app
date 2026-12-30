/* 하루 목표의 계산과 저장. 화면은 goal-screens.js에 있다
   - 계산식: PRD.md 12장 (Mifflin-St Jeor × 활동량 − 줄일 속도)
   - 범위: reference.md 1번 (위아래 10%, 아래쪽은 안전 기준에서 멈춤)
   - 답과 목표는 이 브라우저(localStorage)에만 저장하고, 식사 기록과는 따로 둔다 */
(function () {
  'use strict';

  var ACTIVITY = { low: 1.2, light: 1.375, active: 1.55, very: 1.725 };
  var KCAL_PER_KG = 7700;
  var MIN_AGE = 19;                 // 계산식을 만든 연구가 19세부터다
  var MIN_BMI = 18.5;               // 이보다 낮으면 저체중
  var FLOOR = { female: 1200, male: 1500, unspecified: 1500 };
  var SEX_VALUE = { female: -161, male: 5, unspecified: -78 };
  var DEFAULT_RATIO = { carb: 50, protein: 20, fat: 30 };
  var KCAL_PER_G = { carb: 4, protein: 4, fat: 9 };
  var STRONG_KCAL = 800;
  var MAX_DAILY_CUT = 1000;
  var MIN_CARB_G = 100;
  var MIN_CUT_PER_WEEK = 0.05;      // 이보다 느리면 줄이는 목표로 보지 않는다

  function round10(n) { return Math.round(n / 10) * 10; }

  function thisYear() { return new Date().getFullYear(); }

  /* 생일이 지났는지 모르므로, 올해 아직 19세가 안 됐을 수 있으면 true */
  function maybeUnderAge(birthYear) { return thisYear() - birthYear - 1 < MIN_AGE; }

  /* 목표를 계산하지 않는 이유. 없으면 null */
  function blockReason(p) {
    if (p.sex && p.sex !== 'male') {
      if (p.pregnant === 'yes') return 'pregnant';
      if (p.pregnant === 'unspecified') return 'unknown';
    }
    if (p.birthYear && maybeUnderAge(p.birthYear)) return 'underAge';
    return null;
  }

  function floorOf(p) { return FLOOR[(p && p.sex) || 'unspecified']; }

  /* 하루에 쓰는 열량 (반올림하지 않은 값) */
  function dailyBurn(p) {
    var bmr = 10 * p.weight + 6.25 * p.height - 5 * (thisYear() - p.birthYear) + SEX_VALUE[p.sex];
    return bmr * ACTIVITY[p.activity];
  }

  /* 저체중이 아닌 가장 가벼운 체중 */
  function lightestWeight(height) {
    var exact = MIN_BMI * height * height / 10000;
    return { exact: Math.ceil(exact * 10) / 10, kg: Math.ceil(exact) };
  }

  /* 고를 수 있는 가장 무거운 목표 체중. 지금보다는 가벼워야 한다 */
  function heaviestTarget(weight) { return Math.ceil(weight) - 1; }

  function weeklyLoss(burn, kcal) { return (burn - kcal) * 7 / KCAL_PER_KG; }

  /* 줄이는 목표를 만들 수 있나. 저체중이거나 쓰는 열량이 이미 안전 기준에 가까우면 만들지 않는다 */
  function canLose(p) {
    return heaviestTarget(p.weight) >= lightestWeight(p.height).kg &&
      weeklyLoss(dailyBurn(p), floorOf(p)) >= MIN_CUT_PER_WEEK;
  }

  /* 답으로 하루 칼로리를 제안한다. pace는 일주일에 줄일 kg */
  function propose(p, pace) {
    var burn = dailyBurn(p);
    var cut = p.direction === 'lose' ? (pace || p.pace) * KCAL_PER_KG / 7 : 0;
    var raw = round10(burn - cut);
    var floor = floorOf(p);
    var kcal = Math.max(raw, floor);
    return { kcal: kcal, raw: raw, burn: burn, cut: cut, isFloored: kcal > raw, weekly: weeklyLoss(burn, kcal) };
  }

  function grams(kcal, ratio) {
    var out = {};
    Object.keys(KCAL_PER_G).forEach(function (key) { out[key] = Math.round(kcal * ratio[key] / 100 / KCAL_PER_G[key]); });
    return out;
  }

  function range(kcal, floor) {
    var low = Math.min(kcal, Math.max(round10(kcal * 0.9), floor));
    var high = round10(kcal * 1.1);
    return { low: low, high: high, axisMax: high * 1.25 };
  }

  /* 화면이 쓰는 모양으로 바꾼다 */
  function view(goal, profile) {
    if (!goal || !goal.kcal) return null;
    var r = range(goal.kcal, floorOf(profile));
    return { kcal: goal.kcal, low: r.low, high: r.high, axisMax: r.axisMax, macros: grams(goal.kcal, goal.ratio) };
  }

  /* 직접 고친 목표를 저장하기 전에 살핀다. 걸린 것이 없으면 null (PRD.md 12장의 경고 3단계) */
  function check(kcal, ratio, profile) {
    var floor = floorOf(profile);
    var burn = profile && profile.weight && profile.activity ? dailyBurn(profile) : null;
    var reasons = [];
    if (kcal <= STRONG_KCAL) reasons.push('strong');
    else if (kcal < floor) reasons.push('floor');
    if (burn !== null && burn - kcal > MAX_DAILY_CUT) reasons.push('cut');
    if (grams(kcal, ratio).carb < MIN_CARB_G) reasons.push('carb');
    if (reasons.length === 0) return null;

    /* 걸린 것이 모두 풀리는 값 */
    var safeKcal = Math.max(kcal, floor);
    if (burn !== null && burn - safeKcal > MAX_DAILY_CUT) safeKcal = Math.ceil((burn - MAX_DAILY_CUT) / 50) * 50;
    var safeRatio = { carb: ratio.carb, protein: ratio.protein, fat: ratio.fat };
    while (grams(safeKcal, safeRatio).carb < MIN_CARB_G) safeRatio = shiftRatio(safeRatio, 'carb', 5);
    return { reasons: reasons, floor: floor, kcal: safeKcal, ratio: safeRatio };
  }

  /* 비율 하나를 바꾸고, 합이 100이 되게 나머지를 맞춘다. 더 바꿀 수 없으면 그대로 돌려준다 */
  var RATIO_MIN = 5;
  function shiftRatio(ratio, key, delta) {
    var next = { carb: ratio.carb, protein: ratio.protein, fat: ratio.fat };
    var others = { carb: ['fat', 'protein'], protein: ['carb', 'fat'], fat: ['carb', 'protein'] }[key];
    if (next[key] + delta < RATIO_MIN) return ratio;
    for (var i = 0; i < others.length; i++) {
      if (next[others[i]] - delta >= RATIO_MIN) {
        next[key] += delta;
        next[others[i]] -= delta;
        return next;
      }
    }
    return ratio;
  }

  /* 권장 비율(탄 50~65 · 단 10~20 · 지 15~30%)을 벗어난 영양소 */
  var RATIO_RANGE = { carb: [50, 65], protein: [10, 20], fat: [15, 30] };
  function outOfRange(ratio) {
    return Object.keys(RATIO_RANGE).filter(function (key) {
      return ratio[key] < RATIO_RANGE[key][0] || ratio[key] > RATIO_RANGE[key][1];
    });
  }

  /* ---------------------------------------------------------------
     저장. { version, done, draft, profile, goals }
     - done: 온보딩을 마쳤거나 건너뛰었다
     - draft: 답하는 중인 { step, answers }. 앱을 닫아도 이어서 한다
     - goals: [{ from: '2026-12-29', kcal, ratio, isManual } 또는 { from, kcal: null, reason }]
       바꾼 날부터 쓰고, 지난 날의 목표는 그대로 남긴다
     --------------------------------------------------------------- */
  var STORE_KEY = 'character-health.goal';
  var STORE_VERSION = 1;

  function emptyStore() { return { version: STORE_VERSION, done: false, draft: null, profile: null, goals: [] }; }

  function read() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return emptyStore();
      var data = JSON.parse(raw);
      if (!data || data.version !== STORE_VERSION || !Array.isArray(data.goals)) throw new Error('unknown store');
      return data;
    } catch (err) {
      /* 읽지 못한 값은 덮어쓰지 않게 따로 남겨 둔다 */
      try { if (raw) window.localStorage.setItem(STORE_KEY + '.unreadable', raw); } catch (e) { /* 저장 공간을 쓸 수 없음 */ }
      return emptyStore();
    }
  }

  /* 저장했으면 true */
  function write(data) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  function clear() {
    try { window.localStorage.removeItem(STORE_KEY); } catch (err) { /* 저장 공간을 쓸 수 없음 */ }
  }

  function current(data) { return data.goals.length ? data.goals[data.goals.length - 1] : null; }

  /* 그 날짜에 쓰던 목표. 첫 목표를 정하기 전 날짜는 첫 목표로 본다 */
  function onDay(data, day) {
    var past = data.goals.filter(function (g) { return g.from <= day; });
    return past.length ? past[past.length - 1] : data.goals[0] || null;
  }

  /* 같은 날 여러 번 바꾸면 마지막 것만 남긴다 */
  function addGoal(data, goal) {
    data.goals = data.goals.filter(function (g) { return g.from !== goal.from; }).concat(goal);
  }

  window.Goal = {
    STORE_KEY: STORE_KEY,
    DEFAULT_RATIO: DEFAULT_RATIO,
    thisYear: thisYear,
    maybeUnderAge: maybeUnderAge,
    blockReason: blockReason,
    floorOf: floorOf,
    dailyBurn: dailyBurn,
    lightestWeight: lightestWeight,
    heaviestTarget: heaviestTarget,
    weeklyLoss: weeklyLoss,
    canLose: canLose,
    propose: propose,
    grams: grams,
    range: range,
    view: view,
    check: check,
    shiftRatio: shiftRatio,
    outOfRange: outOfRange,
    read: read,
    write: write,
    clear: clear,
    current: current,
    onDay: onDay,
    addGoal: addGoal
  };
})();
