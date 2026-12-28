/* 1~3순위 인터랙션 프로토타입 (interaction.md 기준)
   - 서버 저장·로그인·새로고침 유지(localStorage) 미사용 — 순수 메모리 상태
   - 1순위: HM-01 ↔ LG-01 식사 기록 · 선(先) 먹기 반응 · 후(後) 숫자 상승 · 5초 실행 취소
   - 2순위: LG-01 ↔ LG-05 단위·양 조절 · 실시간 탄단지/8영양 계산 · 도킹 트레이 반영
   - 3순위: HM-01 ↔ HM-02 홈 확장 시트 · 탭 전환 · 오늘 숫자 시트 */
(function () {
  'use strict';

  var GOAL_KCAL = 1230;
  var RANGE_LOW = 1200;
  var RANGE_HIGH = 1350;
  var AXIS_MAX = RANGE_HIGH * 1.25; // 1687.5 (990 / 1687.5 = 58.7%)
  var MACRO_GOAL = { carb: 154, protein: 62, fat: 41 };
  var EAT_DURATION_MS = 1600;
  var TOAST_DURATION_MS = 5000;
  var NOTICE_DURATION_MS = 2400;
  var EXTREME_KCAL = 5000;

  var MEAL_SLOTS = [
    { id: 'breakfast', label: '아침', icon: 'i-breakfast' },
    { id: 'lunch', label: '점심', icon: 'i-lunch' },
    { id: 'dinner', label: '저녁', icon: 'i-dinner' },
    { id: 'snack', label: '간식', icon: 'i-snack' }
  ];

  var ROUGH_META = {
    small: { label: '조금', factor: 0.7, desc: '남겼거나 작은 그릇이에요' },
    normal: { label: '보통', factor: 1.0, desc: '한 그릇 정도예요' },
    large: { label: '많이', factor: 1.3, desc: '곱빼기거나 더 먹었어요' }
  };

  var NUTRIENT_ROWS = [
    { key: 'carb', label: '탄수화물', unit: 'g' },
    { key: 'sugar', label: '당류', unit: 'g' },
    { key: 'protein', label: '단백질', unit: 'g' },
    { key: 'fat', label: '지방', unit: 'g' },
    { key: 'satFat', label: '포화지방', unit: 'g' },
    { key: 'transFat', label: '트랜스지방', unit: 'g' },
    { key: 'cholesterolMg', label: '콜레스테롤', unit: 'mg' },
    { key: 'sodiumMg', label: '나트륨', unit: 'mg' }
  ];

  var FOODS = [
    {
      id: 'jeyuk',
      name: '제육덮밥',
      kind: 'general',
      baseUnit: 'g',
      baseAmount: 400,
      servingAmount: 400,
      servingLabel: '1인분 400g',
      kcal: 650,
      nutrition: { carb: 85, sugar: 14, protein: 30, fat: 21, satFat: 6, transFat: 0, cholesterolMg: 75, sodiumMg: 1150 }
    },
    {
      id: 'cola',
      name: '콜라',
      kind: 'packaged',
      baseUnit: 'ml',
      baseAmount: 355,
      packageUnit: '캔',
      packageAmount: 355,
      servingLabel: '1캔 355ml',
      kcal: 140,
      nutrition: { carb: 35, sugar: 35, protein: 0, fat: 0, satFat: 0, transFat: 0, cholesterolMg: 0, sodiumMg: 10 }
    },
    {
      id: 'bibimbap',
      name: '비빔밥',
      kind: 'general',
      baseUnit: 'g',
      baseAmount: 450,
      servingAmount: 450,
      servingLabel: '1인분 450g',
      kcal: 600,
      nutrition: { carb: 92, sugar: 8, protein: 22, fat: 15, satFat: 3, transFat: 0, cholesterolMg: 120, sodiumMg: 980 }
    },
    {
      id: 'gimbap',
      name: '김밥',
      kind: 'general',
      baseUnit: 'g',
      baseAmount: 250,
      servingAmount: 250,
      servingLabel: '1줄 250g',
      kcal: 480,
      nutrition: { carb: 70, sugar: 5, protein: 16, fat: 14, satFat: 4, transFat: 0, cholesterolMg: 65, sodiumMg: 890 }
    },
    {
      id: 'chips',
      name: '감자칩',
      kind: 'packaged',
      baseUnit: 'g',
      baseAmount: 60,
      packageUnit: '봉지',
      packageAmount: 60,
      servingLabel: '1봉지 60g',
      kcal: 340,
      nutrition: { carb: 32, sugar: 2, protein: 3, fat: 22, satFat: 8, transFat: 0, cholesterolMg: 0, sodiumMg: 290 }
    },
    {
      id: 'kimchi-stew',
      name: '엄마표 김치찜',
      kind: 'custom',
      baseUnit: 'g',
      baseAmount: 250,
      servingLabel: '250g',
      kcal: 320,
      nutrition: { carb: null, sugar: null, protein: null, fat: null, satFat: null, transFat: null, cholesterolMg: null, sodiumMg: null }
    }
  ];

  var FOOD_MAP = {};
  FOODS.forEach(function (f) { FOOD_MAP[f.id] = f; });

  var DEFAULT_MEAL_SLOT = 'lunch';
  var TAB_INDEX = { meal: 0, water: 1, exercise: 2 };
  var recordSeq = 0;
  var draftSeq = 0;
  var eatTimer = null;
  var eatRaf = null;
  var toastTimer = null;
  var noticeTimer = null;

  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function createInitialState() {
    return {
      homeSheetMode: 'summary', // 'summary' | 'expanded'
      activeLogTab: 'meal',     // 'meal' | 'water' | 'exercise'
      activeModal: 'none',      // 'none' | 'LG-01' | 'LG-04' | 'LG-05' | 'HM-02'
      selectedMealSlot: DEFAULT_MEAL_SLOT,
      showSlotPicker: false,
      summaryFocusSlot: DEFAULT_MEAL_SLOT,
      draftItems: [],
      editSlotOriginal: null,
      editSlotTarget: null,
      editItems: [],
      editHadItems: false,
      editingReplaceSlot: null,
      returnModal: 'LG-01',     // 'LG-01' | 'LG-04'
      editingFoodId: null,
      editingDraftId: null,
      portionUnit: 'weight',    // 'weight' | 'serving' | 'package' | 'rough'
      portionAmount: 400,
      roughSize: 'normal',      // 'small' | 'normal' | 'large'
      isKeyboardOpen: false,
      keypadBuffer: '',
      extremeConfirmOpen: false,
      isSaving: false,
      characterState: 'idle',   // 'idle' | 'peek' | 'peekFood' | 'eating'
      characterProp: 'none',    // 'none' | 'emptyBowl'
      speechText: '안녕! 오늘도 반가워',
      todayRecords: [],
      displayedKcal: 0,
      displayedHasApprox: false,
      displayedMacros: { carb: 0, protein: 0, fat: 0 },
      displayedUnknown: {},
      displayedSub: { sugar: 0, sodiumMg: 0, satFat: 0, cholesterolMg: 0 },
      undoToast: null,          // { type: 'add'|'delete', message, targetRecordId?, deletedRecords? }
      noticeText: null,
      reducedMotion: mqReduce ? mqReduce.matches : false
    };
  }

  var state = createInitialState();

  /* DOM 캐시 */
  var els = {
    stage: document.getElementById('stage'),
    stageBubble: document.getElementById('stage-bubble'),
    stageName: document.getElementById('stage-name'),
    orbWrap: document.getElementById('orb-wrap'),
    orbActionRing: document.getElementById('orb-action-ring'),
    orbActionBadge: document.getElementById('orb-action-badge'),
    orbProp: document.getElementById('orb-prop'),
    expandSheet: document.getElementById('expand-sheet'),
    sheetSummary: document.getElementById('sheet-summary'),
    sheetDetail: document.getElementById('sheet-detail'),
    sumApprox: document.getElementById('sum-approx'),
    sumKcal: document.getElementById('sum-kcal'),
    sumGauge: document.getElementById('sum-gauge'),
    sumGaugeFill: document.getElementById('sum-gauge-fill'),
    sumMacroLine: document.getElementById('sum-macro-line'),
    summaryMealSlot: document.getElementById('summary-meal-slot'),
    detApprox: document.getElementById('det-approx'),
    detKcal: document.getElementById('det-kcal'),
    detGauge: document.getElementById('det-gauge'),
    detGaugeFill: document.getElementById('det-gauge-fill'),
    detCarb: document.getElementById('det-carb'),
    detCarbFill: document.getElementById('det-carb-fill'),
    detProtein: document.getElementById('det-protein'),
    detProteinFill: document.getElementById('det-protein-fill'),
    detFat: document.getElementById('det-fat'),
    detFatFill: document.getElementById('det-fat-fill'),
    logTabs: document.getElementById('log-tabs'),
    tabPanelsTrack: document.getElementById('tab-panels-track'),
    tabPanelMeal: document.getElementById('tab-panel-meal'),
    tabPanelWater: document.getElementById('tab-panel-water'),
    tabPanelExercise: document.getElementById('tab-panel-exercise'),
    undoToast: document.getElementById('undo-toast'),
    undoToastMsg: document.getElementById('undo-toast-msg'),
    noticeToast: document.getElementById('notice-toast'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalSheet: document.getElementById('modal-sheet'),
    modalHomeIndicator: document.getElementById('modal-home-indicator')
  };

  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener('change', function (e) {
      state.reducedMotion = e.matches;
    });
  }

  /* 유틸리티 */
  function fmt(n) {
    return Number(n).toLocaleString('ko-KR');
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 받침에 맞는 조사: 1캔은 · 1봉지는, 60g이에요 · 355ml예요 */
  function topicJosa(word) {
    var code = word.charCodeAt(word.length - 1) - 0xAC00;
    return code >= 0 && code <= 11171 && code % 28 > 0 ? '은' : '는';
  }

  function amountEnding(unit) {
    return unit === 'ml' ? '예요' : '이에요';
  }

  function slotMeta(slotId) {
    for (var i = 0; i < MEAL_SLOTS.length; i++) {
      if (MEAL_SLOTS[i].id === slotId) return MEAL_SLOTS[i];
    }
    return MEAL_SLOTS[1];
  }

  function gaugePct(kcal) {
    if (kcal <= 0) return 0;
    return Math.min(100, Math.round((kcal / AXIS_MAX) * 1000) / 10);
  }

  function macroPct(val, goal) {
    if (val <= 0 || goal <= 0) return 0;
    return Math.min(100, Math.round((val / goal) * 100));
  }

  function clearEatTimer() {
    if (eatTimer) {
      clearTimeout(eatTimer);
      eatTimer = null;
    }
  }

  function cancelEatAnim() {
    if (eatRaf !== null) {
      cancelAnimationFrame(eatRaf);
      eatRaf = null;
    }
    clearEatTimer();
    if (els.expandSheet) {
      els.expandSheet.classList.remove('is-animating-gauge');
    }
  }

  function slotRecordMsg(slotId) {
    return slotId === 'snack' ? '간식을 기록했어요' : (slotMeta(slotId).label + '을 기록했어요');
  }

  function slotDeleteMsg(slotId) {
    return slotMeta(slotId).label + ' 기록을 삭제했어요';
  }

  function clearToastTimer() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function showNotice(text) {
    if (noticeTimer) clearTimeout(noticeTimer);
    state.noticeText = text;
    els.noticeToast.textContent = text;
    els.noticeToast.classList.remove('hidden');
    noticeTimer = setTimeout(function () {
      state.noticeText = null;
      els.noticeToast.classList.add('hidden');
      noticeTimer = null;
    }, NOTICE_DURATION_MS);
  }

  /* 양 · 영양성분 계산 (reference.md 4번, interaction.md 2장) */
  function getDefaultDraftItem(food) {
    if (food.kind === 'packaged') {
      return {
        draftId: 'd' + (++draftSeq),
        foodId: food.id,
        unit: 'package',
        amount: 1,
        roughSize: 'normal'
      };
    }
    return {
      draftId: 'd' + (++draftSeq),
      foodId: food.id,
      unit: 'weight',
      amount: food.kind === 'general' ? food.servingAmount : food.baseAmount,
      roughSize: 'normal'
    };
  }

  function getItemGrams(food, unit, amount, roughSize) {
    if (unit === 'rough') {
      var ref = food.servingAmount || food.baseAmount;
      return Math.round(ref * ROUGH_META[roughSize].factor);
    }
    if (unit === 'serving') {
      return amount * (food.servingAmount || food.baseAmount);
    }
    if (unit === 'package') {
      return amount * (food.packageAmount || food.baseAmount);
    }
    return amount;
  }

  function calcNutrition(food, unit, amount, roughSize) {
    var grams = getItemGrams(food, unit, amount, roughSize);
    var isApprox = unit === 'rough';
    var factor = grams / food.baseAmount;
    var kcal = isApprox
      ? Math.round((food.kcal * factor) / 10) * 10
      : Math.round(food.kcal * factor);
    var nutrition = {};
    NUTRIENT_ROWS.forEach(function (row) {
      var baseVal = food.nutrition[row.key];
      if (baseVal === null || baseVal === undefined) {
        nutrition[row.key] = null;
      } else {
        nutrition[row.key] = Math.round(baseVal * factor);
      }
    });
    return {
      grams: grams,
      isApprox: isApprox,
      kcal: kcal,
      nutrition: nutrition
    };
  }

  function formatAmountText(food, unit, amount, roughSize) {
    var grams = getItemGrams(food, unit, amount, roughSize);
    if (unit === 'rough') {
      return ROUGH_META[roughSize].label + ' 약 ' + fmt(grams) + food.baseUnit;
    }
    if (unit === 'serving') {
      return amount + '인분 ' + fmt(grams) + food.baseUnit;
    }
    if (unit === 'package') {
      return amount + food.packageUnit + ' ' + fmt(grams) + food.baseUnit;
    }
    return fmt(grams) + food.baseUnit;
  }

  function summarizeItems(items) {
    var kcal = 0;
    var hasApprox = false;
    var macros = { carb: 0, protein: 0, fat: 0 };
    var sub = { sugar: 0, sodiumMg: 0, satFat: 0, cholesterolMg: 0 };
    var unknownCount = 0;
    var hasKnown = {};
    var hasMissing = {};

    items.forEach(function (it) {
      var food = FOOD_MAP[it.foodId];
      if (!food) return;
      var c = calcNutrition(food, it.unit, it.amount, it.roughSize);
      kcal += c.kcal;
      if (c.isApprox) hasApprox = true;
      NUTRIENT_ROWS.forEach(function (row) {
        if (c.nutrition[row.key] === null) hasMissing[row.key] = true;
        else hasKnown[row.key] = true;
      });
      var allNull = c.nutrition.carb === null && c.nutrition.protein === null && c.nutrition.fat === null;
      if (allNull) {
        unknownCount++;
      } else {
        if (c.nutrition.carb !== null) macros.carb += c.nutrition.carb;
        if (c.nutrition.protein !== null) macros.protein += c.nutrition.protein;
        if (c.nutrition.fat !== null) macros.fat += c.nutrition.fat;
      }
      if (c.nutrition.sugar !== null) sub.sugar += c.nutrition.sugar;
      if (c.nutrition.sodiumMg !== null) sub.sodiumMg += c.nutrition.sodiumMg;
      if (c.nutrition.satFat !== null) sub.satFat += c.nutrition.satFat;
      if (c.nutrition.cholesterolMg !== null) sub.cholesterolMg += c.nutrition.cholesterolMg;
    });

    /* 아는 값이 하나도 없는 영양성분은 0이 아니라 '정보 없음'으로 보여 준다 */
    var unknown = {};
    NUTRIENT_ROWS.forEach(function (row) {
      unknown[row.key] = !!hasMissing[row.key] && !hasKnown[row.key];
    });

    return {
      kcal: kcal,
      hasApprox: hasApprox,
      macros: macros,
      sub: sub,
      unknown: unknown,
      unknownCount: unknownCount
    };
  }

  function computeTodayTotals() {
    var allItems = [];
    state.todayRecords.forEach(function (rec) {
      rec.items.forEach(function (it) { allItems.push(it); });
    });
    return summarizeItems(allItems);
  }

  function applyTotalsToDisplayed() {
    var t = computeTodayTotals();
    state.displayedKcal = t.kcal;
    state.displayedHasApprox = t.hasApprox;
    state.displayedMacros = t.macros;
    state.displayedSub = t.sub;
    state.displayedUnknown = t.unknown;
    state.characterProp = state.todayRecords.length > 0 ? 'emptyBowl' : 'none';
  }

  function getRecordsBySlot(slotId) {
    return state.todayRecords.filter(function (r) { return r.slot === slotId; });
  }

  function summarizeSlot(slotId) {
    var recs = getRecordsBySlot(slotId);
    if (recs.length === 0) return null;
    var items = [];
    var names = [];
    recs.forEach(function (r) {
      r.items.forEach(function (it) {
        items.push(it);
        var f = FOOD_MAP[it.foodId];
        if (f) names.push(f.name);
      });
    });
    if (items.length === 0) {
      return { emptyMenu: true, title: '먹었어요', namesText: '먹었어요', kcalText: '' };
    }
    var sum = summarizeItems(items);
    var shortTitle = names.length === 1 ? names[0] : (names[0] + ' 외 ' + (names.length - 1) + '개');
    return {
      emptyMenu: false,
      title: shortTitle,
      namesText: names.join(', '),
      kcalText: (sum.hasApprox ? '약 ' : '') + fmt(sum.kcal) + 'kcal',
      kcal: sum.kcal,
      hasApprox: sum.hasApprox
    };
  }

  /* ---------------------------------------------------------------
     렌더링 함수
     --------------------------------------------------------------- */
  function renderStage() {
    var isModalOpen = state.activeModal !== 'none';
    var isToastTop = state.undoToast && state.homeSheetMode === 'expanded' && !isModalOpen;

    els.stage.className = 'stage';
    if (isModalOpen) {
      els.stage.classList.add('stage--peek');
    } else if (state.characterState === 'eating' && isToastTop) {
      els.stage.classList.add('stage--toast-compact');
    } else if (state.characterState === 'eating') {
      els.stage.classList.add('stage--eating');
    } else if (state.homeSheetMode === 'expanded') {
      els.stage.classList.add('stage--expanded');
    }

    els.orbWrap.className = 'orb-wrap';
    if (isModalOpen || (state.homeSheetMode === 'expanded' && !isToastTop)) {
      els.orbWrap.classList.add('orb-wrap--sm');
    } else if (state.characterState === 'eating' && isToastTop) {
      els.orbWrap.classList.add('orb-wrap--xs');
    } else if (state.characterState === 'eating') {
      els.orbWrap.classList.add('orb-wrap--md');
    }

    els.stageBubble.textContent = state.speechText;
    var showBubble = !isModalOpen && (state.homeSheetMode === 'summary' || state.characterState === 'eating');
    els.stageBubble.classList.toggle('hidden', !showBubble);

    els.orbActionRing.classList.toggle('hidden', state.characterState !== 'eating');
    els.orbActionBadge.classList.toggle('hidden', state.characterState !== 'eating');

    var showProp = !isModalOpen && state.characterState !== 'eating' && state.characterProp === 'emptyBowl';
    els.orbProp.classList.toggle('hidden', !showProp);

    els.stageName.textContent = state.todayRecords.length > 0 ? '몽이 · 6일째 함께' : '몽이 · 5일째 함께';
  }

  function renderMealRowHtml(slot, opts) {
    opts = opts || {};
    var sum = summarizeSlot(slot.id);
    var isCurrent = !sum && slot.id === DEFAULT_MEAL_SLOT;
    var rowCls = opts.quick ? 'meal-row meal-row--quick' : 'meal-row';
    var iconCls = isCurrent ? 'meal-icon meal-icon--active' : 'meal-icon';
    var plusCls = isCurrent ? 'plus-btn plus-btn--accent' : 'plus-btn';

    var bodyHtml;
    if (sum) {
      bodyHtml =
        '<button type="button" class="meal-body" data-edit-meal="' + slot.id + '" aria-label="' + esc(slot.label) + ' 기록 고치기">' +
          '<span class="meal-text">' +
            '<span class="meal-title-row"><span class="meal-name">' + esc(slot.label) + '</span><svg class="meal-chevron" aria-hidden="true"><use href="#i-chevron"/></svg></span>' +
            '<span class="meal-summary">' + esc(sum.title) + '</span>' +
          '</span>' +
          (sum.kcalText ? '<span class="meal-kcal tabular">' + esc(sum.kcalText) + '</span>' : '') +
        '</button>';
    } else {
      bodyHtml = '<div class="meal-body"><span class="meal-name">' + esc(slot.label) + '</span></div>';
    }

    return (
      '<div class="' + rowCls + '">' +
        '<span class="' + iconCls + '" aria-hidden="true"><svg><use href="#' + slot.icon + '"/></svg></span>' +
        bodyHtml +
        '<button type="button" class="' + plusCls + '" data-open-meal="' + slot.id + '" aria-label="' + esc(slot.label) + '에 음식 담기">' +
          '<svg aria-hidden="true"><use href="#i-plus"/></svg>' +
        '</button>' +
      '</div>'
    );
  }

  function macroLineText(carb, protein, fat, unknown) {
    if (unknown.carb && unknown.protein && unknown.fat) return '탄수화물·단백질·지방 정보 없음';
    function part(label, val, isUnknown) {
      return label + ' ' + (isUnknown ? '정보 없음' : fmt(val) + 'g');
    }
    return part('탄', carb, unknown.carb) + ' · ' + part('단', protein, unknown.protein) + ' · ' + part('지', fat, unknown.fat);
  }

  /* 상세 숫자 칸: 모르면 '정보 없음'만 두고 목표(/154g)는 숨긴다 */
  function setMacroNum(el, val, isUnknown) {
    el.textContent = isUnknown ? '정보 없음' : fmt(val);
    el.nextElementSibling.classList.toggle('hidden', !!isUnknown);
  }

  function renderHome() {
    var kcal = state.displayedKcal;
    var approx = state.displayedHasApprox && kcal > 0;
    var pct = gaugePct(kcal);
    var m = state.displayedMacros;
    var unknown = state.displayedUnknown;
    var isExpanded = state.homeSheetMode === 'expanded';
    var isToastTop = state.undoToast && isExpanded && state.activeModal === 'none';

    els.expandSheet.className = 'expand-sheet';
    if (isExpanded) {
      els.expandSheet.classList.add(isToastTop ? 'expand-sheet--compact' : 'expand-sheet--expanded');
    }
    if (eatRaf !== null) {
      els.expandSheet.classList.add('is-animating-gauge');
    }

    els.sheetSummary.classList.toggle('hidden', isExpanded);
    els.sheetDetail.classList.toggle('hidden', !isExpanded);

    /* 요약 수치 */
    els.sumApprox.classList.toggle('hidden', !approx);
    els.sumKcal.textContent = fmt(kcal);
    els.sumGauge.setAttribute('aria-valuenow', String(kcal));
    els.sumGaugeFill.style.setProperty('--fill', pct + '%');
    els.sumMacroLine.textContent = macroLineText(m.carb, m.protein, m.fat, unknown);

    var focusMeta = slotMeta(state.summaryFocusSlot);
    els.summaryMealSlot.innerHTML = renderMealRowHtml(focusMeta, { quick: true });

    /* 상세 수치 */
    els.detApprox.classList.toggle('hidden', !approx);
    els.detKcal.textContent = fmt(kcal);
    els.detGauge.setAttribute('aria-valuenow', String(kcal));
    els.detGaugeFill.style.setProperty('--fill', pct + '%');
    setMacroNum(els.detCarb, m.carb, unknown.carb);
    els.detCarbFill.style.setProperty('--fill', macroPct(m.carb, MACRO_GOAL.carb) + '%');
    setMacroNum(els.detProtein, m.protein, unknown.protein);
    els.detProteinFill.style.setProperty('--fill', macroPct(m.protein, MACRO_GOAL.protein) + '%');
    setMacroNum(els.detFat, m.fat, unknown.fat);
    els.detFatFill.style.setProperty('--fill', macroPct(m.fat, MACRO_GOAL.fat) + '%');

    /* 기록 탭 (쫀득한 수평 슬라이드) */
    var tabIdx = TAB_INDEX[state.activeLogTab] || 0;
    els.logTabs.style.setProperty('--tab-idx', String(tabIdx));
    els.tabPanelsTrack.style.setProperty('--tab-idx', String(tabIdx));
    var tabButtons = document.querySelectorAll('[data-log-tab]');
    tabButtons.forEach(function (btn) {
      btn.setAttribute('aria-selected', btn.getAttribute('data-log-tab') === state.activeLogTab ? 'true' : 'false');
    });
    var panels = [
      { key: 'meal', el: els.tabPanelMeal },
      { key: 'water', el: els.tabPanelWater },
      { key: 'exercise', el: els.tabPanelExercise }
    ];
    panels.forEach(function (p) {
      var active = p.key === state.activeLogTab;
      p.el.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        p.el.removeAttribute('inert');
      } else {
        p.el.setAttribute('inert', '');
      }
    });

    els.tabPanelMeal.innerHTML = MEAL_SLOTS.map(function (s) {
      return renderMealRowHtml(s, { quick: false });
    }).join('');
  }

  function renderUndoToast() {
    if (!state.undoToast || state.activeModal !== 'none') {
      els.undoToast.classList.add('hidden');
      return;
    }
    els.undoToastMsg.textContent = state.undoToast.message;
    els.undoToast.className = 'undo-toast ' + (
      state.homeSheetMode === 'expanded' ? 'undo-toast--top' : 'undo-toast--above-collapsed'
    );
  }

  function renderLG01() {
    var slot = slotMeta(state.selectedMealSlot);
    var hasDraft = state.draftItems.length > 0;
    var sum = summarizeItems(state.draftItems);

    var slotPickerHtml = '';
    if (state.showSlotPicker) {
      slotPickerHtml =
        '<div class="slot-switcher" role="group" aria-label="끼니 선택">' +
          MEAL_SLOTS.map(function (s) {
            return '<button type="button" data-pick-slot="' + s.id + '" aria-pressed="' + (s.id === state.selectedMealSlot ? 'true' : 'false') + '">' + s.label + '</button>';
          }).join('') +
        '</div>';
    }

    var lastMealHtml = '';
    if (!hasDraft) {
      lastMealHtml =
        '<div class="last-meal-card">' +
          '<div class="last-meal-copy">' +
            '<b>지난번과 같게</b>' +
            '<small>어제 점심 · 제육덮밥, 콜라</small>' +
          '</div>' +
          '<button type="button" class="btn-sm-primary" data-action="quick-last-meal">바로 기록</button>' +
        '</div>';
    }

    var pickedFoodIds = {};
    state.draftItems.forEach(function (it) { pickedFoodIds[it.foodId] = true; });

    var rowsHtml = FOODS.map(function (f) {
      var isAdded = !!pickedFoodIds[f.id];
      var subText = f.servingLabel + ' · ' + fmt(f.kcal) + 'kcal';
      return (
        '<li class="food-row">' +
          '<button type="button" class="food-copy-btn" data-open-detail="' + f.id + '" aria-label="' + esc(f.name) + ' 양 정하기">' +
            '<b>' + esc(f.name) + '</b>' +
            '<small class="tabular">' + esc(subText) + '</small>' +
          '</button>' +
          '<button type="button" class="pick-icon-btn' + (isAdded ? ' pick-icon-btn--added' : '') + '" data-toggle-food="' + f.id + '" aria-label="' + esc(f.name + (isAdded ? ' 빼기' : ' 담기')) + '">' +
            '<svg aria-hidden="true"><use href="#' + (isAdded ? 'i-check' : 'i-plus') + '"/></svg>' +
          '</button>' +
        '</li>'
      );
    }).join('');

    var footerHtml;
    if (hasDraft) {
      var cardsHtml = state.draftItems.map(function (it) {
        var f = FOOD_MAP[it.foodId];
        var calc = calcNutrition(f, it.unit, it.amount, it.roughSize);
        var amtText = formatAmountText(f, it.unit, it.amount, it.roughSize);
        var macroText = calc.nutrition.carb === null
          ? '영양성분 정보 없음'
          : ('탄 ' + calc.nutrition.carb + ' · 단 ' + calc.nutrition.protein + ' · 지 ' + calc.nutrition.fat + 'g');
        return (
          '<div class="picked-card">' +
            '<div class="picked-card__copy">' +
              '<b>' + esc(f.name) + '</b>' +
              '<small class="tabular">' + esc(amtText) + ' · ' + esc(macroText) + '</small>' +
            '</div>' +
            '<div class="picked-card__actions">' +
              '<button type="button" class="btn-sm-secondary btn-sm-secondary--wide" data-edit-draft="' + it.draftId + '">양 바꾸기</button>' +
              '<button type="button" class="picked-remove-btn" data-remove-draft="' + it.draftId + '" aria-label="' + esc(f.name) + ' 빼기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      footerHtml =
        '<div class="sheet-footer sheet-footer--tray">' +
          '<div class="picked-tray">' +
            '<p class="picked-summary tabular">' +
              '<span class="picked-label-group">담은 음식 <span class="picked-badge">' + state.draftItems.length + '</span></span>' +
              '<span class="picked-total">합계 ' + (sum.hasApprox ? '약 ' : '') + fmt(sum.kcal) + 'kcal</span>' +
            '</p>' +
            '<div class="picked-cards-scroll">' + cardsHtml + '</div>' +
          '</div>' +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn-square" data-notice="사진 메모는 아직 준비 중이에요" aria-label="사진"><svg aria-hidden="true"><use href="#i-camera"/></svg><span>사진</span></button>' +
            '<button type="button" class="btn-primary" data-action="save-meal">' + (state.editingReplaceSlot ? '저장하기' : '기록하기') + '</button>' +
          '</div>' +
        '</div>';
    } else {
      footerHtml =
        '<div class="sheet-footer">' +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn-square" data-notice="사진 메모는 아직 준비 중이에요" aria-label="사진"><svg aria-hidden="true"><use href="#i-camera"/></svg><span>사진</span></button>' +
            '<button type="button" class="btn-secondary" data-action="save-empty-meal">메뉴 없이 식사만 기록</button>' +
          '</div>' +
        '</div>';
    }

    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row">' +
        '<h3>' + esc(slot.label) + (state.editingReplaceSlot ? ' 기록 고치기' : ' 기록') + '</h3>' +
        '<button type="button" class="btn-text" data-action="toggle-slot-picker">끼니 바꾸기</button>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      slotPickerHtml +
      '<div class="modal-sheet-body">' +
        lastMealHtml +
        '<button type="button" class="search-field" data-notice="음식 검색은 아직 준비 중이에요">' +
          '<svg aria-hidden="true"><use href="#i-search"/></svg><span>음식 이름으로 찾기</span>' +
        '</button>' +
        '<div class="list-tabs" role="tablist" aria-label="음식 목록 보기">' +
          '<button type="button" class="list-tab" role="tab" aria-selected="true"><span>자주 먹는 음식</span></button>' +
          '<button type="button" class="list-tab" role="tab" aria-selected="false" data-notice="즐겨찾기 탭은 아직 준비 중이에요"><svg aria-hidden="true"><use href="#i-star"/></svg><span>즐겨찾기</span></button>' +
        '</div>' +
        '<ul class="food-list">' + rowsHtml + '</ul>' +
      '</div>' +
      footerHtml;
  }

  function renderLG05() {
    var food = FOOD_MAP[state.editingFoodId];
    if (!food) return;
    var calc = calcNutrition(food, state.portionUnit, state.portionAmount, state.roughSize);
    var prefix = calc.isApprox ? '약 ' : '';
    var kbOpen = state.isKeyboardOpen;

    function bubbleVal(val, unit) {
      if (val === null) return '<strong class="macro-bubble__val macro-bubble__val--unknown">정보 없음</strong>';
      var p = (calc.isApprox && val > 0) ? '약 ' : '';
      return '<strong class="macro-bubble__val">' + p + fmt(val) + unit + '</strong>';
    }

    var unitTabs = [];
    if (food.kind === 'general') {
      unitTabs = [
        { id: 'serving', label: '인분 (' + food.servingAmount + food.baseUnit + ')' },
        { id: 'weight', label: food.baseUnit },
        { id: 'rough', label: '눈대중' }
      ];
    } else if (food.kind === 'packaged') {
      unitTabs = [
        { id: 'package', label: food.packageUnit + ' (' + food.packageAmount + food.baseUnit + ')' },
        { id: 'weight', label: food.baseUnit }
      ];
    } else {
      unitTabs = [
        { id: 'weight', label: food.baseUnit },
        { id: 'rough', label: '눈대중' }
      ];
    }

    var unitPillHtml =
      '<div class="unit-pill" role="tablist" aria-label="단위 선택">' +
        unitTabs.map(function (u) {
          var sel = u.id === state.portionUnit;
          return '<button type="button" class="unit-pill-btn' + (sel ? ' unit-pill-btn--selected' : '') + '" data-unit="' + u.id + '" role="tab" aria-selected="' + (sel ? 'true' : 'false') + '">' + esc(u.label) + '</button>';
        }).join('') +
      '</div>';

    var controlHtml = '';
    var hintHtml = '';
    if (state.portionUnit === 'rough') {
      controlHtml =
        '<div class="unit-pill unit-pill--sub" role="group" aria-label="눈대중 양">' +
          ['small', 'normal', 'large'].map(function (rk) {
            var sel = rk === state.roughSize;
            return '<button type="button" class="unit-pill-btn' + (sel ? ' unit-pill-btn--selected' : '') + '" data-rough="' + rk + '">' + ROUGH_META[rk].label + '</button>';
          }).join('') +
        '</div>';
      hintHtml = '<small class="hint-text hint-text--detail tabular">' + esc(ROUGH_META[state.roughSize].desc) + ' · 약 ' + fmt(calc.grams) + food.baseUnit + '</small>';
    } else {
      var unitSuffix = state.portionUnit === 'weight'
        ? food.baseUnit
        : (state.portionUnit === 'serving' ? '인분' : food.packageUnit);
      var displayAmt = kbOpen ? state.keypadBuffer : String(state.portionAmount);
      controlHtml =
        '<div class="capsule-stepper' + (kbOpen ? ' capsule-stepper--focused' : '') + '">' +
          '<button type="button" class="capsule-stepper__btn" data-step="-1" aria-label="양 줄이기"><svg aria-hidden="true"><use href="#i-minus"/></svg></button>' +
          '<button type="button" class="capsule-stepper__val-btn tabular" data-action="open-keypad" aria-label="양 직접 입력">' +
            '<span>' + esc(displayAmt) + (kbOpen ? '<span class="caret" aria-hidden="true"></span>' : '') + '</span>' +
            '<small>' + esc(unitSuffix) + '</small>' +
          '</button>' +
          '<button type="button" class="capsule-stepper__btn" data-step="1" aria-label="양 늘리기"><svg aria-hidden="true"><use href="#i-plus"/></svg></button>' +
        '</div>';
      if (!kbOpen) {
        var guide = food.kind === 'packaged'
          ? ('1' + food.packageUnit + topicJosa(food.packageUnit) + ' ' + food.packageAmount + food.baseUnit + amountEnding(food.baseUnit) + '. 숫자를 누르면 직접 적을 수 있어요.')
          : (food.kind === 'general'
            ? ('1인분은 ' + food.servingAmount + food.baseUnit + amountEnding(food.baseUnit) + '. 숫자를 누르면 직접 적을 수 있어요.')
            : '모르는 값은 0 대신 ‘정보 없음’으로 보여요.');
        hintHtml = '<small class="hint-text hint-text--detail">' + esc(guide) + '</small>';
      }
    }

    var nutRowsHtml = NUTRIENT_ROWS.map(function (r) {
      var v = calc.nutrition[r.key];
      if (v === null) {
        return '<p><span>' + r.label + '</span><span class="val-unknown">정보 없음</span></p>';
      }
      var p = (calc.isApprox && v > 0) ? '약 ' : '';
      return '<p><span>' + r.label + '</span><span>' + p + fmt(v) + r.unit + '</span></p>';
    }).join('');

    var bodyBottomHtml = kbOpen ? '' : (
      hintHtml +
      '<div class="nutrition-detail-box"><div class="nutrition-table tabular">' + nutRowsHtml + '</div></div>'
    );

    var footerOrKeyboardHtml;
    if (kbOpen) {
      var unitLabel = state.portionUnit === 'weight' ? food.baseUnit : (state.portionUnit === 'serving' ? '인분' : food.packageUnit);
      footerOrKeyboardHtml =
        '<div class="ios-keyboard" role="group" aria-label="숫자 키보드">' +
          '<div class="kb-toolbar">' +
            '<span>' + esc(unitLabel) + ' 직접 입력</span>' +
            '<button type="button" class="kb-done" data-action="keypad-done">완료</button>' +
          '</div>' +
          '<div class="kb-num-grid tabular">' +
            ['1','2','3','4','5','6','7','8','9','.','0','del'].map(function (k) {
              var isAlt = k === '.' || k === 'del';
              var lbl = k === 'del' ? '⌫' : k;
              return '<button type="button" class="kb-key' + (isAlt ? ' kb-key--alt' : '') + '" data-key="' + k + '">' + lbl + '</button>';
            }).join('') +
          '</div>' +
        '</div>';
    } else {
      var extremeHtml = '';
      if (state.extremeConfirmOpen) {
        extremeHtml =
          '<div class="extreme-confirm" role="alert">' +
            '<p>' + fmt(calc.kcal) + 'kcal예요. 이 양이 맞나요?</p>' +
            '<div class="extreme-confirm__btns">' +
              '<button type="button" class="btn-sm-secondary" data-action="cancel-extreme">다시 적기</button>' +
              '<button type="button" class="btn-sm-primary" data-action="confirm-extreme">그대로 담기</button>' +
            '</div>' +
          '</div>';
      }
      footerOrKeyboardHtml =
        '<div class="sheet-footer">' +
          extremeHtml +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn-primary" data-action="commit-detail">' + (state.returnModal === 'LG-04' ? '이 양으로 바꾸기' : '목록에 담기') + '</button>' +
          '</div>' +
        '</div>';
    }

    var rightMetaLink = food.kind === 'custom'
      ? '<button type="button" class="detail-kcal-link" data-notice="영양성분 직접 적기는 아직 준비 중이에요"><span>영양성분 적기</span><svg aria-hidden="true"><use href="#i-chevron"/></svg></button>'
      : '';

    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row sheet-title-row--with-back">' +
        '<button type="button" class="sheet-icon-btn" data-action="back-to-lg01" aria-label="뒤로"><svg aria-hidden="true"><use href="#i-back"/></svg></button>' +
        '<h3>' + esc(food.name) + '</h3>' +
        '<button type="button" class="fav-toggle-btn" data-notice="즐겨찾기 저장은 아직 준비 중이에요" aria-label="즐겨찾기">' +
          '<svg aria-hidden="true"><use href="#i-star"/></svg>' +
        '</button>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      '<div class="modal-sheet-body">' +
        '<div class="macro-bubbles' + (kbOpen ? ' macro-bubbles--compact' : '') + ' tabular">' +
          '<div class="macro-bubble macro-bubble--carb"><span class="macro-bubble__label">탄수화물</span>' + bubbleVal(calc.nutrition.carb, 'g') + '</div>' +
          '<div class="macro-bubble macro-bubble--protein"><span class="macro-bubble__label">단백질</span>' + bubbleVal(calc.nutrition.protein, 'g') + '</div>' +
          '<div class="macro-bubble macro-bubble--fat"><span class="macro-bubble__label">지방</span>' + bubbleVal(calc.nutrition.fat, 'g') + '</div>' +
        '</div>' +
        '<div class="detail-kcal-bar' + (kbOpen ? ' detail-kcal-bar--compact' : '') + '">' +
          '<div class="detail-kcal-group tabular">' +
            '<strong class="detail-kcal-num">' + prefix + fmt(calc.kcal) + ' kcal</strong>' +
            '<span class="detail-kcal-base">' + prefix + fmt(calc.grams) + food.baseUnit + ' 기준</span>' +
          '</div>' +
          (kbOpen ? '' : rightMetaLink) +
        '</div>' +
        unitPillHtml +
        controlHtml +
        bodyBottomHtml +
      '</div>' +
      footerOrKeyboardHtml;
  }

  function renderHM02() {
    var t = computeTodayTotals();
    var pct = gaugePct(t.kcal);
    var p = (t.hasApprox && t.kcal > 0) ? '약 ' : '';
    var hasRecords = state.todayRecords.length > 0;

    function nutText(key, val, unit) {
      if (t.unknown[key]) return '정보 없음';
      return (t.hasApprox && val > 0 ? '약 ' : '') + fmt(val) + unit;
    }

    function macroText(key, goal) {
      return nutText(key, t.macros[key], 'g') + (t.unknown[key] ? '' : ' / ' + goal + 'g');
    }

    var mealsHtml = '';
    if (!hasRecords) {
      mealsHtml = '<p class="empty-today-copy">오늘 첫 기록은 뭘로 할까요?</p>';
    } else {
      mealsHtml = '<ul class="food-list">' + MEAL_SLOTS.map(function (s) {
        var sum = summarizeSlot(s.id);
        if (!sum) return '';
        return (
          '<li class="food-row">' +
            '<div class="food-copy-btn" style="cursor: default;">' +
              '<b>' + esc(s.label) + '</b>' +
              '<small>' + esc(sum.namesText) + '</small>' +
            '</div>' +
            (sum.kcalText ? '<span class="meal-kcal tabular">' + esc(sum.kcalText) + '</span>' : '') +
          '</li>'
        );
      }).join('') + '</ul>';
    }

    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row">' +
        '<h3>오늘 숫자</h3>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      '<div class="modal-sheet-body">' +
        '<p class="section-label">오늘 먹은 칼로리</p>' +
        '<div class="today-kcal-row">' +
          (p ? '<span class="kcal-approx">약</span>' : '') +
          '<span class="kcal-num tabular">' + fmt(t.kcal) + '</span>' +
          '<span class="kcal-goal tabular">/ 1,230 kcal</span>' +
        '</div>' +
        '<div class="smooth-gauge" role="progressbar" aria-valuenow="' + t.kcal + '" aria-valuemin="0" aria-valuemax="1688">' +
          '<span class="smooth-gauge__zone"></span>' +
          '<span class="smooth-gauge__fill" style="--fill: ' + pct + '%;"></span>' +
          '<span class="smooth-gauge__marks"></span>' +
        '</div>' +
        '<small class="hint-text tabular">목표 범위 1,200~1,350kcal</small>' +
        '<p class="section-label" style="margin-top: 8px;">탄수화물·단백질·지방</p>' +
        '<div class="today-macro-list tabular">' +
          '<div class="today-macro-item"><p><span>탄수화물</span><span>' + macroText('carb', MACRO_GOAL.carb) + '</span></p><div class="macro-bar macro-bar--lg"><span style="--fill: ' + macroPct(t.macros.carb, MACRO_GOAL.carb) + '%;"></span></div></div>' +
          '<div class="today-macro-item"><p><span>단백질</span><span>' + macroText('protein', MACRO_GOAL.protein) + '</span></p><div class="macro-bar macro-bar--lg"><span style="--fill: ' + macroPct(t.macros.protein, MACRO_GOAL.protein) + '%;"></span></div></div>' +
          '<div class="today-macro-item"><p><span>지방</span><span>' + macroText('fat', MACRO_GOAL.fat) + '</span></p><div class="macro-bar macro-bar--lg"><span style="--fill: ' + macroPct(t.macros.fat, MACRO_GOAL.fat) + '%;"></span></div></div>' +
        '</div>' +
        '<div class="nutrition-table tabular" style="margin-top: 12px; border-top: 1px solid var(--surface-hairline); padding-top: 4px;">' +
          '<p><span>당류</span><span>' + nutText('sugar', t.sub.sugar, 'g') + '</span></p>' +
          '<p><span>나트륨</span><span>' + nutText('sodiumMg', t.sub.sodiumMg, 'mg') + '</span></p>' +
          '<p><span>포화지방</span><span>' + nutText('satFat', t.sub.satFat, 'g') + '</span></p>' +
          '<p><span>콜레스테롤</span><span>' + nutText('cholesterolMg', t.sub.cholesterolMg, 'mg') + '</span></p>' +
        '</div>' +
        (t.unknownCount > 0 ? '<small class="hint-text">영양성분을 모르는 음식 ' + t.unknownCount + '개는 합계에 넣지 않았어요.</small>' : '') +
        '<p class="section-label" style="margin-top: 8px;">끼니별</p>' +
        mealsHtml +
      '</div>';
  }

  function renderLG04() {
    var origSlot = slotMeta(state.editSlotOriginal || DEFAULT_MEAL_SLOT);
    var targetSlotId = state.editSlotTarget || state.editSlotOriginal || DEFAULT_MEAL_SLOT;

    var itemsHtml = '';
    if (state.editItems.length === 0) {
      itemsHtml = '<p class="edit-empty-note">' + (state.editHadItems ? '음식을 모두 뺐어요. 저장하면 ' + esc(origSlot.label) + ' 기록이 지워져요.' : '메뉴 없이 기록했어요') + '</p>';
    } else {
      itemsHtml = '<ul class="food-list">' + state.editItems.map(function (it) {
        var f = FOOD_MAP[it.foodId];
        if (!f) return '';
        var calc = calcNutrition(f, it.unit, it.amount, it.roughSize);
        var amtText = formatAmountText(f, it.unit, it.amount, it.roughSize);
        var kcalText = (calc.isApprox ? '약 ' : '') + fmt(calc.kcal) + 'kcal';
        return (
          '<li class="food-row food-row--edit">' +
            '<div class="food-copy">' +
              '<b class="tabular">' + esc(f.name + ' · ' + kcalText) + '</b>' +
              '<small class="tabular">' + esc(amtText) + '</small>' +
            '</div>' +
            '<button type="button" class="btn-sm-secondary btn-sm-secondary--wide" data-edit-item="' + it.draftId + '">양 바꾸기</button>' +
            '<button type="button" class="btn-sm-secondary" data-remove-edit-item="' + it.draftId + '" aria-label="' + esc(f.name) + ' 빼기">빼기</button>' +
          '</li>'
        );
      }).join('') + '</ul>';
    }

    var slotChoiceHtml =
      '<div class="choice-group choice-group--tight" role="group" aria-label="끼니 선택">' +
        MEAL_SLOTS.map(function (s) {
          var sel = s.id === targetSlotId;
          return '<button type="button" class="choice-btn' + (sel ? ' choice-btn--selected' : '') + '" data-edit-slot="' + s.id + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + s.label + '</button>';
        }).join('') +
      '</div>';

    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row">' +
        '<h3>' + esc(origSlot.label) + ' 기록 고치기</h3>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      '<div class="modal-sheet-body">' +
        '<p class="section-label">먹은 음식</p>' +
        itemsHtml +
        '<div class="align-right">' +
          '<button type="button" class="btn-text" style="padding-right: 0;" data-action="edit-add-food">음식 더 담기</button>' +
        '</div>' +
        '<p class="section-label" style="margin-top: 4px;">끼니</p>' +
        slotChoiceHtml +
      '</div>' +
      '<div class="sheet-footer">' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn-square" data-action="delete-meal" aria-label="삭제"><svg aria-hidden="true"><use href="#i-trash"/></svg><span>삭제</span></button>' +
          '<button type="button" class="btn-primary" data-action="save-edit-meal">저장하기</button>' +
        '</div>' +
      '</div>';
  }

  /* 다시 그려도 목록이 맨 위로 튀지 않게 창마다 내린 위치를 기억한다 */
  var renderedModal = null;
  var modalScroll = {};

  /* 음식을 담거나 뺀 뒤에도 누른 줄이 손가락 아래 그대로 있게 맞춘다 */
  function renderKeepingFoodRow(foodId) {
    var selector = '[data-toggle-food="' + foodId + '"]';
    var before = els.modalSheet.querySelector(selector).getBoundingClientRect().top;
    render();
    var btn = els.modalSheet.querySelector(selector);
    var body = els.modalSheet.querySelector('.modal-sheet-body');
    body.scrollTop += btn.getBoundingClientRect().top - before;
    var hiddenBelow = btn.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
    if (hiddenBelow > 0) body.scrollTop += hiddenBelow;
  }

  function renderModal() {
    var open = state.activeModal !== 'none';
    els.modalOverlay.classList.toggle('hidden', !open);
    els.modalSheet.classList.toggle('hidden', !open);
    els.modalHomeIndicator.classList.toggle('hidden', !open);
    var oldBody = els.modalSheet.querySelector('.modal-sheet-body');
    if (oldBody && renderedModal) modalScroll[renderedModal] = oldBody.scrollTop;
    if (!open) {
      els.modalSheet.innerHTML = '';
      renderedModal = null;
      modalScroll = {};
      return;
    }
    /* 양 정하기는 음식마다 새로 열리므로 맨 위에서 시작한다 */
    if (state.activeModal === 'LG-05' && renderedModal !== 'LG-05') modalScroll['LG-05'] = 0;
    if (state.activeModal === 'LG-01') renderLG01();
    else if (state.activeModal === 'LG-04') renderLG04();
    else if (state.activeModal === 'LG-05') renderLG05();
    else if (state.activeModal === 'HM-02') renderHM02();
    renderedModal = state.activeModal;
    els.modalSheet.querySelector('.modal-sheet-body').scrollTop = modalScroll[renderedModal] || 0;
  }

  function render() {
    renderStage();
    renderHome();
    renderUndoToast();
    renderModal();
  }

  /* ---------------------------------------------------------------
     액션 함수
     --------------------------------------------------------------- */
  function openLG01(slotId) {
    state.selectedMealSlot = slotId || DEFAULT_MEAL_SLOT;
    state.showSlotPicker = false;
    state.returnModal = 'LG-01';
    state.editingReplaceSlot = null;
    state.activeModal = 'LG-01';
    state.characterState = state.draftItems.length > 0 ? 'peekFood' : 'peek';
    render();
  }

  function openLG04(slotId) {
    var recs = getRecordsBySlot(slotId);
    if (recs.length === 0) return;
    var items = [];
    recs.forEach(function (r) {
      r.items.forEach(function (it) {
        items.push({
          draftId: 'd' + (++draftSeq),
          foodId: it.foodId,
          unit: it.unit,
          amount: it.amount,
          roughSize: it.roughSize
        });
      });
    });
    state.editSlotOriginal = slotId;
    state.editSlotTarget = slotId;
    state.editItems = items;
    state.editHadItems = items.length > 0;
    state.editingReplaceSlot = null;
    state.returnModal = 'LG-04';
    state.activeModal = 'LG-04';
    state.characterState = 'peek';
    render();
  }

  function deleteSlotRecords(slotId) {
    var deleted = getRecordsBySlot(slotId);
    if (deleted.length === 0) {
      closeModalDiscard();
      return;
    }
    cancelEatAnim();
    clearToastTimer();
    state.todayRecords = state.todayRecords.filter(function (r) { return r.slot !== slotId; });
    state.activeModal = 'none';
    state.editSlotOriginal = null;
    state.editSlotTarget = null;
    state.editItems = [];
    state.editHadItems = false;
    state.editingReplaceSlot = null;
    state.draftItems = [];
    state.returnModal = 'LG-01';
    applyTotalsToDisplayed();
    state.characterState = 'idle';
    state.speechText = state.todayRecords.length > 0 ? '같이 먹으니까 좋다!' : '안녕! 오늘도 반가워';
    state.undoToast = {
      type: 'delete',
      message: slotDeleteMsg(slotId),
      deletedRecords: deleted
    };
    render();
    toastTimer = setTimeout(function () {
      toastTimer = null;
      state.undoToast = null;
      render();
    }, TOAST_DURATION_MS);
  }

  /* 실행 취소가 가리키던 기록이 고치기로 바뀌었으면, 눌러도 소용없는 막대를 치운다 */
  function dropStaleUndo() {
    var toast = state.undoToast;
    if (!toast || toast.type !== 'add') return;
    var stillThere = state.todayRecords.some(function (r) { return r.id === toast.targetRecordId; });
    if (stillThere) return;
    clearToastTimer();
    state.undoToast = null;
  }

  function saveEditedMeal() {
    var origSlot = state.editSlotOriginal;
    var targetSlot = state.editSlotTarget || origSlot;
    if (!origSlot) {
      closeModalDiscard();
      return;
    }
    if (state.editItems.length === 0 && state.editHadItems) {
      deleteSlotRecords(origSlot);
      return;
    }
    cancelEatAnim();
    var cloned = state.editItems.map(function (it) {
      return { foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
    });
    state.todayRecords = state.todayRecords.filter(function (r) { return r.slot !== origSlot; });
    state.todayRecords.push({ id: 'rec-' + (++recordSeq), slot: targetSlot, items: cloned });
    dropStaleUndo();
    state.summaryFocusSlot = targetSlot;
    state.activeModal = 'none';
    state.editSlotOriginal = null;
    state.editSlotTarget = null;
    state.editItems = [];
    state.editHadItems = false;
    state.editingReplaceSlot = null;
    state.returnModal = 'LG-01';
    applyTotalsToDisplayed();
    state.characterState = 'idle';
    render();
    showNotice('기록을 고쳤어요');
  }

  function closeModalDiscard() {
    state.activeModal = 'none';
    state.draftItems = [];
    state.editSlotOriginal = null;
    state.editSlotTarget = null;
    state.editItems = [];
    state.editHadItems = false;
    state.editingReplaceSlot = null;
    state.returnModal = 'LG-01';
    state.editingFoodId = null;
    state.editingDraftId = null;
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    state.showSlotPicker = false;
    if (state.characterState !== 'eating') {
      state.characterState = 'idle';
    }
    render();
  }

  function openLG05ForFood(foodId, existingDraft, returnTo) {
    var food = FOOD_MAP[foodId];
    if (!food) return;
    state.returnModal = returnTo || 'LG-01';
    state.editingFoodId = foodId;
    state.editingDraftId = existingDraft ? existingDraft.draftId : null;
    if (existingDraft) {
      state.portionUnit = existingDraft.unit;
      state.portionAmount = existingDraft.amount;
      state.roughSize = existingDraft.roughSize;
    } else if (food.kind === 'packaged') {
      state.portionUnit = 'package';
      state.portionAmount = 1;
      state.roughSize = 'normal';
    } else {
      state.portionUnit = 'weight';
      state.portionAmount = food.kind === 'general' ? food.servingAmount : food.baseAmount;
      state.roughSize = 'normal';
    }
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    state.activeModal = 'LG-05';
    state.characterState = 'peekFood';
    render();
  }

  function applyLiveNumbers(kcalFloat, kcalInt, carbFloat, carbInt, proteinFloat, proteinInt, fatFloat, fatInt, showApprox, unknown) {
    var kcalPct = kcalFloat <= 0 ? 0 : Math.min(100, (kcalFloat / AXIS_MAX) * 100);
    var cPct = carbFloat <= 0 ? 0 : Math.min(100, (carbFloat / MACRO_GOAL.carb) * 100);
    var pPct = proteinFloat <= 0 ? 0 : Math.min(100, (proteinFloat / MACRO_GOAL.protein) * 100);
    var fPct = fatFloat <= 0 ? 0 : Math.min(100, (fatFloat / MACRO_GOAL.fat) * 100);
    var approxOn = showApprox && kcalInt > 0;

    state.displayedKcal = kcalInt;
    state.displayedHasApprox = approxOn;
    state.displayedMacros = { carb: carbInt, protein: proteinInt, fat: fatInt };
    state.displayedUnknown = unknown;

    els.sumApprox.classList.toggle('hidden', !approxOn);
    els.detApprox.classList.toggle('hidden', !approxOn);
    els.sumKcal.textContent = fmt(kcalInt);
    els.detKcal.textContent = fmt(kcalInt);
    els.sumGauge.setAttribute('aria-valuenow', String(kcalInt));
    els.detGauge.setAttribute('aria-valuenow', String(kcalInt));
    els.sumGaugeFill.style.setProperty('--fill', kcalPct.toFixed(2) + '%');
    els.detGaugeFill.style.setProperty('--fill', kcalPct.toFixed(2) + '%');
    els.sumMacroLine.textContent = macroLineText(carbInt, proteinInt, fatInt, unknown);
    setMacroNum(els.detCarb, carbInt, unknown.carb);
    setMacroNum(els.detProtein, proteinInt, unknown.protein);
    setMacroNum(els.detFat, fatInt, unknown.fat);
    els.detCarbFill.style.setProperty('--fill', cPct.toFixed(2) + '%');
    els.detProteinFill.style.setProperty('--fill', pPct.toFixed(2) + '%');
    els.detFatFill.style.setProperty('--fill', fPct.toFixed(2) + '%');
  }

  function commitMealRecord(items, customSpeech) {
    if (state.isSaving) return;
    state.isSaving = true;

    cancelEatAnim();

    var fromKcal = state.displayedKcal;
    var fromMacros = {
      carb: state.displayedMacros.carb,
      protein: state.displayedMacros.protein,
      fat: state.displayedMacros.fat
    };

    var replaceSlot = state.editingReplaceSlot;
    var recordId = 'rec-' + (++recordSeq);
    var cloned = items.map(function (it) {
      return { foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
    });
    var slot = state.selectedMealSlot;

    if (replaceSlot) {
      state.todayRecords = state.todayRecords.filter(function (r) { return r.slot !== replaceSlot; });
      state.todayRecords.push({ id: recordId, slot: slot, items: cloned });
      dropStaleUndo();
      state.summaryFocusSlot = slot;
      state.draftItems = [];
      state.editingReplaceSlot = null;
      state.editSlotOriginal = null;
      state.editSlotTarget = null;
      state.editItems = [];
      state.editHadItems = false;
      state.returnModal = 'LG-01';
      state.editingFoodId = null;
      state.editingDraftId = null;
      state.isKeyboardOpen = false;
      state.extremeConfirmOpen = false;
      state.showSlotPicker = false;
      state.activeModal = 'none';
      applyTotalsToDisplayed();
      state.characterState = 'idle';
      state.isSaving = false;
      render();
      showNotice('기록을 고쳤어요');
      return;
    }

    clearToastTimer();
    state.todayRecords.push({ id: recordId, slot: slot, items: cloned });
    state.summaryFocusSlot = slot;
    state.draftItems = [];
    state.editingFoodId = null;
    state.editingDraftId = null;
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    state.showSlotPicker = false;
    state.activeModal = 'none';

    var firstFoodName = cloned.length > 0 && FOOD_MAP[cloned[0].foodId] ? FOOD_MAP[cloned[0].foodId].name : null;
    state.speechText = customSpeech || (firstFoodName ? (firstFoodName + ' 맛있다!') : '같이 먹으니까 좋다!');
    state.undoToast = {
      type: 'add',
      message: slotRecordMsg(slot),
      targetRecordId: recordId
    };

    var target = computeTodayTotals();

    if (state.reducedMotion) {
      applyTotalsToDisplayed();
      state.characterState = 'idle';
      state.isSaving = false;
      render();
    } else {
      /* 캐릭터가 먹는 1.6초 동안 게이지·숫자·탄단지 바가 실시간으로 부드럽게 상승 */
      state.characterState = 'eating';
      state.isSaving = false;
      render();

      var startTime = performance.now();
      var startDelay = 100;
      var rampDuration = 1380;
      els.expandSheet.classList.add('is-animating-gauge');

      function step(now) {
        var elapsed = now - startTime;
        var p = Math.max(0, Math.min(1, (elapsed - startDelay) / rampDuration));
        var eased = 1 - Math.pow(1 - p, 3);
        var kFloat = fromKcal + (target.kcal - fromKcal) * eased;
        var cFloat = fromMacros.carb + (target.macros.carb - fromMacros.carb) * eased;
        var pFloat = fromMacros.protein + (target.macros.protein - fromMacros.protein) * eased;
        var fFloat = fromMacros.fat + (target.macros.fat - fromMacros.fat) * eased;

        applyLiveNumbers(
          kFloat, Math.round(kFloat),
          cFloat, Math.round(cFloat),
          pFloat, Math.round(pFloat),
          fFloat, Math.round(fFloat),
          target.hasApprox,
          target.unknown
        );

        if (p < 1) {
          eatRaf = requestAnimationFrame(step);
        } else {
          eatRaf = null;
        }
      }

      eatRaf = requestAnimationFrame(step);

      eatTimer = setTimeout(function () {
        cancelEatAnim();
        applyTotalsToDisplayed();
        state.characterState = 'idle';
        state.speechText = '같이 먹으니까 좋다!';
        render();
      }, EAT_DURATION_MS);
    }

    toastTimer = setTimeout(function () {
      toastTimer = null;
      state.undoToast = null;
      render();
    }, TOAST_DURATION_MS);
  }

  function undoLastMeal() {
    if (!state.undoToast) return;
    var action = state.undoToast;
    cancelEatAnim();
    clearToastTimer();

    if (action.type === 'delete' && action.deletedRecords) {
      action.deletedRecords.forEach(function (rec) {
        state.todayRecords.push(rec);
      });
    } else if (action.targetRecordId) {
      state.todayRecords = state.todayRecords.filter(function (r) { return r.id !== action.targetRecordId; });
    }

    state.undoToast = null;
    applyTotalsToDisplayed();
    state.characterState = 'idle';
    state.speechText = state.todayRecords.length > 0 ? '같이 먹으니까 좋다!' : '안녕! 오늘도 반가워';
    render();
  }

  function switchUnit(newUnit) {
    var food = FOOD_MAP[state.editingFoodId];
    if (!food || newUnit === state.portionUnit) return;
    var currentGrams = getItemGrams(food, state.portionUnit, state.portionAmount, state.roughSize);
    state.portionUnit = newUnit;
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;

    if (newUnit === 'weight') {
      state.portionAmount = Math.max(10, Math.round(currentGrams / 10) * 10);
    } else if (newUnit === 'serving') {
      var refS = food.servingAmount || food.baseAmount;
      state.portionAmount = Math.max(0.5, Math.round((currentGrams / refS) * 2) / 2);
    } else if (newUnit === 'package') {
      var refP = food.packageAmount || food.baseAmount;
      state.portionAmount = Math.max(0.5, Math.round((currentGrams / refP) * 2) / 2);
    } else if (newUnit === 'rough') {
      var ratio = currentGrams / (food.servingAmount || food.baseAmount);
      state.roughSize = ratio < 0.85 ? 'small' : (ratio > 1.15 ? 'large' : 'normal');
    }
    render();
  }

  function stepAmount(dir) {
    var step = state.portionUnit === 'weight' ? 10 : 0.5;
    var min = state.portionUnit === 'weight' ? 10 : 0.5;
    /* 숫자 키보드가 열려 있으면 화면에 적힌 숫자에서 이어서 더하고 뺀다 */
    var typed = state.isKeyboardOpen ? parseFloat(state.keypadBuffer) : NaN;
    var base = isNaN(typed) ? state.portionAmount : typed;
    var next = Math.round((base + dir * step) * 10) / 10;
    state.portionAmount = Math.max(min, next);
    if (state.isKeyboardOpen) state.keypadBuffer = String(state.portionAmount);
    state.extremeConfirmOpen = false;
    render();
  }

  function commitKeypad() {
    var val = parseFloat(state.keypadBuffer);
    var min = state.portionUnit === 'weight' ? 10 : 0.5;
    if (!isNaN(val) && isFinite(val) && val >= min) {
      state.portionAmount = state.portionUnit === 'weight' ? Math.round(val) : (Math.round(val * 10) / 10);
    }
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    render();
  }

  function commitDetailToDraft(forceExtreme) {
    var food = FOOD_MAP[state.editingFoodId];
    if (!food) return;
    var calc = calcNutrition(food, state.portionUnit, state.portionAmount, state.roughSize);
    if (!forceExtreme && calc.kcal > EXTREME_KCAL) {
      state.extremeConfirmOpen = true;
      render();
      return;
    }

    var updated = {
      draftId: state.editingDraftId || ('d' + (++draftSeq)),
      foodId: food.id,
      unit: state.portionUnit,
      amount: state.portionAmount,
      roughSize: state.roughSize
    };

    var targetList = state.returnModal === 'LG-04' ? state.editItems : state.draftItems;
    var existingIdx = -1;
    for (var i = 0; i < targetList.length; i++) {
      if (state.editingDraftId && targetList[i].draftId === state.editingDraftId) {
        existingIdx = i;
        break;
      }
      if (!state.editingDraftId && targetList[i].foodId === food.id) {
        existingIdx = i;
        break;
      }
    }
    if (existingIdx >= 0) {
      targetList[existingIdx] = updated;
    } else {
      targetList.push(updated);
    }

    state.editingFoodId = null;
    state.editingDraftId = null;
    state.extremeConfirmOpen = false;
    state.activeModal = state.returnModal === 'LG-04' ? 'LG-04' : 'LG-01';
    state.characterState = state.activeModal === 'LG-04' ? 'peek' : 'peekFood';
    render();
  }

  /* ---------------------------------------------------------------
     이벤트 위임 연결
     --------------------------------------------------------------- */
  function toggleHomeSheet() {
    state.homeSheetMode = state.homeSheetMode === 'summary' ? 'expanded' : 'summary';
    render();
  }

  document.getElementById('btn-sheet-handle').addEventListener('click', toggleHomeSheet);
  document.getElementById('btn-expand').addEventListener('click', function () {
    state.homeSheetMode = 'expanded';
    render();
  });
  document.getElementById('btn-collapse').addEventListener('click', function () {
    state.homeSheetMode = 'summary';
    render();
  });
  document.getElementById('btn-today-num').addEventListener('click', function () {
    state.activeModal = 'HM-02';
    state.characterState = 'peek';
    render();
  });
  document.getElementById('btn-undo').addEventListener('click', undoLastMeal);
  document.getElementById('btn-profile').addEventListener('click', function () {
    showNotice('프로필 화면은 아직 준비 중이에요');
  });
  document.getElementById('btn-reset').addEventListener('click', function () {
    cancelEatAnim();
    clearToastTimer();
    if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }
    state = createInitialState();
    els.noticeToast.classList.add('hidden');
    render();
  });

  els.modalOverlay.addEventListener('click', closeModalDiscard);

  /* 공통 클릭 위임 */
  document.getElementById('app').addEventListener('click', function (e) {
    var noticeEl = e.target.closest('[data-notice]');
    if (noticeEl) {
      showNotice(noticeEl.getAttribute('data-notice'));
      return;
    }

    var logTabEl = e.target.closest('[data-log-tab]');
    if (logTabEl) {
      state.activeLogTab = logTabEl.getAttribute('data-log-tab');
      render();
      return;
    }

    var openMealEl = e.target.closest('[data-open-meal]');
    if (openMealEl) {
      openLG01(openMealEl.getAttribute('data-open-meal'));
      return;
    }

    var editMealEl = e.target.closest('[data-edit-meal]');
    if (editMealEl) {
      openLG04(editMealEl.getAttribute('data-edit-meal'));
      return;
    }

    var removeDraftEl = e.target.closest('[data-remove-draft]');
    if (removeDraftEl) {
      var rdid = removeDraftEl.getAttribute('data-remove-draft');
      state.draftItems = state.draftItems.filter(function (it) { return it.draftId !== rdid; });
      state.characterState = state.draftItems.length > 0 ? 'peekFood' : 'peek';
      render();
      return;
    }

    var editItemEl = e.target.closest('[data-edit-item]');
    if (editItemEl) {
      var eiid = editItemEl.getAttribute('data-edit-item');
      var editObj = null;
      for (var m = 0; m < state.editItems.length; m++) {
        if (state.editItems[m].draftId === eiid) { editObj = state.editItems[m]; break; }
      }
      if (editObj) openLG05ForFood(editObj.foodId, editObj, 'LG-04');
      return;
    }

    var removeEditItemEl = e.target.closest('[data-remove-edit-item]');
    if (removeEditItemEl) {
      var reiid = removeEditItemEl.getAttribute('data-remove-edit-item');
      state.editItems = state.editItems.filter(function (it) { return it.draftId !== reiid; });
      render();
      return;
    }

    var editSlotEl = e.target.closest('[data-edit-slot]');
    if (editSlotEl) {
      state.editSlotTarget = editSlotEl.getAttribute('data-edit-slot');
      render();
      return;
    }

    var actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      var act = actionEl.getAttribute('data-action');
      if (act === 'close-modal') {
        closeModalDiscard();
      } else if (act === 'edit-add-food') {
        state.draftItems = state.editItems.map(function (it) {
          return { draftId: it.draftId, foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
        });
        state.selectedMealSlot = state.editSlotTarget || state.editSlotOriginal || DEFAULT_MEAL_SLOT;
        state.editingReplaceSlot = state.editSlotOriginal;
        state.showSlotPicker = false;
        state.returnModal = 'LG-01';
        state.activeModal = 'LG-01';
        state.characterState = state.draftItems.length > 0 ? 'peekFood' : 'peek';
        render();
      } else if (act === 'delete-meal') {
        deleteSlotRecords(state.editSlotOriginal);
      } else if (act === 'save-edit-meal') {
        saveEditedMeal();
      } else if (act === 'toggle-slot-picker') {
        state.showSlotPicker = !state.showSlotPicker;
        render();
      } else if (act === 'quick-last-meal') {
        commitMealRecord([
          { foodId: 'jeyuk', unit: 'weight', amount: 400, roughSize: 'normal' },
          { foodId: 'cola', unit: 'package', amount: 1, roughSize: 'normal' }
        ], '제육덮밥 맛있다!');
      } else if (act === 'save-empty-meal') {
        commitMealRecord([], '같이 먹으니까 좋다!');
      } else if (act === 'save-meal') {
        if (state.draftItems.length > 0) {
          commitMealRecord(state.draftItems);
        }
      } else if (act === 'back-to-lg01') {
        state.editingFoodId = null;
        state.editingDraftId = null;
        state.isKeyboardOpen = false;
        state.extremeConfirmOpen = false;
        state.activeModal = state.returnModal === 'LG-04' ? 'LG-04' : 'LG-01';
        state.characterState = state.activeModal === 'LG-04' ? 'peek' : (state.draftItems.length > 0 ? 'peekFood' : 'peek');
        render();
      } else if (act === 'open-keypad') {
        state.keypadBuffer = String(state.portionAmount);
        state.isKeyboardOpen = true;
        render();
      } else if (act === 'keypad-done') {
        commitKeypad();
      } else if (act === 'commit-detail') {
        commitDetailToDraft(false);
      } else if (act === 'confirm-extreme') {
        commitDetailToDraft(true);
      } else if (act === 'cancel-extreme') {
        state.extremeConfirmOpen = false;
        render();
      }
      return;
    }

    var pickSlotEl = e.target.closest('[data-pick-slot]');
    if (pickSlotEl) {
      state.selectedMealSlot = pickSlotEl.getAttribute('data-pick-slot');
      state.showSlotPicker = false;
      render();
      return;
    }

    var toggleFoodEl = e.target.closest('[data-toggle-food]');
    if (toggleFoodEl) {
      var fid = toggleFoodEl.getAttribute('data-toggle-food');
      var idx = -1;
      for (var i = 0; i < state.draftItems.length; i++) {
        if (state.draftItems[i].foodId === fid) { idx = i; break; }
      }
      if (idx >= 0) {
        state.draftItems.splice(idx, 1);
      } else {
        state.draftItems.push(getDefaultDraftItem(FOOD_MAP[fid]));
      }
      state.characterState = state.draftItems.length > 0 ? 'peekFood' : 'peek';
      renderKeepingFoodRow(fid);
      return;
    }

    var openDetailEl = e.target.closest('[data-open-detail]');
    if (openDetailEl) {
      var dfid = openDetailEl.getAttribute('data-open-detail');
      var found = null;
      for (var j = 0; j < state.draftItems.length; j++) {
        if (state.draftItems[j].foodId === dfid) { found = state.draftItems[j]; break; }
      }
      openLG05ForFood(dfid, found, 'LG-01');
      return;
    }

    var editDraftEl = e.target.closest('[data-edit-draft]');
    if (editDraftEl) {
      var did = editDraftEl.getAttribute('data-edit-draft');
      var draftObj = null;
      for (var k = 0; k < state.draftItems.length; k++) {
        if (state.draftItems[k].draftId === did) { draftObj = state.draftItems[k]; break; }
      }
      if (draftObj) openLG05ForFood(draftObj.foodId, draftObj, 'LG-01');
      return;
    }

    var unitEl = e.target.closest('[data-unit]');
    if (unitEl) {
      switchUnit(unitEl.getAttribute('data-unit'));
      return;
    }

    var roughEl = e.target.closest('[data-rough]');
    if (roughEl) {
      state.roughSize = roughEl.getAttribute('data-rough');
      state.extremeConfirmOpen = false;
      render();
      return;
    }

    var stepEl = e.target.closest('[data-step]');
    if (stepEl) {
      stepAmount(parseInt(stepEl.getAttribute('data-step'), 10));
      return;
    }

    var keyEl = e.target.closest('[data-key]');
    if (keyEl) {
      var key = keyEl.getAttribute('data-key');
      if (key === 'del') {
        state.keypadBuffer = state.keypadBuffer.slice(0, -1);
      } else if (key === '.') {
        if (state.portionUnit !== 'weight' && state.keypadBuffer.indexOf('.') === -1) {
          state.keypadBuffer = (state.keypadBuffer || '0') + '.';
        }
      } else {
        if (state.keypadBuffer.length < 5) {
          state.keypadBuffer = state.keypadBuffer === '0' ? key : (state.keypadBuffer + key);
        }
      }
      render();
      return;
    }
  });

  /* 물리 키보드 지원 (LG-05 직접 입력 중 & ESC 닫기) */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.activeModal !== 'none') {
      closeModalDiscard();
      return;
    }
    if (state.activeModal === 'LG-05' && state.isKeyboardOpen) {
      if (e.key >= '0' && e.key <= '9') {
        if (state.keypadBuffer.length < 5) {
          state.keypadBuffer = state.keypadBuffer === '0' ? e.key : (state.keypadBuffer + e.key);
          render();
        }
      } else if (e.key === 'Backspace') {
        state.keypadBuffer = state.keypadBuffer.slice(0, -1);
        render();
      } else if (e.key === '.' && state.portionUnit !== 'weight' && state.keypadBuffer.indexOf('.') === -1) {
        state.keypadBuffer = (state.keypadBuffer || '0') + '.';
        render();
      } else if (e.key === 'Enter') {
        commitKeypad();
      }
    }
  });

  /* 초기 렌더 */
  render();
})();
