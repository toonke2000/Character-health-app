/* 1~3순위 인터랙션 프로토타입 (interaction.md 기준)
   - 기록은 이 브라우저(localStorage)에만 저장한다. 서버 저장·로그인은 없다
   - 1순위: HM-01 ↔ LG-01 식사 기록 · 선(先) 먹기 반응 · 후(後) 숫자 상승 · 5초 실행 취소
   - 2순위: LG-01 ↔ LG-05 단위·양 조절 · 실시간 탄단지/8영양 계산 · 도킹 트레이 반영
   - 3순위: HM-01 ↔ HM-02 홈 확장 시트 · 탭 전환 · 오늘 숫자 시트 */
(function () {
  'use strict';

  /* 보고 있는 날짜의 하루 목표 { kcal, low, high, axisMax, macros }. 목표가 없으면 null (계산은 goal.js) */
  var goal = null;
  var goalStore = null;      // goal-screens.js가 넘겨 준 목표 기록
  var EAT_DURATION_MS = 1600;
  var TOAST_DURATION_MS = 5000;
  var NOTICE_DURATION_MS = 2400;
  var EXTREME_KCAL = 5000;
  var SHARED_KCAL = 1200;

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

  function unknownNutrition() {
    return { carb: null, sugar: null, protein: null, fat: null, satFat: null, transFat: null, cholesterolMg: null, sodiumMg: null };
  }

  /* ---------------------------------------------------------------
     음식 목록. foods/ 안의 파일에서 읽는다 (만드는 법과 줄의 순서: food-data/convert.py)
     음식이 수십만 개라 첫 화면을 그린 뒤에 불러오고, 한 줄은 화면에 필요할 때만 음식으로 바꾼다.
     kind: 'general' 1인분을 아는 음식, 'packaged' 1개·1잔·1회분으로 세는 음식, 'base' 1인분을 몰라 무게로만 적는 음식
     --------------------------------------------------------------- */
  var FOOD_FILES = ['dishes', 'ingredients', 'packaged', 'supplements'];
  var foodLists = [];
  var foodFilesLeft = FOOD_FILES.length;

  /* 지금 목록의 음식과 직접 적은 음식, 저장해 둔 음식을 id로 찾는다 */
  var FOOD_MAP = {};

  function buildFood(list, index) {
    var cells = list.rows[index].split('\t');
    if (FOOD_MAP[cells[4]]) return FOOD_MAP[cells[4]];
    var amount = Number(cells[8] || 0);
    /* '회분(2정)'이면 단위는 회분, 1회분에 2정 */
    var unit = /^([^(]*)(.*)$/.exec(list.units[cells[7]] || '');
    var food = {
      id: cells[4],
      name: cells[0],
      kind: !amount ? 'base' : (unit[1] === '인분' ? 'general' : 'packaged'),
      source: list.labels[cells[2]],
      baseUnit: cells[6] ? 'ml' : 'g',
      baseAmount: Number(cells[5] || 100),
      kcal: Number(cells[9]),
      nutrition: {}
    };
    food.servingLabel = amount ? '1' + unit[0] + ' ' + amount + food.baseUnit : food.baseAmount + food.baseUnit;
    if (food.kind === 'general') food.servingAmount = amount;
    if (food.kind === 'packaged') {
      food.packageUnit = unit[1];
      food.packageAmount = amount;
    }
    /* 빈칸은 0이 아니라 정보 없음이다. 줄 끝의 빈칸은 파일에서 생략되어 있다 */
    NUTRIENT_ROWS.forEach(function (nutrient, i) {
      var cell = cells[10 + i];
      food.nutrition[nutrient.key] = cell ? Number(cell) : null;
    });
    FOOD_MAP[food.id] = food;
    return food;
  }

  /* foods/ 안의 파일이 부른다 */
  window.addFoods = function (file) {
    var list = {
      rows: file.rows.split('\n'),
      labels: file.labels.split('\n'),
      units: file.units.split('\n')
    };
    var count = list.rows.length;
    list.kindKeys = searchKeys(file.kinds);
    list.labelKeys = searchKeys(file.labels);
    list.kindOf = new Uint16Array(count);
    list.labelOf = new Uint16Array(count);
    list.groupOf = new Uint8Array(count);
    /* 이름만 모아 한꺼번에 다듬는다. 하나씩 하면 느리다 */
    list.nameKeys = searchKeys(list.rows.map(function (row, i) {
      var a = row.indexOf('\t');
      var b = row.indexOf('\t', a + 1);
      var c = row.indexOf('\t', b + 1);
      list.kindOf[i] = Number(row.slice(a + 1, b));
      list.labelOf[i] = Number(row.slice(b + 1, c));
      list.groupOf[i] = Number(row[c + 1]);
      return row.slice(0, a);
    }).join('\n'));
    /* 가게 이름이 없는 '볶음밥 (김치)'는 '볶음밥'과 '김치볶음밥'으로도 찾는다 */
    list.parts = {};
    list.nameKeys.forEach(function (key, i) {
      if (list.groupOf[i] !== 0) return;
      var m = /^(.+?)\((.+)\)$/.exec(key);
      if (m) list.parts[i] = { head: m[1], joined: m[2].replace(/,/g, '') + m[1] };
    });
    foodLists.push(list);
  };

  /* 첫 화면을 그린 다음 부른다 */
  function loadFoodFiles() {
    FOOD_FILES.forEach(function (name) {
      var script = document.createElement('script');
      script.src = 'foods/' + name + '.js';
      script.onload = script.onerror = function (e) {
        foodFilesLeft--;
        if (e.type === 'error') showNotice('음식 목록을 모두 불러오지 못했어요');
        if (state.activeModal === 'LG-01') render();
        if (state.activeModal === 'LG-02') renderSearchResults();
      };
      document.body.appendChild(script);
    });
  }

  /* 처음 화면의 '자주 먹는 음식'. 음식 파일(dishes)에서 찾는다 */
  var FREQUENT_IDS = [
    'D306-266000000-0001', /* 김치찌개 */
    'D101-018000000-0001', /* 비빔밥 */
    'D101-007000000-0001', /* 김밥 */
    'D103-148000000-0001', /* 라면 */
    'D303-168000000-0001', /* 자장면 */
    'D101-050000000-0001'  /* 현미밥 */
  ];
  var frequentFoods = [];

  function getFrequentFoods() {
    if (frequentFoods.length === 0) {
      /* 음식 6개가 모두 있는 파일을 찾으면 큰 가공식품 파일은 훑지 않는다 */
      foodLists.some(function (list) {
        FREQUENT_IDS.forEach(function (id, order) {
          for (var i = 0; i < list.rows.length; i++) {
            if (list.rows[i].indexOf('\t' + id + '\t') >= 0) {
              frequentFoods[order] = buildFood(list, i);
              return;
            }
          }
        });
        return frequentFoods.length > 0;
      });
    }
    return frequentFoods.filter(Boolean);
  }

  /* 목록에 보이는 한 줄: 파리바게뜨 · 1개 75g · 158kcal */
  function foodSubText(food) {
    var amount = food.servingAmount || food.packageAmount || food.baseAmount;
    return food.source + ' · ' + food.servingLabel + ' · ' + fmt(Math.round(food.kcal * amount / food.baseAmount)) + 'kcal';
  }

  /* 목록에 없는 음식: 이름만 남기고 양·칼로리·영양성분은 비워 둔다 */
  function getNamedFood(name) {
    var id = 'name:' + name;
    if (!FOOD_MAP[id]) {
      FOOD_MAP[id] = { id: id, name: name, kind: 'named', baseUnit: 'g', baseAmount: 1, kcal: null, nutrition: unknownNutrition() };
    }
    return FOOD_MAP[id];
  }

  /* 직접 적은 음식: 아는 값만 채우고 나머지는 비워 둔다.
     고칠 때마다 새로 만들어, 이미 남긴 기록과 실행 취소가 예전 값을 그대로 쓴다 */
  function createUserFood(form) {
    var nutrition = unknownNutrition();
    nutrition.carb = form.carb;
    nutrition.protein = form.protein;
    nutrition.fat = form.fat;
    var hasAmount = form.amount > 0;
    var food = {
      id: 'user:' + newId(),
      name: form.name,
      kind: hasAmount ? 'custom' : 'named',
      isUser: true,
      sourceId: form.sourceId,
      baseUnit: 'g',
      baseAmount: hasAmount ? form.amount : 1,
      kcal: form.kcal,
      nutrition: nutrition
    };
    FOOD_MAP[food.id] = food;
    return food;
  }

  /* 목록의 음식에 영양성분을 직접 적었으면 그 음식으로 본다 */
  function isSameFood(itemFoodId, foodId) {
    return itemFoodId === foodId || FOOD_MAP[itemFoodId].sourceId === foodId;
  }

  /* ---------------------------------------------------------------
     날짜와 끼니. 하루는 새벽 4시에 시작한다 (structure.md 10장)
     --------------------------------------------------------------- */
  var DAY_START_HOUR = 4;
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  /* daysAgo일 전의 앱 날짜. 0이면 오늘 */
  function appDate(daysAgo) {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < DAY_START_HOUR ? 1 : 0) - (daysAgo || 0));
  }

  function dayKey(daysAgo) { return keyOf(appDate(daysAgo)); }

  function keyOf(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function dateOf(key) {
    var parts = key.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2] || 1));
  }

  /* 어느 날짜에서 n일 뒤 (음수면 앞) */
  function shiftDay(key, n) {
    var d = dateOf(key);
    return keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
  }

  /* 12월 28일. 올해가 아니면 연도도 적는다 */
  function dayText(key) {
    var d = dateOf(key);
    return (d.getFullYear() === appDate().getFullYear() ? '' : d.getFullYear() + '년 ') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }

  function dayTextLong(key) { return dayText(key) + ' ' + WEEKDAYS[dateOf(key).getDay()] + '요일'; }

  function hasRecordsOn(key) { return !!store.days[key] && store.days[key].length > 0; }

  function isToday() { return state.selectedDay === dayKey(); }

  /* 홈에서 기본으로 보이는 말. 지난 날짜에서는 기록이 있는지만 조용히 알린다 */
  function homeSpeech() {
    if (isToday()) return state.dayRecords.length > 0 ? '같이 먹으니까 좋아요!' : '안녕하세요! 오늘도 반가워요';
    return state.dayRecords.length > 0 ? dayText(state.selectedDay) + ' 기록을 같이 보고 있어요' : '이 날은 남겨 둔 기록이 없어요';
  }

  /* 지금 시간에 맞는 끼니 */
  function currentSlot() {
    var now = new Date();
    var h = now.getHours() + now.getMinutes() / 60;
    if (h >= 4 && h < 10.5) return 'breakfast';
    if (h >= 10.5 && h < 15) return 'lunch';
    if (h >= 17 && h < 21.5) return 'dinner';
    return 'snack';
  }

  var idSeq = 0;
  function newId() {
    return Date.now().toString(36) + '-' + (++idSeq) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------------------------------------------------------------
     저장. { version, days: { '2026-12-29': [기록] }, foods: { 음식 id: 기록할 때의 음식 값 } }
     음식 값을 함께 남겨, 나중에 음식 목록이 바뀌어도 지난 기록의 숫자는 그대로다
     --------------------------------------------------------------- */
  var STORE_KEY = 'character-health.records';
  var STORE_VERSION = 1;

  function emptyStore() {
    return { version: STORE_VERSION, days: {}, foods: {} };
  }

  function textHash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  /* 저장해 둔 음식을 쓸 수 있게 등록하고, 앱에서 쓸 id를 돌려준다.
     목록의 id는 지금 목록의 값만 쓴다. 저장해 둔 값은 따로 등록해, 목록이 바뀌어도 기록할 때의 값을 지킨다 */
  function registerStoredFood(id, food) {
    if (!FOOD_MAP[id] && /^(user|name):|~/.test(id)) {
      FOOD_MAP[id] = food;
      return id;
    }
    var text = JSON.stringify(food);
    if (FOOD_MAP[id] && text === JSON.stringify(FOOD_MAP[id])) return id;
    var oldId = id + '~' + textHash(text);
    if (!FOOD_MAP[oldId]) {
      var copy = JSON.parse(text);
      copy.id = oldId;
      copy.sourceId = id;
      FOOD_MAP[oldId] = copy;
    }
    return oldId;
  }

  function readStore() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return emptyStore();
      var data = JSON.parse(raw);
      if (!data || data.version !== STORE_VERSION || !data.days || !data.foods) throw new Error('unknown store');
      var ids = {};
      Object.keys(data.foods).forEach(function (id) { ids[id] = registerStoredFood(id, data.foods[id]); });
      var store = emptyStore();
      Object.keys(data.days).forEach(function (day) {
        store.days[day] = data.days[day].map(function (rec) {
          return {
            id: rec.id,
            slot: rec.slot,
            createdAt: rec.createdAt,
            items: rec.items
              .filter(function (it) { return ids[it.foodId] || FOOD_MAP[it.foodId]; })
              .map(function (it) {
                return { foodId: ids[it.foodId] || it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
              })
          };
        });
      });
      return store;
    } catch (err) {
      /* 읽지 못한 기록은 덮어쓰지 않게 따로 남겨 둔다 */
      try { if (raw) window.localStorage.setItem(STORE_KEY + '.unreadable', raw); } catch (e) { /* 저장 공간을 쓸 수 없음 */ }
      return emptyStore();
    }
  }

  var store = readStore();

  /* 보고 있는 날짜의 기록이 바뀔 때마다 부른다. 실패해도 화면의 기록은 그대로 둔다 */
  function saveDay() {
    var next = readStore();
    if (state.dayRecords.length > 0) next.days[state.selectedDay] = state.dayRecords;
    else delete next.days[state.selectedDay];
    Object.keys(next.days).forEach(function (day) {
      next.days[day].forEach(function (rec) {
        rec.items.forEach(function (it) { next.foods[it.foodId] = FOOD_MAP[it.foodId]; });
      });
    });
    store = next;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch (err) {
      showNotice('저장하지 못했어요. 다시 시도해 주세요');
    }
  }

  /* 이어진 날수. 오늘 아직 기록하지 않았으면 어제부터 센다 (reference.md 7번) */
  function streakDays() {
    function has(daysAgo) {
      var recs = store.days[dayKey(daysAgo)];
      return !!recs && recs.length > 0;
    }
    var count = 0;
    for (var ago = has(0) ? 0 : 1; has(ago); ago++) count++;
    return count;
  }

  /* 같은 끼니에 가장 최근에 먹은 음식. 메뉴 없이 남긴 기록은 건너뛴다 */
  function findLastMeal(slotId) {
    var days = Object.keys(store.days).filter(function (day) { return day < state.selectedDay; }).sort().reverse();
    for (var i = 0; i < days.length; i++) {
      var items = [];
      store.days[days[i]].forEach(function (rec) {
        if (rec.slot === slotId) items = items.concat(rec.items);
      });
      if (items.length > 0) return { isYesterday: days[i] === dayKey(1), items: items };
    }
    return null;
  }

  var TAB_INDEX = { meal: 0, water: 1, exercise: 2 };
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
      activeModal: 'none',      // 'none' | 'LG-01' | 'LG-02' | 'LG-02-form' | 'LG-04' | 'LG-05' | 'HM-02' | 'CAL'
      selectedDay: dayKey(),    // 홈에서 보고 있는 날짜. 기록·고치기·삭제도 이 날짜에 한다
      calendarMonth: null,      // 달력에 펼친 달 '2026-12'
      selectedMealSlot: currentSlot(),
      showSlotPicker: false,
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
      keypadFresh: false,       // 키보드를 막 열어, 처음 누른 숫자가 기존 숫자를 대신하는 상태
      searchQuery: '',
      foodForm: null,           // 무게·영양성분 적기에서 적는 중인 값
      extremeConfirmOpen: false,
      isSaving: false,
      characterState: 'idle',   // 'idle' | 'peek' | 'peekFood' | 'eating'
      characterProp: 'none',    // 'none' | 'emptyBowl'
      speechText: '안녕하세요! 오늘도 반가워요',
      dayRecords: store.days[dayKey()] || [], // 보고 있는 날짜의 기록
      displayedKcal: 0,
      displayedHasApprox: false,
      displayedMacros: { carb: 0, protein: 0, fat: 0 },
      displayedUnknown: {},
      displayedUnknownCount: 0,
      displayedSub: { sugar: 0, sodiumMg: 0, satFat: 0, cholesterolMg: 0 },
      undoToast: null,          // { type: 'add'|'delete'|'edit', message, targetRecordId?, deletedRecords?, previousRecords?, day }
      noticeText: null,
      reducedMotion: mqReduce ? mqReduce.matches : false
    };
  }

  var state = createInitialState();

  /* DOM 캐시 */
  var els = {
    stage: document.getElementById('stage'),
    stageLive: document.getElementById('stage-live'),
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
    sumGoal: document.getElementById('sum-goal'),
    detGoal: document.getElementById('det-goal'),
    detRange: document.getElementById('det-range'),
    sumGauge: document.getElementById('sum-gauge'),
    sumGaugeFill: document.getElementById('sum-gauge-fill'),
    detUnknownNote: document.getElementById('det-unknown-note'),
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
    homeDate: document.getElementById('home-date'),
    homeDateText: document.getElementById('home-date-text'),
    btnToday: document.getElementById('btn-today'),
    homeHeader: document.querySelector('.home-header'),
    statusTime: document.getElementById('status-time'),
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

  var TASTY_SUFFIX = ' 맛있어요!';

  /* 을/를. 한글로 끝나지 않으면 둘 다 적는다 */
  function objectJosa(word) {
    var code = word.charCodeAt(word.length - 1) - 0xAC00;
    if (!(code >= 0 && code <= 11171)) return '을(를)';
    return code % 28 ? '을' : '를';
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
    if (kcal <= 0 || !goal) return 0;
    return Math.min(100, Math.round((kcal / goal.axisMax) * 1000) / 10);
  }

  function macroPct(val, key) {
    if (val <= 0 || !goal) return 0;
    return Math.min(100, Math.round((val / goal.macros[key]) * 100));
  }

  /* 막대 색 상태: 화면에 보이는 숫자를 기준으로 정한다 (목표 범위 위쪽을 넘을 때만 빨강) */
  function gaugeStateClass(kcal) {
    return goal && kcal > goal.high ? 'is-over' : '';
  }

  function macroStateClass(val, key) {
    return goal && val > goal.macros[key] ? 'is-over' : '';
  }

  function kcalGoalText() {
    return goal ? '/ ' + fmt(goal.kcal) + 'kcal' : 'kcal';
  }

  function goalRangeText() {
    return '목표 범위 ' + fmt(goal.low) + '~' + fmt(goal.high) + 'kcal';
  }

  /* 목표가 바뀌면 목표 숫자, 범위 띠, 탄단지 목표를 한 번에 맞춘다. 목표가 없으면 막대와 목표 숫자를 숨긴다 */
  function applyGoal(nextGoal) {
    goal = nextGoal;
    var phone = document.getElementById('app');
    phone.classList.toggle('no-goal', !goal);
    [els.sumGoal, els.detGoal].forEach(function (el) { el.textContent = kcalGoalText(); });
    ['Carb', 'Protein', 'Fat'].forEach(function (name) {
      els['det' + name].nextElementSibling.textContent = goal ? '/' + goal.macros[name.toLowerCase()] + 'g' : 'g';
    });
    if (!goal) return;
    phone.style.setProperty('--zone-left', (goal.low / goal.axisMax * 100).toFixed(1) + '%');
    phone.style.setProperty('--zone-width', ((goal.high - goal.low) / goal.axisMax * 100).toFixed(1) + '%');
    els.detRange.textContent = goalRangeText();
    [els.sumGauge, els.detGauge].forEach(function (el) { el.setAttribute('aria-valuemax', String(Math.round(goal.axisMax))); });
  }

  function refreshGoal() {
    applyGoal(window.Goal.view(window.Goal.onDay(goalStore, state.selectedDay), goalStore.profile));
  }

  function applyGaugeColors(kcal, macros) {
    var isOver = !!gaugeStateClass(kcal);
    [els.sumGaugeFill, els.detGaugeFill].forEach(function (el) {
      el.classList.toggle('is-over', isOver);
    });
    els.detCarbFill.classList.toggle('is-over', !!macroStateClass(macros.carb, 'carb'));
    els.detProteinFill.classList.toggle('is-over', !!macroStateClass(macros.protein, 'protein'));
    els.detFatFill.classList.toggle('is-over', !!macroStateClass(macros.fat, 'fat'));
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

  function slotEditMsg(slotId) {
    return slotMeta(slotId).label + ' 기록을 고쳤어요';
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

  function hideNotice() {
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = null;
    state.noticeText = null;
    els.noticeToast.classList.add('hidden');
  }

  function showNotice(text) {
    if (noticeTimer) clearTimeout(noticeTimer);
    state.noticeText = text;
    els.noticeToast.textContent = text;
    els.noticeToast.classList.remove('hidden');
    noticeTimer = setTimeout(hideNotice, NOTICE_DURATION_MS);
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
    if (food.kind === 'named') {
      return { draftId: 'd' + (++draftSeq), foodId: food.id, unit: 'none', amount: 0, roughSize: 'normal' };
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
      return Math.round(amount * (food.servingAmount || food.baseAmount) * 10) / 10;
    }
    if (unit === 'package') {
      /* 1알에 0.5g인 건강기능식품은 소수점 셋째 자리까지 쓴다 */
      var digits = food.packageAmount < 10 ? 1000 : 10;
      return Math.round(amount * (food.packageAmount || food.baseAmount) * digits) / digits;
    }
    return amount;
  }

  function calcNutrition(food, unit, amount, roughSize) {
    var grams = getItemGrams(food, unit, amount, roughSize);
    var isApprox = unit === 'rough';
    /* 무게를 모르는 음식은 적은 값이 곧 먹은 값이다 */
    var factor = unit === 'none' ? 1 : grams / food.baseAmount;
    var kcal = food.kcal === null ? null : isApprox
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

  /* 1인분 · 1줄 · 1접시 */
  function servingUnit(food) {
    return food.servingUnit || '인분';
  }

  function roughDesc(food, roughSize) {
    return food.roughDesc ? food.roughDesc[roughSize] : ROUGH_META[roughSize].desc;
  }

  /* 단위를 바꾸면 0.8325인분처럼 될 수 있어, 계산은 그대로 하고 보이는 숫자만 줄인다 */
  function amountLabel(amount) {
    return String(Math.max(0.01, Math.round(amount * 100) / 100));
  }

  function formatAmountText(food, unit, amount, roughSize) {
    if (unit === 'none') return food.isUser ? '양 정보 없음' : '이름만 적었어요';
    var grams = getItemGrams(food, unit, amount, roughSize);
    if (unit === 'rough') {
      return ROUGH_META[roughSize].label + ' 약 ' + fmt(grams) + food.baseUnit;
    }
    if (unit === 'serving') {
      return amountLabel(amount) + servingUnit(food) + ' ' + fmt(grams) + food.baseUnit;
    }
    if (unit === 'package') {
      return amountLabel(amount) + food.packageUnit + ' ' + fmt(grams) + food.baseUnit;
    }
    return fmt(grams) + food.baseUnit;
  }

  function summarizeItems(items) {
    var kcal = 0;
    var hasApprox = false;
    var kcalKnown = false;
    var kcalMissing = false;
    var macros = { carb: 0, protein: 0, fat: 0 };
    var sub = { sugar: 0, sodiumMg: 0, satFat: 0, cholesterolMg: 0 };
    var unknownCount = 0;
    var hasKnown = {};
    var hasMissing = {};
    var isPartial = false;

    items.forEach(function (it) {
      var food = FOOD_MAP[it.foodId];
      if (!food) return;
      var c = calcNutrition(food, it.unit, it.amount, it.roughSize);
      if (c.kcal !== null) {
        kcal += c.kcal;
        kcalKnown = true;
      } else {
        kcalMissing = true;
      }
      if (c.isApprox) hasApprox = true;
      NUTRIENT_ROWS.forEach(function (row) {
        if (c.nutrition[row.key] === null) hasMissing[row.key] = true;
        else hasKnown[row.key] = true;
      });
      var allNull = c.nutrition.carb === null && c.nutrition.protein === null && c.nutrition.fat === null;
      if (allNull) {
        unknownCount++;
      } else {
        if (c.kcal === null || c.nutrition.carb === null || c.nutrition.protein === null || c.nutrition.fat === null) {
          unknownCount++;
          isPartial = true;
        }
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
    /* 아는 값만 더한 합계인지 (일부만 적은 음식이 섞였을 때) */
    unknown.isPartial = isPartial;
    unknown.isMixed = (kcalKnown && kcalMissing) || ['carb', 'protein', 'fat'].some(function (key) {
      return hasKnown[key] && hasMissing[key];
    });

    return {
      kcal: kcal,
      kcalUnknown: items.length > 0 && !kcalKnown,
      hasApprox: hasApprox,
      macros: macros,
      sub: sub,
      unknown: unknown,
      unknownCount: unknownCount
    };
  }

  function kcalText(sum) {
    if (sum.kcalUnknown) return '정보 없음';
    return (sum.hasApprox ? '약 ' : '') + fmt(sum.kcal) + 'kcal';
  }

  function computeTodayTotals() {
    var allItems = [];
    state.dayRecords.forEach(function (rec) {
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
    state.displayedUnknownCount = t.unknownCount;
    state.characterProp = isToday() && state.dayRecords.length > 0 ? 'emptyBowl' : 'none'; // 소품은 오늘만 남긴다
  }

  function getRecordsBySlot(slotId) {
    return state.dayRecords.filter(function (r) { return r.slot === slotId; });
  }

  /* 끼니 줄의 탄·단·지. 모두 모르면 0g 대신 '영양 정보 없음', 칼로리까지 모르면 '정보 없음' 한 번으로 충분하다 */
  function slotMacroText(sum) {
    if (isAllMacroUnknown(sum.unknown)) return sum.kcalUnknown ? '' : '영양 정보 없음';
    function part(label, key) { return label + ' ' + (sum.unknown[key] ? '–' : fmt(sum.macros[key])); }
    return part('탄', 'carb') + ' · ' + part('단', 'protein') + ' · ' + part('지', 'fat') + 'g';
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
      return { title: '먹었어요', namesText: '먹었어요', kcalText: '', macroText: '' };
    }
    var sum = summarizeItems(items);
    var shortTitle = names.length === 1 ? names[0] : (names[0] + ' 외 ' + (names.length - 1) + '개');
    return {
      title: shortTitle,
      namesText: names.join(', '),
      kcalText: kcalText(sum),
      macroText: slotMacroText(sum)
    };
  }

  /* ---------------------------------------------------------------
     렌더링 함수
     --------------------------------------------------------------- */
  function renderStage() {
    var isModalOpen = state.activeModal !== 'none';
    var isToastTop = state.undoToast && state.homeSheetMode === 'expanded' && !isModalOpen;

    var isEating = state.characterState === 'eating';

    /* 알림 막대가 위에 있는 동안에는 먹기가 끝나도 캐릭터를 작게 두어 가리지 않게 한다 */
    els.stage.className = 'stage';
    if (isModalOpen) {
      els.stage.classList.add('stage--peek');
      els.stage.classList.toggle('stage--calendar', state.activeModal === 'CAL');
    } else if (isToastTop) {
      els.stage.classList.add('stage--toast-compact');
    } else if (state.homeSheetMode === 'expanded') {
      els.stage.classList.add('stage--expanded');
    } else {
      els.stage.classList.add('stage--home');
    }
    els.stage.classList.toggle('stage--eating', isEating && !isModalOpen && !isToastTop);
    els.stage.classList.toggle('is-eating', isEating);
    els.stage.classList.toggle('stage--toast-below', !!state.undoToast && !isModalOpen && state.homeSheetMode === 'summary');

    els.orbWrap.className = 'orb-wrap';
    if (isToastTop) {
      els.orbWrap.classList.add('orb-wrap--xs');
    } else if (isModalOpen || state.homeSheetMode === 'expanded') {
      els.orbWrap.classList.add('orb-wrap--sm');
    } else if (isEating) {
      els.orbWrap.classList.add('orb-wrap--md');
    }

    /* 음식 이름이 길면 이름만 …로 줄이고 '맛있어요!'는 남긴다 */
    var isTasty = state.speechText.slice(-TASTY_SUFFIX.length) === TASTY_SUFFIX;
    els.stageBubble.innerHTML = isTasty
      ? '<span class="stage-bubble__food">' + esc(state.speechText.slice(0, -TASTY_SUFFIX.length)) + '</span><span class="stage-bubble__rest">' + TASTY_SUFFIX + '</span>'
      : esc(state.speechText);
    var showBubble = !isModalOpen && (state.homeSheetMode === 'summary' || isToastTop || isEating);
    els.stageBubble.classList.toggle('hidden', !showBubble);

    els.orbActionRing.classList.toggle('hidden', state.characterState !== 'eating');
    els.orbActionBadge.classList.toggle('hidden', state.characterState !== 'eating');

    var showProp = !isModalOpen && state.characterState !== 'eating' && state.characterProp === 'emptyBowl';
    els.orbProp.classList.toggle('hidden', !showProp);

    /* 이틀 이상 이어질 때만 보여 주고, 끊기면 조용히 비워 둔다 */
    var streak = streakDays();
    els.stageName.textContent = streak >= 2 ? streak + '일째 함께' : '';
  }

  function renderMealRowHtml(slot) {
    var sum = summarizeSlot(slot.id);
    var isCurrent = !sum && isToday() && slot.id === currentSlot();
    var iconCls = isCurrent ? 'meal-icon meal-icon--active' : 'meal-icon';
    var plusCls = isCurrent ? 'plus-btn plus-btn--accent' : 'plus-btn';

    var bodyHtml;
    if (sum) {
      bodyHtml =
        '<button type="button" class="meal-body" data-edit-meal="' + slot.id + '" aria-label="' + esc([slot.label, sum.title, sum.kcalText, sum.macroText.replace(/–/g, '정보 없음'), '기록 고치기'].filter(Boolean).join(', ')) + '">' +
          '<span class="meal-text">' +
            '<span class="meal-title-row"><span class="meal-name">' + esc(slot.label) + '</span><svg class="meal-chevron" aria-hidden="true"><use href="#i-chevron"/></svg></span>' +
            '<span class="meal-summary">' + esc(sum.title) + '</span>' +
          '</span>' +
          (sum.kcalText ? '<span class="meal-nums tabular"><span class="meal-kcal">' + esc(sum.kcalText) + '</span>' +
            (sum.macroText ? '<span class="meal-macros">' + esc(sum.macroText) + '</span>' : '') + '</span>' : '') +
        '</button>';
    } else {
      bodyHtml = '<div class="meal-body"><span class="meal-name">' + esc(slot.label) + '</span></div>';
    }

    return (
      '<div class="meal-row">' +
        '<span class="' + iconCls + '" aria-hidden="true"><svg><use href="#' + slot.icon + '"/></svg></span>' +
        bodyHtml +
        '<button type="button" class="' + plusCls + '" data-open-meal="' + slot.id + '" aria-label="' + esc(slot.label) + '에 음식 담기">' +
          '<svg aria-hidden="true"><use href="#i-plus"/></svg>' +
        '</button>' +
      '</div>'
    );
  }

  function isAllMacroUnknown(unknown) {
    return !!(unknown.carb && unknown.protein && unknown.fat);
  }

  /* 합계에서 빠진 음식이 있으면 알린다. 모두 모르면 '정보 없음'만으로 충분하다 */
  function unknownNoteText(unknown, unknownCount) {
    if (unknownCount === 0 || isAllMacroUnknown(unknown) || !unknown.isMixed) return '';
    return (unknown.isPartial ? '정보가 빠진 음식 ' : '정보가 없는 음식 ') + unknownCount + '개';
  }

  function renderUnknownNote() {
    var note = unknownNoteText(state.displayedUnknown, state.displayedUnknownCount);
    els.detUnknownNote.textContent = note ? note + (state.displayedUnknown.isPartial ? '는 아는 값만 더했어요' : '는 합계에 넣지 않았어요') : '';
    els.detUnknownNote.classList.toggle('hidden', !note);
    els.expandSheet.classList.toggle('expand-sheet--note', !!note);
  }

  function macroLineText(carb, protein, fat, unknown, unknownCount) {
    if (isAllMacroUnknown(unknown)) return '탄수화물·단백질·지방 정보 없음';
    var note = unknownNoteText(unknown, unknownCount);
    function part(label, val, isUnknown) {
      return label + ' ' + (isUnknown ? '정보 없음' : fmt(val) + 'g');
    }
    return part('탄', carb, unknown.carb) + ' · ' + part('단', protein, unknown.protein) + ' · ' + part('지', fat, unknown.fat) + (note ? ' · ' + note : '');
  }

  /* 상세 숫자 칸: 모르면 '정보 없음'만 두고 목표(/154g)는 숨긴다 */
  function setMacroNum(el, val, isUnknown) {
    el.textContent = isUnknown ? '정보 없음' : fmt(val);
    el.nextElementSibling.classList.toggle('hidden', !!isUnknown);
  }

  function renderDate() {
    var today = isToday();
    els.homeDateText.textContent = dayTextLong(state.selectedDay);
    els.homeDate.setAttribute('aria-label', dayTextLong(state.selectedDay) + ', 달력 열기');
    els.btnToday.classList.toggle('hidden', today);
    document.querySelectorAll('[data-day-word]').forEach(function (el) { el.textContent = today ? '오늘' : '이날'; });
  }

  function renderHome() {
    renderDate();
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
    els.sumMacroLine.textContent = macroLineText(m.carb, m.protein, m.fat, unknown, state.displayedUnknownCount);

    var mealRowsHtml = MEAL_SLOTS.map(renderMealRowHtml).join('');
    els.summaryMealSlot.innerHTML = mealRowsHtml;

    /* 상세 수치 */
    renderUnknownNote();
    els.detApprox.classList.toggle('hidden', !approx);
    els.detKcal.textContent = fmt(kcal);
    els.detGauge.setAttribute('aria-valuenow', String(kcal));
    els.detGaugeFill.style.setProperty('--fill', pct + '%');
    setMacroNum(els.detCarb, m.carb, unknown.carb);
    els.detCarbFill.style.setProperty('--fill', macroPct(m.carb, 'carb') + '%');
    setMacroNum(els.detProtein, m.protein, unknown.protein);
    els.detProteinFill.style.setProperty('--fill', macroPct(m.protein, 'protein') + '%');
    setMacroNum(els.detFat, m.fat, unknown.fat);
    els.detFatFill.style.setProperty('--fill', macroPct(m.fat, 'fat') + '%');
    applyGaugeColors(kcal, m);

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

    els.tabPanelMeal.innerHTML = mealRowsHtml;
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

  var BACK_BTN_HTML = '<button type="button" class="sheet-icon-btn" data-action="go-back" aria-label="뒤로"><svg aria-hidden="true"><use href="#i-back"/></svg></button>';

  /* 고친 끼니에 이미 기록이 있으면 저장하기 전에 합쳐진다고 알린다 */
  function mergeNoteHtml(fromSlot, toSlot) {
    if (fromSlot === toSlot || getRecordsBySlot(toSlot).length === 0) return '';
    return '<p class="merge-note" role="status">' + slotMeta(toSlot).label + '에 이미 기록이 있어요. 저장하면 하나로 합쳐져요.</p>';
  }

  /* 담은 음식 줄의 탄·단·지. 일부만 알면 모르는 값만 '정보 없음'으로 쓴다 */
  function pickedMacroText(calc) {
    var n = calc.nutrition;
    if (n.carb === null && n.protein === null && n.fat === null) {
      return calc.kcal === null ? '칼로리 정보 없음' : '영양성분 정보 없음';
    }
    if (n.carb !== null && n.protein !== null && n.fat !== null) {
      return '탄 ' + n.carb + ' · 단 ' + n.protein + ' · 지 ' + n.fat + 'g';
    }
    return [['탄', n.carb], ['단', n.protein], ['지', n.fat]]
      .filter(function (p) { return p[1] !== null; })
      .map(function (p) { return p[0] + ' ' + p[1] + 'g'; })
      .join(' · ') + ' · 나머지 정보 없음';
  }

  /* 무게를 모르는 음식은 '양 바꾸기' 대신 아는 값을 적게 한다 */
  function amountBtnHtml(food, draftId, editAttr) {
    var isNamed = food.kind === 'named';
    var label = isNamed ? '정보 적기' : '양 바꾸기';
    return '<button type="button" class="btn-sm-secondary btn-sm-secondary--wide" ' + (isNamed ? 'data-edit-info' : editAttr) + '="' + draftId + '" aria-label="' + esc(food.name) + (isNamed ? ' 무게·영양성분 적기' : ' 양 바꾸기') + '">' + label + '</button>';
  }

  /* 지난 날짜에 기록할 때는 창 제목에 날짜를 붙여, 어느 날에 남는지 알 수 있게 한다 */
  function pastDayPrefix() { return isToday() ? '' : dayText(state.selectedDay) + ' '; }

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

    /* 고치는 중에는 기존 기록을 덮어쓰는 '바로 기록'을 보여 주지 않는다 */
    var isEditing = !!state.editingReplaceSlot;
    var lastMealHtml = '';
    var lastMeal = !hasDraft && !isEditing ? findLastMeal(slot.id) : null;
    if (lastMeal) {
      lastMealHtml =
        '<div class="last-meal-card">' +
          '<div class="last-meal-copy">' +
            '<b>지난번과 같게</b>' +
            '<small>' + esc((lastMeal.isYesterday ? '어제 ' : '지난번 ') + slot.label + ' · ' + lastMeal.items.map(function (it) { return FOOD_MAP[it.foodId].name; }).join(', ')) + '</small>' +
          '</div>' +
          '<button type="button" class="btn-sm-primary" data-action="quick-last-meal">바로 기록</button>' +
        '</div>';
    }

    var rowsHtml = getFrequentFoods().map(function (f) {
      var isAdded = state.draftItems.some(function (it) { return isSameFood(it.foodId, f.id); });
      var subText = foodSubText(f);
      return (
        '<li class="food-row">' +
          '<button type="button" class="food-row-btn" data-open-detail="' + f.id + '" data-detail-origin="LG-01" aria-label="' + esc(f.name + ', ' + subText + ', ' + (isAdded ? '담음, 양 바꾸기' : '양 정하고 담기')) + '">' +
            '<span class="food-copy">' +
              '<b>' + esc(f.name) + '</b>' +
              '<small class="tabular">' + esc(subText) + '</small>' +
            '</span>' +
            '<span class="pick-icon-btn' + (isAdded ? ' pick-icon-btn--added' : '') + '" aria-hidden="true">' +
              '<svg><use href="#' + (isAdded ? 'i-check' : 'i-plus') + '"/></svg>' +
            '</span>' +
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
        var macroText = pickedMacroText(calc);
        return (
          '<div class="picked-card">' +
            '<div class="picked-card__copy">' +
              '<b>' + esc(f.name) + '</b>' +
              '<small class="tabular">' + esc(amtText) + ' · ' + esc(macroText) + '</small>' +
            '</div>' +
            '<div class="picked-card__actions">' +
              amountBtnHtml(f, it.draftId, 'data-edit-draft') +
              '<button type="button" class="btn-sm-secondary" data-remove-draft="' + it.draftId + '" aria-label="' + esc(f.name) + ' 빼기">빼기</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      footerHtml =
        '<div class="sheet-footer sheet-footer--tray">' +
          '<div class="picked-tray">' +
            '<p class="picked-summary tabular">' +
              '<span class="picked-label-group">담은 음식 <span class="picked-badge">' + state.draftItems.length + '</span></span>' +
              '<span class="picked-total">합계 ' + kcalText(sum) + '</span>' +
            '</p>' +
            '<div class="picked-cards-scroll' + (state.draftItems.length > 2 ? ' picked-cards-scroll--more' : '') + '">' + cardsHtml + '</div>' +
          '</div>' +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn-square" data-notice="사진 메모는 아직 준비 중이에요" aria-label="사진"><svg aria-hidden="true"><use href="#i-camera"/></svg><span>사진</span></button>' +
            '<button type="button" class="btn-primary" data-action="save-meal">' + (isEditing ? '저장하기' : '기록하기') + '</button>' +
          '</div>' +
        '</div>';
    } else if (isEditing) {
      footerHtml =
        '<div class="sheet-footer">' +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn-secondary" data-action="go-back">고치기로 돌아가기</button>' +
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
      '<div class="sheet-title-row' + (isEditing ? ' sheet-title-row--with-back' : '') + '">' +
        (isEditing ? BACK_BTN_HTML : '') +
        '<h3 id="modal-title">' + esc(isEditing ? slot.label + ' 기록 고치기' : pastDayPrefix() + slot.label + ' 기록') + '</h3>' +
        '<button type="button" class="btn-text" data-action="toggle-slot-picker">끼니 바꾸기</button>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      slotPickerHtml +
      '<div class="modal-sheet-body">' +
        (isEditing ? mergeNoteHtml(state.editingReplaceSlot, state.selectedMealSlot) : '') +
        lastMealHtml +
        '<button type="button" class="search-field" data-action="open-search">' +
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

  function normalizeName(str) {
    return str.replace(/\s+/g, '').toLowerCase();
  }

  /* 같은 음식인데 적는 법이 다른 이름을 하나로 맞춘다. 줄바꿈으로 나눈 이름 여러 개를 한 번에 받는다 */
  function searchKeys(text) {
    return text.replace(/[^\S\n]+/g, '').toLowerCase()
      .replace(/돈까스/g, '돈가스').replace(/자장/g, '짜장').replace(/달걀/g, '계란').replace(/후라이/g, '프라이')
      .split('\n');
  }

  function searchKey(str) {
    return searchKeys(str.replace(/\n/g, ' '))[0];
  }

  var SEARCH_LIMIT = 30;

  /* 이름이 같은 음식, 그 이름으로 시작하는 음식, 이름에 들어 있는 음식,
     종류·회사 이름까지 합쳐 적은 낱말이 모두 들어 있는 음식 순서.
     같은 순서 안에서는 일반 음식, 제품, 건강기능식품 순서이고 짧은 이름이 먼저다.
     전체 개수와 앞의 SEARCH_LIMIT개만 돌려준다 */
  function searchFoods(query) {
    var q = searchKey(query);
    var words = query.trim().split(/\s+/).map(searchKey);
    var matches = [];
    foodLists.forEach(function (list, listOrder) {
      function matching(keys) {
        return words.map(function (w) { return keys.map(function (key) { return key.indexOf(w) >= 0; }); });
      }
      var kindHas = matching(list.kindKeys);
      var labelHas = matching(list.labelKeys);
      for (var i = 0; i < list.nameKeys.length; i++) {
        var key = list.nameKeys[i];
        var at = key.indexOf(q);
        var parts = list.parts[i];
        var rank = -1;
        if (key === q || (parts && (parts.head === q || parts.joined === q))) rank = 0;
        else if (at === 0 || (parts && parts.joined.indexOf(q) === 0)) rank = 1;
        else if (at > 0) rank = 2;
        else {
          var w = 0;
          while (w < words.length && (key.indexOf(words[w]) >= 0 || kindHas[w][list.kindOf[i]] || labelHas[w][list.labelOf[i]])) w++;
          if (w === words.length) rank = 3;
        }
        /* 순서를 숫자 하나로 만들어 빠르게 정렬한다 */
        if (rank >= 0) matches.push({ order: rank * 1e4 + list.groupOf[i] * 1e3 + Math.min(key.length, 999), list: listOrder, index: i });
      }
    });
    matches.sort(function (a, b) { return a.order - b.order || a.list - b.list || a.index - b.index; });
    return {
      total: matches.length,
      foods: matches.slice(0, SEARCH_LIMIT).map(function (m) { return buildFood(foodLists[m.list], m.index); })
    };
  }

  var FORM_OPEN_BTN_HTML = '<button type="button" class="btn-secondary btn-secondary--form" data-action="open-food-form">무게·영양성분 적기 (선택)</button>';

  function renderSearchResults() {
    var name = state.searchQuery.trim().replace(/\s+/g, ' ');
    var box = document.getElementById('search-results');
    /* 이미 담은 음식이 있거나 고치는 중이면 바로 기록하지 않고 함께 담는다 */
    var addOnly = state.draftItems.length > 0 || !!state.editingReplaceSlot;
    document.getElementById('search-clear').classList.toggle('hidden', !state.searchQuery);
    if (!name) {
      box.innerHTML = '<p class="search-guide">먹은 음식의 이름을 적어 주세요.</p>';
      return;
    }
    var result = searchFoods(name);
    var found = result.foods;
    if (found.length === 0 && foodFilesLeft > 0) {
      box.innerHTML = '<p class="search-guide">음식 목록을 불러오고 있어요.</p>';
      return;
    }
    if (found.length === 0) {
      box.innerHTML =
        '<div class="empty-search">' +
          '<b>목록에 없는 음식이에요</b>' +
          '<p>이름만으로도 ' + (addOnly ? '담을' : '기록할') + ' 수 있어요.</p>' +
        '</div>' +
        '<button type="button" class="btn-primary btn-primary--compact" data-action="use-typed-name"><span class="btn-ellipsis">‘' + esc(name) + '’</span><span class="btn-fixed">그대로 ' + (addOnly ? '담기' : '기록하기') + '</span></button>' +
        FORM_OPEN_BTN_HTML;
      return;
    }
    var hasExact = normalizeName(found[0].name) === normalizeName(name);
    box.innerHTML =
      '<p class="section-label">찾은 음식 ' + fmt(result.total) + '개' + (result.total > SEARCH_LIMIT ? ' 중 ' + SEARCH_LIMIT + '개' : '') + '</p>' +
      '<ul class="food-list">' +
        found.map(function (f) {
          var isAdded = state.draftItems.some(function (it) { return isSameFood(it.foodId, f.id); });
          var subText = foodSubText(f);
          return (
            '<li class="food-row food-row--tall food-row--wrap">' +
              '<button type="button" class="food-row-btn" data-open-detail="' + f.id + '" data-detail-origin="LG-02" aria-label="' + esc(f.name + ', ' + subText + ', ' + (isAdded ? '담음, 양 바꾸기' : '양 정하고 담기')) + '">' +
                '<span class="food-copy"><b>' + esc(f.name) + '</b><small class="tabular">' + esc(subText) + '</small></span>' +
                '<span class="pick-icon-btn' + (isAdded ? ' pick-icon-btn--added' : '') + '" aria-hidden="true"><svg><use href="#' + (isAdded ? 'i-check' : 'i-plus') + '"/></svg></span>' +
              '</button>' +
            '</li>'
          );
        }).join('') +
        (hasExact ? '' :
          '<li class="food-row food-row--tall">' +
            '<div class="food-copy"><b>찾는 음식이 없나요?</b><small>‘' + esc(name) + '’ 그대로 ' + (addOnly ? '담기' : '기록하기') + '</small></div>' +
            '<button type="button" class="btn-sm-secondary btn-sm-secondary--wide" data-action="use-typed-name" aria-label="' + esc('‘' + name + '’ 그대로 ' + (addOnly ? '담기' : '기록하기')) + '">' + (addOnly ? '담기' : '바로 기록') + '</button>' +
          '</li>') +
      '</ul>' +
      (result.total > SEARCH_LIMIT ? '<p class="search-guide">회사 이름이나 맛을 함께 적으면 더 정확히 찾아요.</p>' : '') +
      (hasExact ? '' : FORM_OPEN_BTN_HTML);
  }

  /* 글자를 적는 도중에 입력칸을 다시 만들면 한글이 끊기므로, 열 때 한 번만 만들고 그 뒤에는 결과만 바꾼다 */
  function renderLG02() {
    if (renderedModal !== 'LG-02') {
      els.modalSheet.innerHTML =
        '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
        '<div class="sheet-title-row sheet-title-row--with-back">' +
          BACK_BTN_HTML +
          '<div class="orb-wrap orb-wrap--mini" aria-hidden="true"><span class="orb-aura"></span><span class="orb-sphere">' + (window.createCharacterSvg ? window.createCharacterSvg('mini') : '') + '</span></div>' +
          '<h3 id="modal-title">음식 찾기</h3>' +
          '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
        '</div>' +
        '<div class="modal-sheet-body">' +
          '<div class="search-field search-field--active">' +
            '<svg aria-hidden="true"><use href="#i-search"/></svg>' +
            '<input id="search-input" class="search-input" type="text" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="음식 이름으로 찾기" aria-label="음식 이름">' +
            '<button type="button" id="search-clear" class="btn-text" data-action="clear-search">지우기</button>' +
          '</div>' +
          '<div id="search-results" aria-live="polite"></div>' +
        '</div>';
      document.getElementById('search-input').value = state.searchQuery;
    }
    renderSearchResults();
  }

  var FORM_FIELDS = [
    { key: 'amount', label: '먹은 양', unit: 'g' },
    { key: 'kcal', label: '칼로리', unit: 'kcal' },
    { key: 'carb', label: '탄수화물', unit: 'g' },
    { key: 'protein', label: '단백질', unit: 'g' },
    { key: 'fat', label: '지방', unit: 'g' }
  ];

  /* 무게·영양성분 적기. 음식 찾기처럼 열 때 한 번만 만든다 */
  function renderFoodForm() {
    var form = state.foodForm;
    function fieldHtml(f) {
      return '<label class="form-field"><span class="form-label">' + f.label + ' <small>(선택)</small></span>' +
        '<span class="text-field tabular"><input class="search-input" type="text" inputmode="decimal" autocomplete="off" data-form-field="' + f.key + '" id="form-' + f.key + '" value="' + esc(form.values[f.key]) + '" aria-label="' + f.label + ' (선택), ' + f.unit + '">' +
        '<span class="text-field__unit" aria-hidden="true">' + f.unit + '</span></span></label>';
    }
    if (renderedModal !== 'LG-02-form') {
      els.modalSheet.innerHTML =
        '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
        '<div class="sheet-title-row sheet-title-row--with-back">' +
          BACK_BTN_HTML +
          '<div class="orb-wrap orb-wrap--mini" aria-hidden="true"><span class="orb-aura"></span><span class="orb-sphere">' + (window.createCharacterSvg ? window.createCharacterSvg('mini') : '') + '</span></div>' +
          '<h3 id="modal-title">무게·영양성분 적기</h3>' +
          '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
        '</div>' +
        '<div class="modal-sheet-body">' +
          '<label class="form-field"><span class="form-label">음식 이름</span>' +
            '<span class="text-field"><input class="search-input" type="text" maxlength="30" autocomplete="off" data-form-field="name" id="form-name" value="' + esc(form.values.name) + '"></span></label>' +
          '<div class="form-row form-row--2">' + FORM_FIELDS.slice(0, 2).map(fieldHtml).join('') + '</div>' +
          '<div class="form-row form-row--3">' + FORM_FIELDS.slice(2).map(fieldHtml).join('') + '</div>' +
          '<div id="form-confirm"></div>' +
          '<button type="button" class="btn-primary btn-primary--compact btn-primary--form" data-action="save-food-form">' + (form.draftId ? '이 내용으로 바꾸기' : '목록에 담기') + '</button>' +
          '<small class="hint-text">아는 것만 적어도 돼요. 나머지는 ‘정보 없음’으로 남아요.</small>' +
        '</div>';
    }
    document.getElementById('form-confirm').innerHTML = !state.extremeConfirmOpen ? '' :
      '<div class="extreme-confirm" role="alert">' +
        '<p>' + fmt(formNumber('kcal')) + 'kcal예요. 이 양이 맞나요?</p>' +
        '<div class="extreme-confirm__btns">' +
          '<button type="button" class="btn-sm-secondary" data-action="cancel-extreme">다시 적기</button>' +
          '<button type="button" class="btn-sm-primary" data-action="confirm-food-form">그대로 담기</button>' +
        '</div>' +
      '</div>';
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
        { id: 'serving', label: servingUnit(food) + ' (' + food.servingAmount + food.baseUnit + ')' },
        { id: 'weight', label: food.baseUnit },
        { id: 'rough', label: '눈대중' }
      ];
    } else if (food.kind === 'packaged') {
      unitTabs = [
        { id: 'package', label: food.packageUnit + ' (' + food.packageAmount + food.baseUnit + ')' },
        { id: 'weight', label: food.baseUnit }
      ];
      /* 5g이 안 되면 1g씩 재기 어려워 1회분으로만 적는다 */
      if (food.packageAmount < 5) unitTabs.pop();
    } else if (food.kind === 'base') {
      unitTabs = [{ id: 'weight', label: food.baseUnit }];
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
      hintHtml = '<small class="hint-text hint-text--detail tabular">' + esc(roughDesc(food, state.roughSize)) + ' · 약 ' + fmt(calc.grams) + food.baseUnit + '</small>';
    } else {
      var unitSuffix = state.portionUnit === 'weight'
        ? food.baseUnit
        : (state.portionUnit === 'serving' ? servingUnit(food) : food.packageUnit);
      var displayAmt = kbOpen ? state.keypadBuffer : amountLabel(state.portionAmount);
      controlHtml =
        '<div class="capsule-stepper' + (kbOpen ? ' capsule-stepper--focused' : '') + '">' +
          '<button type="button" class="capsule-stepper__btn" data-step="-1" aria-label="양 줄이기"><svg aria-hidden="true"><use href="#i-minus"/></svg></button>' +
          '<button type="button" class="capsule-stepper__val-btn tabular" data-action="open-keypad" aria-label="양 직접 입력">' +
            '<span' + (kbOpen && state.keypadFresh ? ' class="is-replaceable"' : '') + '>' + esc(displayAmt) + (kbOpen ? '<span class="caret" aria-hidden="true"></span>' : '') + '</span>' +
            '<small>' + esc(unitSuffix) + '</small>' +
          '</button>' +
          '<button type="button" class="capsule-stepper__btn" data-step="1" aria-label="양 늘리기"><svg aria-hidden="true"><use href="#i-plus"/></svg></button>' +
        '</div>';
      if (!kbOpen) {
        /* 피자 한 판, 큰 케이크처럼 나눠 먹는 음식은 먹은 만큼만 적게 안내한다 */
        var isShared = food.kind === 'packaged' && food.kcal * food.packageAmount / food.baseAmount > SHARED_KCAL;
        var guide = food.kind === 'base'
          ? '1인분 양은 정보가 없어요. 먹은 양을 적어 주세요.'
          : isShared
          ? ('1' + food.packageUnit + ' 전체 양이에요. 나눠 먹었으면 0.5처럼 적어 주세요.')
          : food.kind === 'packaged'
          ? ('1' + food.packageUnit + topicJosa(food.packageUnit) + ' ' + food.packageAmount + food.baseUnit + amountEnding(food.baseUnit) + '. 숫자를 누르면 직접 적을 수 있어요.')
          : (food.kind === 'general'
            ? ('1' + servingUnit(food) + topicJosa(servingUnit(food)) + ' ' + food.servingAmount + food.baseUnit + amountEnding(food.baseUnit) + '. 숫자를 누르면 직접 적을 수 있어요.')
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
      var unitLabel = state.portionUnit === 'weight' ? food.baseUnit : (state.portionUnit === 'serving' ? servingUnit(food) : food.packageUnit);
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
            '<button type="button" class="btn-primary" data-action="commit-detail">' + (state.editingDraftId ? '이 양으로 바꾸기' : '목록에 담기') + '</button>' +
          '</div>' +
        '</div>';
    }

    var rightMeta = food.kind === 'custom'
      ? '<button type="button" class="detail-kcal-link" data-action="open-food-form"><span>영양성분 적기</span><svg aria-hidden="true"><use href="#i-chevron"/></svg></button>'
      : (food.source ? '<span class="detail-kcal-base detail-source">' + esc(food.source) + '</span>' : '');

    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row sheet-title-row--with-back">' +
        BACK_BTN_HTML +
        '<h3 id="modal-title"' + (food.name.length > 14 ? ' class="is-long"' : '') + '>' + esc(food.name) + '</h3>' +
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
            '<strong class="detail-kcal-num">' + (calc.kcal === null ? '칼로리 정보 없음' : prefix + fmt(calc.kcal) + 'kcal') + '</strong>' +
            '<span class="detail-kcal-base">' + prefix + fmt(calc.grams) + food.baseUnit + ' 기준</span>' +
          '</div>' +
          (kbOpen ? '' : rightMeta) +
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
    var hasRecords = state.dayRecords.length > 0;

    function nutText(key, val, unit) {
      if (t.unknown[key]) return '정보 없음';
      return (t.hasApprox && val > 0 ? '약 ' : '') + fmt(val) + unit;
    }

    function macroText(key) {
      return nutText(key, t.macros[key], 'g') + (t.unknown[key] || !goal ? '' : ' / ' + goal.macros[key] + 'g');
    }

    var mealsHtml = '';
    if (!hasRecords) {
      mealsHtml = '<p class="empty-today-copy">' + (isToday() ? '오늘 첫 기록은 뭘로 할까요?' : '이 날은 남겨 둔 기록이 없어요') + '</p>';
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
        '<h3 id="modal-title">' + (isToday() ? '오늘' : dayText(state.selectedDay)) + ' 숫자</h3>' +
        '<button type="button" class="sheet-icon-btn" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      '<div class="modal-sheet-body">' +
        '<p class="section-label">' + (isToday() ? '오늘' : '이날') + ' 먹은 칼로리</p>' +
        '<div class="today-kcal-row">' +
          (p ? '<span class="kcal-approx">약</span>' : '') +
          '<span class="kcal-num tabular">' + fmt(t.kcal) + '</span>' +
          '<span class="kcal-goal tabular">' + kcalGoalText() + '</span>' +
        '</div>' +
        (goal ? '<div class="smooth-gauge" role="progressbar" aria-valuenow="' + t.kcal + '" aria-valuemin="0" aria-valuemax="' + Math.round(goal.axisMax) + '">' +
          '<span class="smooth-gauge__zone"></span>' +
          '<span class="smooth-gauge__fill ' + gaugeStateClass(t.kcal) + '" style="--fill: ' + pct + '%;"></span>' +
          '<span class="smooth-gauge__marks"></span>' +
        '</div>' +
        '<small class="hint-text tabular">' + goalRangeText() + '</small>': '') +
        '<p class="section-label" style="margin-top: 8px;">탄수화물·단백질·지방</p>' +
        '<div class="today-macro-list tabular">' +
          '<div class="today-macro-item"><p><span>탄수화물</span><span>' + macroText('carb') + '</span></p><div class="macro-bar macro-bar--lg"><span class="' + macroStateClass(t.macros.carb, 'carb') + '" style="--fill: ' + macroPct(t.macros.carb, 'carb') + '%;"></span></div></div>' +
          '<div class="today-macro-item"><p><span>단백질</span><span>' + macroText('protein') + '</span></p><div class="macro-bar macro-bar--lg"><span class="' + macroStateClass(t.macros.protein, 'protein') + '" style="--fill: ' + macroPct(t.macros.protein, 'protein') + '%;"></span></div></div>' +
          '<div class="today-macro-item"><p><span>지방</span><span>' + macroText('fat') + '</span></p><div class="macro-bar macro-bar--lg"><span class="' + macroStateClass(t.macros.fat, 'fat') + '" style="--fill: ' + macroPct(t.macros.fat, 'fat') + '%;"></span></div></div>' +
        '</div>' +
        '<div class="nutrition-table tabular" style="margin-top: 12px; border-top: 1px solid var(--surface-hairline); padding-top: 4px;">' +
          '<p><span>당류</span><span>' + nutText('sugar', t.sub.sugar, 'g') + '</span></p>' +
          '<p><span>나트륨</span><span>' + nutText('sodiumMg', t.sub.sodiumMg, 'mg') + '</span></p>' +
          '<p><span>포화지방</span><span>' + nutText('satFat', t.sub.satFat, 'g') + '</span></p>' +
          '<p><span>콜레스테롤</span><span>' + nutText('cholesterolMg', t.sub.cholesterolMg, 'mg') + '</span></p>' +
        '</div>' +
        (t.unknownCount > 0 ? '<small class="hint-text">' + (t.unknown.isPartial
          ? '정보가 빠진 음식 ' + t.unknownCount + '개는 아는 값만 더했어요.'
          : '영양성분을 모르는 음식 ' + t.unknownCount + '개는 합계에 넣지 않았어요.') + '</small>' : '') +
        '<p class="section-label" style="margin-top: 8px;">끼니별</p>' +
        mealsHtml +
      '</div>';
  }

  function renderLG04() {
    var origSlot = slotMeta(state.editSlotOriginal || currentSlot());
    var targetSlotId = state.editSlotTarget || state.editSlotOriginal || currentSlot();

    var itemsHtml = '';
    if (state.editItems.length === 0) {
      itemsHtml = '<p class="edit-empty-note">' + (state.editHadItems ? '음식을 모두 뺐어요. 저장하면 ' + esc(origSlot.label) + ' 기록이 지워져요.' : '메뉴 없이 기록했어요') + '</p>';
    } else {
      itemsHtml = '<ul class="food-list">' + state.editItems.map(function (it) {
        var f = FOOD_MAP[it.foodId];
        if (!f) return '';
        var calc = calcNutrition(f, it.unit, it.amount, it.roughSize);
        var amtText = formatAmountText(f, it.unit, it.amount, it.roughSize);
        var itemKcal = calc.kcal === null ? '칼로리 정보 없음' : (calc.isApprox ? '약 ' : '') + fmt(calc.kcal) + 'kcal';
        return (
          '<li class="food-row food-row--edit">' +
            '<div class="food-copy">' +
              '<b class="tabular">' + esc(f.name + ' · ' + itemKcal) + '</b>' +
              '<small class="tabular">' + esc(amtText) + '</small>' +
            '</div>' +
            amountBtnHtml(f, it.draftId, 'data-edit-item') +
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
        '<h3 id="modal-title">' + esc(pastDayPrefix() + origSlot.label) + ' 기록 고치기</h3>' +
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
        mergeNoteHtml(origSlot.id, targetSlotId) +
      '</div>' +
      '<div class="sheet-footer">' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn-square" data-action="delete-meal" aria-label="삭제"><svg aria-hidden="true"><use href="#i-trash"/></svg><span>삭제</span></button>' +
          '<button type="button" class="btn-primary" data-action="save-edit-meal">저장하기</button>' +
        '</div>' +
      '</div>';
  }

  /* 월간 달력. 기록이 있는 날에만 파란 점을 찍고, 기록이 없는 날은 아무 표시도 하지 않는다 */
  function renderCalendar() {
    var today = dayKey();
    var first = dateOf(state.calendarMonth);
    var year = first.getFullYear();
    var month = first.getMonth();
    var isThisMonth = state.calendarMonth === today.slice(0, 7);
    var lastDate = new Date(year, month + 1, 0).getDate();
    var cells = '';
    for (var date = 1; date <= lastDate; date++) {
      var key = keyOf(new Date(year, month, date));
      var isPicked = key === state.selectedDay;
      var hasDot = hasRecordsOn(key);
      cells += '<button type="button" class="calendar-day' + (isPicked ? ' is-picked' : '') + '" data-day="' + key + '"' +
        (date === 1 ? ' style="grid-column-start: ' + (first.getDay() + 1) + ';"' : '') +
        (key > today ? ' disabled' : '') + (key === today ? ' aria-current="date"' : '') + ' aria-pressed="' + isPicked + '"' +
        ' aria-label="' + dayTextLong(key) + (key === today ? ', 오늘' : '') + (hasDot ? ', 기록 있음' : '') + '">' +
        '<span class="calendar-day__num">' + date + '</span>' + (hasDot ? '<span class="calendar-day__dot"></span>' : '') + '</button>';
    }
    els.modalSheet.innerHTML =
      '<div class="sheet-handle-btn" aria-hidden="true"><span class="sheet-handle-pill"></span></div>' +
      '<div class="sheet-title-row sheet-title-row--calendar">' +
        '<button type="button" class="sheet-icon-btn" data-month="-1" aria-label="이전 달"><svg aria-hidden="true"><use href="#i-back"/></svg></button>' +
        '<h3 id="modal-title" class="tabular" aria-live="polite">' + year + '년 ' + (month + 1) + '월</h3>' +
        '<button type="button" class="sheet-icon-btn sheet-icon-btn--next" data-month="1" aria-label="다음 달"' + (isThisMonth ? ' disabled' : '') + '><svg aria-hidden="true"><use href="#i-back"/></svg></button>' +
        '<button type="button" class="sheet-icon-btn sheet-icon-btn--close" data-action="close-modal" aria-label="닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '</div>' +
      '<div class="modal-sheet-body">' +
        '<div class="calendar-week" aria-hidden="true">' + WEEKDAYS.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
        '<div class="calendar-grid tabular">' + cells + '</div>' +
        '<p class="calendar-note"><span class="calendar-day__dot" aria-hidden="true"></span>기록이 있는 날이에요</p>' +
      '</div>';
  }

  /* 다시 그려도 목록이 맨 위로 튀지 않게 창마다 내린 위치를 기억한다 */
  var renderedModal = null;
  var modalScroll = {};
  /* 새로 담은 음식이 '담은 음식' 칸에서 바로 보이게 끝으로 내린다 */
  var trayToEnd = false;

  /* ---------------------------------------------------------------
     키보드 · 화면 읽기 기능: 창을 열고 닫거나 다시 그려도 선택 위치를 잃지 않게 한다
     --------------------------------------------------------------- */
  var FOCUS_ATTRS = ['data-open-meal', 'data-edit-meal', 'data-open-detail', 'data-edit-draft', 'data-remove-draft', 'data-edit-item', 'data-edit-info', 'data-remove-edit-item', 'data-edit-slot', 'data-pick-slot', 'data-unit', 'data-rough', 'data-step', 'data-key', 'data-month', 'data-day', 'data-action', 'data-notice'];
  var modalOpener = null;
  /* 양 정하기를 연 버튼. 담거나 돌아오면 이 버튼으로 선택 위치를 돌려놓는다 */
  var detailOpener = null;
  var detailResult = null;

  function describeFocus(el) {
    if (!el || el === document.body) return null;
    if (el.id) return { id: el.id };
    for (var i = 0; i < FOCUS_ATTRS.length; i++) {
      if (el.hasAttribute(FOCUS_ATTRS[i])) return { attr: FOCUS_ATTRS[i], value: el.getAttribute(FOCUS_ATTRS[i]) };
    }
    return null;
  }

  function findVisible(attr, value, root) {
    var list = root.querySelectorAll('[' + attr + ']');
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute(attr) === value && list[i].getClientRects().length > 0) return list[i];
    }
    return null;
  }

  function restoreFocus(desc, root) {
    var el = null;
    if (desc && desc.id) el = document.getElementById(desc.id);
    else if (desc) el = findVisible(desc.attr, desc.value, root);
    /* 처음 기록하거나 기록을 지우면 끼니 줄의 모양이 바뀌므로 같은 끼니의 + 버튼으로 간다 */
    if (!el && desc && desc.attr === 'data-edit-meal') el = findVisible('data-open-meal', desc.value, root);
    if (!el || el.getClientRects().length === 0) return false;
    el.focus({ preventScroll: true });
    return true;
  }

  function setBackgroundInert(on) {
    [document.querySelector('.home-header'), els.stage, els.expandSheet, document.querySelector('.bottom-nav-wrap')].forEach(function (el) {
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  function renderModal() {
    var open = state.activeModal !== 'none';
    var wasOpen = renderedModal !== null;
    var previousModal = renderedModal;
    var screenChanged = previousModal !== state.activeModal;
    var focusedInModal = els.modalSheet.contains(document.activeElement) ? describeFocus(document.activeElement) : null;
    els.modalOverlay.classList.toggle('hidden', !open);
    els.modalSheet.classList.toggle('hidden', !open);
    els.modalSheet.classList.toggle('modal-sheet--full', state.activeModal === 'LG-02' || state.activeModal === 'LG-02-form');
    els.modalSheet.classList.toggle('modal-sheet--calendar', state.activeModal === 'CAL');
    els.modalHomeIndicator.classList.toggle('hidden', !open);
    setBackgroundInert(open);
    var oldBody = els.modalSheet.querySelector('.modal-sheet-body');
    if (oldBody && renderedModal) modalScroll[renderedModal] = oldBody.scrollTop;
    var oldTray = els.modalSheet.querySelector('.picked-cards-scroll');
    if (oldTray) modalScroll.tray = oldTray.scrollTop;
    if (!open) {
      els.modalSheet.innerHTML = '';
      renderedModal = null;
      modalScroll = {};
      if (wasOpen && !restoreFocus(modalOpener, els.expandSheet)) {
        document.getElementById('btn-sheet-handle').focus({ preventScroll: true });
      }
      modalOpener = null;
      return;
    }
    /* 양 정하기는 음식마다 새로 열리므로 맨 위에서 시작한다 */
    if (state.activeModal === 'LG-05' && renderedModal !== 'LG-05') modalScroll['LG-05'] = 0;
    if (state.activeModal === 'LG-01') renderLG01();
    else if (state.activeModal === 'LG-02') renderLG02();
    else if (state.activeModal === 'LG-02-form') renderFoodForm();
    else if (state.activeModal === 'LG-04') renderLG04();
    else if (state.activeModal === 'LG-05') renderLG05();
    else if (state.activeModal === 'HM-02') renderHM02();
    else if (state.activeModal === 'CAL') renderCalendar();
    renderedModal = state.activeModal;
    els.modalSheet.querySelector('.modal-sheet-body').scrollTop = modalScroll[renderedModal] || 0;
    var tray = els.modalSheet.querySelector('.picked-cards-scroll');
    if (tray) {
      tray.scrollTop = trayToEnd ? tray.scrollHeight : (modalScroll.tray || 0);
      trayToEnd = false;
    }
    if (screenChanged) {
      var fromDetail = previousModal === 'LG-05' || previousModal === 'LG-02-form';
      var backToRow = fromDetail &&
        (restoreFocus(detailOpener, els.modalSheet) || restoreFocus(detailResult, els.modalSheet));
      if (fromDetail && state.activeModal !== 'LG-02-form' && state.activeModal !== 'LG-05') detailOpener = detailResult = null;
      if (backToRow) { /* 누르던 음식 줄로 돌아갔다 */ }
      else if (state.activeModal === 'LG-02-form') document.getElementById('form-amount').focus({ preventScroll: true });
      else if (state.activeModal === 'LG-02') document.getElementById('search-input').focus({ preventScroll: true });
      else els.modalSheet.focus({ preventScroll: true });
    } else if (focusedInModal && !els.modalSheet.contains(document.activeElement)) {
      if (!restoreFocus(focusedInModal, els.modalSheet)) els.modalSheet.focus({ preventScroll: true });
    }
  }

  function render() {
    var focused = describeFocus(document.activeElement);
    if (state.activeModal !== 'none' && renderedModal === null) modalOpener = focused;
    renderStage();
    renderHome();
    renderUndoToast();
    renderModal();
    if (state.activeModal === 'none' && focused && document.activeElement === document.body) {
      restoreFocus(focused, els.expandSheet);
    }
  }

  /* ---------------------------------------------------------------
     액션 함수
     --------------------------------------------------------------- */
  /* 다른 날짜를 본다. 오늘보다 뒤로는 가지 않는다 */
  function selectDay(day) {
    if (day > dayKey() || day === state.selectedDay) return;
    var toward = day < state.selectedDay ? 1 : -1; // 전날은 왼쪽에서, 다음날은 오른쪽에서 들어온다
    cancelEatAnim();
    state.selectedDay = day;
    state.dayRecords = store.days[day] || [];
    refreshGoal();
    applyTotalsToDisplayed();
    state.characterState = 'idle';
    state.speechText = homeSpeech();
    render();
    els.stageLive.textContent = dayTextLong(day) + '. ' + state.speechText;
    slideIn(toward);
    window.OrbMotion.look(els.orbWrap, toward, 0.2, 900);
  }

  /* 날짜가 바뀌면 숫자와 말풍선이 민 방향으로 짧게 들어온다 */
  function slideIn(toward) {
    if (state.reducedMotion) return;
    [els.homeDateText, els.stageBubble, els.sheetSummary, els.sheetDetail].forEach(function (el) {
      el.animate([
        { transform: 'translateX(' + (-28 * toward) + 'px)', opacity: 0.2 },
        { transform: 'none', opacity: 1 }
      ], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }

  function openCalendar() {
    state.calendarMonth = state.selectedDay.slice(0, 7);
    state.activeModal = 'CAL';
    state.characterState = 'peek';
    render();
  }

  function moveMonth(step) {
    var d = dateOf(state.calendarMonth);
    var next = keyOf(new Date(d.getFullYear(), d.getMonth() + step, 1)).slice(0, 7);
    if (next > dayKey().slice(0, 7)) return;
    state.calendarMonth = next;
    render();
  }

  /* 오브를 톡 누르면 통통 뛰며 한마디씩 번갈아 한다 */
  var TAP_LINES = ['오늘도 기록하러 와 주셨네요!', '날짜를 밀면 지난 기록도 볼 수 있어요', '궁금한 음식은 편하게 찾아보세요'];
  var tapCount = 0;
  function tapOrb() {
    if (state.characterState === 'eating') return;
    state.speechText = TAP_LINES[tapCount++ % TAP_LINES.length];
    renderStage();
    els.stageLive.textContent = state.speechText;
    window.OrbMotion.play(els.orbWrap, 'hop');
  }

  function openLG01(slotId) {
    state.selectedMealSlot = slotId || currentSlot();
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

  function startToastTimer() {
    clearToastTimer();
    toastTimer = setTimeout(function () {
      toastTimer = null;
      state.undoToast = null;
      render();
    }, TOAST_DURATION_MS);
  }

  function deleteSlotRecords(slotId) {
    var deleted = getRecordsBySlot(slotId);
    if (deleted.length === 0) {
      closeModalDiscard();
      return;
    }
    cancelEatAnim();
    clearToastTimer();
    state.dayRecords = state.dayRecords.filter(function (r) { return r.slot !== slotId; });
    saveDay();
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
    state.speechText = homeSpeech();
    state.undoToast = {
      day: state.selectedDay,
      type: 'delete',
      message: slotDeleteMsg(slotId),
      deletedRecords: deleted
    };
    render();
    startToastTimer();
  }

  /* 원래 끼니의 기록을 고친 내용으로 바꾼다. 5초 동안 실행 취소로 되돌릴 수 있다 */
  function replaceSlotRecords(origSlot, targetSlot, items) {
    cancelEatAnim();
    var previousRecords = state.dayRecords;
    var cloned = items.map(function (it) {
      return { foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
    });
    state.dayRecords = previousRecords
      .filter(function (r) { return r.slot !== origSlot; })
      .concat([{ id: 'rec-' + newId(), slot: targetSlot, items: cloned, createdAt: new Date().toISOString() }]);
    saveDay();
    applyTotalsToDisplayed();
    state.speechText = '같이 먹으니까 좋아요!';
    state.undoToast = {
      day: state.selectedDay,
      type: 'edit',
      message: slotEditMsg(origSlot),
      previousRecords: previousRecords
    };
    state.characterState = 'idle';
    closeModalDiscard();
    startToastTimer();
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
    replaceSlotRecords(origSlot, targetSlot, state.editItems);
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
    state.searchQuery = '';
    state.foodForm = null;
    if (state.characterState !== 'eating') {
      state.characterState = 'idle';
    }
    render();
  }

  /* 한 단계 앞으로 돌아간다. 담은 음식과 고치던 내용은 그대로 둔다 */
  function goBack() {
    if (state.activeModal === 'LG-02-form') {
      state.activeModal = state.foodForm.from;
      state.foodForm = null;
      state.extremeConfirmOpen = false;
    } else if (state.activeModal === 'LG-05') {
      state.editingFoodId = null;
      state.editingDraftId = null;
      state.isKeyboardOpen = false;
      state.extremeConfirmOpen = false;
      state.activeModal = state.returnModal === 'LG-04' ? 'LG-04' : (state.returnModal === 'LG-02' ? 'LG-02' : 'LG-01');
    } else if (state.activeModal === 'LG-02') {
      state.searchQuery = '';
      state.activeModal = 'LG-01';
    } else if (state.activeModal === 'LG-01' && state.editingReplaceSlot) {
      state.editItems = state.draftItems;
      state.editSlotTarget = state.selectedMealSlot;
      state.draftItems = [];
      state.editingReplaceSlot = null;
      state.returnModal = 'LG-04';
      state.activeModal = 'LG-04';
    }
    state.characterState = state.activeModal === 'LG-01' && state.draftItems.length > 0 ? 'peekFood' : 'peek';
    render();
  }

  /* 닫기(×), 쓸어 내리기, ESC: 안쪽 화면이면 한 단계 앞으로, 처음 화면이면 홈으로 */
  function closeCurrentModal() {
    var isInner = state.activeModal === 'LG-05' || state.activeModal === 'LG-02' || state.activeModal === 'LG-02-form' ||
      (state.activeModal === 'LG-01' && state.editingReplaceSlot);
    if (isInner) goBack();
    else closeModalDiscard();
  }

  /* 적은 이름 그대로: 담은 음식이 없으면 바로 기록하고, 있으면 함께 담는다 */
  function useTypedName() {
    var name = state.searchQuery.trim().replace(/\s+/g, ' ');
    if (!name) return;
    var item = getDefaultDraftItem(getNamedFood(name));
    if (state.draftItems.length === 0 && !state.editingReplaceSlot) {
      commitMealRecord([item]);
      return;
    }
    if (!state.draftItems.some(function (it) { return it.foodId === item.foodId; })) state.draftItems.push(item);
    trayToEnd = true;
    goBack();
  }

  /* 무게·영양성분 적기를 연다. item이 있으면 이미 담은 음식의 값을 채워 두고 그 음식을 바꾼다 */
  function openFoodForm(food, item, name) {
    var isEditList = state.activeModal === 'LG-04' || (state.activeModal === 'LG-05' && state.returnModal === 'LG-04');
    var values = { name: food ? food.name : name, amount: '', kcal: '', carb: '', protein: '', fat: '' };
    if (food) {
      var isDetail = state.activeModal === 'LG-05';
      var unit = isDetail ? state.portionUnit : item.unit;
      var calc = calcNutrition(food, unit, isDetail ? state.portionAmount : item.amount, isDetail ? state.roughSize : item.roughSize);
      if (unit !== 'none') values.amount = String(calc.grams);
      if (calc.kcal !== null) values.kcal = String(calc.kcal);
      ['carb', 'protein', 'fat'].forEach(function (key) {
        if (calc.nutrition[key] !== null) values[key] = String(calc.nutrition[key]);
      });
    }
    state.foodForm = {
      from: state.activeModal,
      isEditList: isEditList,
      draftId: item ? item.draftId : null,
      sourceId: food && food.kind !== 'named' ? (food.sourceId || (food.isUser ? null : food.id)) : null,
      originalName: values.name,
      values: values
    };
    state.extremeConfirmOpen = false;
    state.isKeyboardOpen = false;
    state.activeModal = 'LG-02-form';
    state.characterState = 'peek';
    render();
  }

  /* 비워 둔 칸은 0이 아니라 null(정보 없음)이다 */
  function formNumber(key) {
    var val = parseFloat(state.foodForm.values[key]);
    return isNaN(val) ? null : val;
  }

  function saveFoodForm(forceExtreme) {
    var form = state.foodForm;
    var name = form.values.name.trim().replace(/\s+/g, ' ') || form.originalName;
    if (!forceExtreme && formNumber('kcal') > EXTREME_KCAL) {
      state.extremeConfirmOpen = true;
      render();
      return;
    }
    var entry = {
      name: name,
      sourceId: form.sourceId,
      amount: formNumber('amount'),
      kcal: formNumber('kcal'),
      carb: formNumber('carb'),
      protein: formNumber('protein'),
      fat: formNumber('fat')
    };
    var hasAny = entry.amount > 0 || ['kcal', 'carb', 'protein', 'fat'].some(function (key) { return entry[key] !== null; });
    var item = getDefaultDraftItem(hasAny ? createUserFood(entry) : getNamedFood(name));
    var list = form.isEditList ? state.editItems : state.draftItems;
    var idx = -1;
    list.forEach(function (it, i) {
      var f = FOOD_MAP[it.foodId];
      /* 같은 이름으로 직접 적은 음식이 이미 있으면 두 번 담지 않고 새 값으로 바꾼다 */
      if (form.draftId ? it.draftId === form.draftId : (f.isUser || f.kind === 'named') && normalizeName(f.name) === normalizeName(name)) idx = i;
    });
    if (idx >= 0) {
      item.draftId = list[idx].draftId;
      list[idx] = item;
    } else {
      list.push(item);
      trayToEnd = true;
    }
    detailOpener = null;
    detailResult = { attr: FOOD_MAP[item.foodId].kind === 'named' ? 'data-edit-info' : (form.isEditList ? 'data-edit-item' : 'data-edit-draft'), value: item.draftId };
    state.foodForm = null;
    state.searchQuery = '';
    state.editingFoodId = null;
    state.editingDraftId = null;
    state.extremeConfirmOpen = false;
    state.returnModal = form.isEditList ? 'LG-04' : 'LG-01';
    state.activeModal = state.returnModal;
    state.characterState = form.isEditList ? 'peek' : 'peekFood';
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

  function applyLiveNumbers(kcalFloat, kcalInt, carbFloat, carbInt, proteinFloat, proteinInt, fatFloat, fatInt, showApprox, unknown, unknownCount) {
    function fillPct(val, max) { return val <= 0 || !goal ? 0 : Math.min(100, val / max * 100); }
    var macroGoal = goal ? goal.macros : {};
    var kcalPct = fillPct(kcalFloat, goal && goal.axisMax);
    var cPct = fillPct(carbFloat, macroGoal.carb);
    var pPct = fillPct(proteinFloat, macroGoal.protein);
    var fPct = fillPct(fatFloat, macroGoal.fat);
    var approxOn = showApprox && kcalInt > 0;

    state.displayedKcal = kcalInt;
    state.displayedHasApprox = approxOn;
    state.displayedMacros = { carb: carbInt, protein: proteinInt, fat: fatInt };
    state.displayedUnknown = unknown;
    state.displayedUnknownCount = unknownCount;
    renderUnknownNote();

    els.sumApprox.classList.toggle('hidden', !approxOn);
    els.detApprox.classList.toggle('hidden', !approxOn);
    els.sumKcal.textContent = fmt(kcalInt);
    els.detKcal.textContent = fmt(kcalInt);
    els.sumGauge.setAttribute('aria-valuenow', String(kcalInt));
    els.detGauge.setAttribute('aria-valuenow', String(kcalInt));
    els.sumGaugeFill.style.setProperty('--fill', kcalPct.toFixed(2) + '%');
    els.detGaugeFill.style.setProperty('--fill', kcalPct.toFixed(2) + '%');
    els.sumMacroLine.textContent = macroLineText(carbInt, proteinInt, fatInt, unknown, unknownCount);
    setMacroNum(els.detCarb, carbInt, unknown.carb);
    setMacroNum(els.detProtein, proteinInt, unknown.protein);
    setMacroNum(els.detFat, fatInt, unknown.fat);
    els.detCarbFill.style.setProperty('--fill', cPct.toFixed(2) + '%');
    els.detProteinFill.style.setProperty('--fill', pPct.toFixed(2) + '%');
    els.detFatFill.style.setProperty('--fill', fPct.toFixed(2) + '%');
    applyGaugeColors(kcalInt, state.displayedMacros);
  }

  function commitMealRecord(items, customSpeech) {
    if (state.isSaving) return;
    if (state.editingReplaceSlot) {
      replaceSlotRecords(state.editingReplaceSlot, state.selectedMealSlot, items);
      return;
    }
    syncClock();
    state.isSaving = true;

    cancelEatAnim();

    var fromKcal = state.displayedKcal;
    var fromMacros = {
      carb: state.displayedMacros.carb,
      protein: state.displayedMacros.protein,
      fat: state.displayedMacros.fat
    };

    var recordId = 'rec-' + newId();
    var cloned = items.map(function (it) {
      return { foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
    });
    var slot = state.selectedMealSlot;

    clearToastTimer();
    state.dayRecords = state.dayRecords.concat([{ id: recordId, slot: slot, items: cloned, createdAt: new Date().toISOString() }]);
    saveDay();
    state.draftItems = [];
    state.editingFoodId = null;
    state.editingDraftId = null;
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    state.showSlotPicker = false;
    state.searchQuery = '';
    state.activeModal = 'none';

    var firstFoodName = cloned.length > 0 && FOOD_MAP[cloned[0].foodId] ? FOOD_MAP[cloned[0].foodId].name : null;
    state.speechText = customSpeech || (firstFoodName ? (firstFoodName + TASTY_SUFFIX) : '같이 먹으니까 좋아요!');
    state.undoToast = {
      day: state.selectedDay,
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
          target.unknown,
          target.unknownCount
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
        state.speechText = '같이 먹으니까 좋아요!';
        render();
      }, EAT_DURATION_MS);
    }

    announceEating(firstFoodName);
    startToastTimer();
  }

  /* 화면 읽기 기능에 함께 먹는 반응을 글로 알린다 */
  function announceEating(foodName) {
    els.stageLive.textContent = foodName
      ? '파란 친구가 ' + foodName + objectJosa(foodName) + ' 함께 먹고 있어요'
      : '파란 친구가 함께 먹고 있어요';
  }

  function undoLastMeal() {
    if (!state.undoToast) return;
    els.stageLive.textContent = '';
    var action = state.undoToast;
    /* 기록한 뒤에 다른 날짜로 넘어갔으면, 기록한 날짜로 돌아가서 되돌린다 */
    if (action.day !== state.selectedDay) selectDay(action.day);
    cancelEatAnim();
    clearToastTimer();

    if (action.type === 'edit') {
      state.dayRecords = action.previousRecords;
    } else if (action.type === 'delete' && action.deletedRecords) {
      state.dayRecords = state.dayRecords.concat(action.deletedRecords);
    } else if (action.targetRecordId) {
      state.dayRecords = state.dayRecords.filter(function (r) { return r.id !== action.targetRecordId; });
    }

    saveDay();
    state.undoToast = null;
    applyTotalsToDisplayed();
    state.characterState = 'idle';
    state.speechText = homeSpeech();
    render();
  }

  function switchUnit(newUnit) {
    var food = FOOD_MAP[state.editingFoodId];
    if (!food || newUnit === state.portionUnit) return;
    /* 적던 숫자가 있으면 먼저 반영하고, 먹은 양은 그대로 둔 채 단위만 바꾼다 */
    if (state.isKeyboardOpen) applyTypedAmount();
    var currentGrams = getItemGrams(food, state.portionUnit, state.portionAmount, state.roughSize);
    state.portionUnit = newUnit;
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;

    if (newUnit === 'weight') {
      state.portionAmount = Math.max(1, Math.round(currentGrams));
    } else if (newUnit === 'serving') {
      state.portionAmount = currentGrams / (food.servingAmount || food.baseAmount);
    } else if (newUnit === 'package') {
      state.portionAmount = currentGrams / (food.packageAmount || food.baseAmount);
    } else if (newUnit === 'rough') {
      var ratio = currentGrams / (food.servingAmount || food.baseAmount);
      state.roughSize = ratio < 0.85 ? 'small' : (ratio > 1.15 ? 'large' : 'normal');
    }
    render();
  }

  function stepAmount(dir) {
    var step = state.portionUnit === 'weight' ? 10 : 0.5;
    var min = step;
    /* 숫자 키보드가 열려 있으면 화면에 적힌 숫자에서 이어서 더하고 뺀다 */
    var typed = state.isKeyboardOpen ? parseFloat(state.keypadBuffer) : NaN;
    var base = isNaN(typed) ? state.portionAmount : typed;
    var next = Math.round((base + dir * step) * 100) / 100;
    /* 직접 적은 5g처럼 이미 최소보다 적으면 −를 눌러도 늘어나지 않게 한다 */
    state.portionAmount = dir < 0 ? Math.max(Math.min(min, base), next) : next;
    if (state.isKeyboardOpen) {
      state.keypadBuffer = amountLabel(state.portionAmount);
      state.keypadFresh = true;
    }
    state.extremeConfirmOpen = false;
    render();
  }

  /* 적은 숫자를 양에 반영한다. 비었거나 0이면 이전 양을 그대로 둔다 */
  function applyTypedAmount() {
    if (state.keypadFresh) return;
    var val = parseFloat(state.keypadBuffer);
    if (isNaN(val) || !isFinite(val)) return;
    val = state.portionUnit === 'weight' ? Math.round(val) : Math.round(val * 100) / 100;
    if (val > 0) state.portionAmount = val;
  }

  function commitKeypad() {
    applyTypedAmount();
    state.isKeyboardOpen = false;
    state.extremeConfirmOpen = false;
    render();
  }

  /* 화면 속 숫자 키보드와 실제 키보드가 함께 쓴다. 막 열었을 때는 처음 누른 숫자가 기존 숫자를 대신한다 */
  function typeKey(key) {
    if (key === 'del') {
      state.keypadBuffer = state.keypadBuffer.slice(0, -1);
    } else if (key === '.') {
      if (state.portionUnit === 'weight') return;
      if (state.keypadFresh) state.keypadBuffer = '';
      if (state.keypadBuffer.indexOf('.') === -1) state.keypadBuffer = (state.keypadBuffer || '0') + '.';
    } else {
      if (state.keypadFresh || state.keypadBuffer === '0') state.keypadBuffer = '';
      if (state.keypadBuffer.length < 5) state.keypadBuffer += key;
    }
    state.keypadFresh = false;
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
      trayToEnd = true;
    }

    detailResult = { attr: 'data-edit-draft', value: updated.draftId };
    var fromSearch = state.returnModal === 'LG-02';
    state.editingFoodId = null;
    state.editingDraftId = null;
    state.extremeConfirmOpen = false;
    if (fromSearch) {
      state.searchQuery = '';
      trayToEnd = true;
      state.returnModal = 'LG-01';
      state.activeModal = 'LG-01';
    } else {
      state.activeModal = state.returnModal === 'LG-04' ? 'LG-04' : 'LG-01';
    }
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
  els.homeDate.addEventListener('click', openCalendar);
  els.btnToday.addEventListener('click', function () {
    selectDay(dayKey());
    els.homeDate.focus({ preventScroll: true }); // 누른 버튼이 사라지므로 날짜로 옮긴다
  });
  els.orbWrap.addEventListener('click', tapOrb);
  document.getElementById('btn-undo').addEventListener('click', undoLastMeal);
  document.getElementById('btn-profile').addEventListener('click', function () {
    showNotice('프로필 화면은 아직 준비 중이에요');
  });
  document.getElementById('btn-reset').addEventListener('click', function () {
    if (!window.confirm('이 브라우저에 저장한 기록과 목표를 모두 지울까요? 되돌릴 수 없어요.')) return;
    try { window.localStorage.removeItem(STORE_KEY); } catch (err) { /* 저장 공간을 쓸 수 없음 */ }
    hideNotice();
    loadFromStore(createInitialState);
    window.GoalScreens.reset();
  });

  els.modalOverlay.addEventListener('click', function () {
    /* 음식 찾기에서는 위쪽 틈을 눌러도 담은 음식을 잃지 않게 앞 화면으로만 간다 */
    if (state.activeModal === 'LG-02' || state.activeModal === 'LG-02-form') goBack();
    else closeModalDiscard();
  });

  els.modalSheet.addEventListener('input', function (e) {
    var field = e.target.getAttribute('data-form-field');
    if (field) {
      if (field !== 'name') {
        /* 숫자와 소수점 하나만 받는다 (소수 첫째 자리까지) */
        var parts = e.target.value.replace(/[^0-9.]/g, '').split('.');
        var clean = parts[0].slice(0, 5) + (parts.length > 1 ? '.' + parts.slice(1).join('').slice(0, 1) : '');
        if (clean !== e.target.value) e.target.value = clean;
      }
      state.foodForm.values[field] = e.target.value;
      if (state.extremeConfirmOpen) {
        state.extremeConfirmOpen = false;
        renderFoodForm();
      }
      return;
    }
    if (e.target.id !== 'search-input') return;
    state.searchQuery = e.target.value;
    renderSearchResults();
  });

  /* 손잡이 쪽을 쓸어 올리거나 내리기. 버튼으로도 똑같이 할 수 있다 */
  var DRAG_START_PX = 8;
  var DRAG_DONE_PX = 48;

  /* axis: 'y'는 시트 쓸기, 'x'는 날짜 밀기. 'x'는 가로 이동이 뚜렷할 때만 시작한다 */
  function addDrag(el, axis, canStart, onMove, onEnd) {
    var drag = null;
    function distance(e) { return axis === 'x' ? e.clientX - drag.x : e.clientY - drag.y; }
    el.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button !== 0 || !canStart(e.target)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
    });
    /* 빠르게 끌면 마우스가 시트 밖으로 먼저 나가므로 화면 전체에서 듣는다 */
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.active) {
        var dx = Math.abs(e.clientX - drag.x);
        var dy = Math.abs(e.clientY - drag.y);
        if (axis === 'x' && dy >= DRAG_START_PX && dy * 1.5 > dx) {
          drag = null;
          return;
        }
        if ((axis === 'x' ? dx : dy) < DRAG_START_PX) return;
        drag.active = true;
        el.setPointerCapture(drag.id);
      }
      onMove(distance(e));
    });
    function finish(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var wasActive = drag.active;
      var moved = e.type === 'pointercancel' ? 0 : distance(e);
      drag = null;
      if (!wasActive) return;
      /* 쓸고 난 뒤 따라오는 누르기가 버튼을 또 누르지 않게 막는다 */
      function swallow(ev) { ev.stopPropagation(); ev.preventDefault(); }
      window.addEventListener('click', swallow, true);
      setTimeout(function () { window.removeEventListener('click', swallow, true); }, 0);
      onEnd(moved);
    }
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  addDrag(els.expandSheet, 'y', function (target) {
    return state.homeSheetMode === 'summary' || !!target.closest('.sheet-handle-btn, .sheet-top-row');
  }, function () {}, function (dy) {
    if (dy <= -DRAG_DONE_PX && state.homeSheetMode === 'summary') toggleHomeSheet();
    else if (dy >= DRAG_DONE_PX && state.homeSheetMode === 'expanded') toggleHomeSheet();
  });

  /* 날짜 줄과 하늘을 옆으로 밀기: 오른쪽은 전날, 왼쪽은 다음날. 오늘에서는 왼쪽으로 살짝만 끌리고 돌아온다 */
  [els.homeHeader, els.stage].forEach(function (el) {
    addDrag(el, 'x', function () { return state.activeModal === 'none'; }, function (dx) {
      if (state.reducedMotion) return;
      var isBlocked = dx < 0 && isToday();
      els.stage.style.transform = 'translateX(' + (dx * (isBlocked ? 0.08 : 0.3)).toFixed(1) + 'px)';
    }, function (dx) {
      var from = els.stage.style.transform;
      els.stage.style.transform = '';
      if (from) els.stage.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      if (dx >= DRAG_DONE_PX) selectDay(shiftDay(state.selectedDay, -1));
      else if (dx <= -DRAG_DONE_PX) selectDay(shiftDay(state.selectedDay, 1));
    });
  });

  addDrag(els.modalSheet, 'y', function (target) {
    return !!target.closest('.sheet-handle-btn, .sheet-title-row');
  }, function (dy) {
    els.modalSheet.style.transform = dy > 0 ? 'translateY(' + dy + 'px)' : '';
  }, function (dy) {
    els.modalSheet.style.transform = '';
    if (dy >= DRAG_DONE_PX) closeCurrentModal();
  });

  /* 빠르게 두 번 누르기: 첫 번째 누르기로 화면이 바뀌면, 같은 자리의 두 번째 누르기가
     새로 나타난 버튼을 누르지 않게 잠깐 막는다. 다른 자리(실행 취소 등)는 바로 누를 수 있다 */
  var REPEAT_TAP_MS = 500;
  var REPEAT_TAP_PX = 24;
  var repeatTap = null;
  var modalBeforeTap = 'none';

  document.getElementById('app').addEventListener('click', function (e) {
    if (repeatTap && e.timeStamp - repeatTap.time < REPEAT_TAP_MS &&
        Math.abs(e.clientX - repeatTap.x) <= REPEAT_TAP_PX && Math.abs(e.clientY - repeatTap.y) <= REPEAT_TAP_PX) {
      repeatTap.time = e.timeStamp;
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    repeatTap = null;
    modalBeforeTap = state.activeModal;
  }, true);

  document.addEventListener('click', function (e) {
    /* 뒤로(‹)는 여러 단계를 이어서 누를 수 있게 막지 않는다 */
    if (state.activeModal === modalBeforeTap || (e.target.closest && e.target.closest('[data-action="go-back"]'))) return;
    modalBeforeTap = state.activeModal;
    repeatTap = { time: e.timeStamp, x: e.clientX, y: e.clientY };
  });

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
      window.OrbMotion.look(els.orbWrap, TAB_INDEX[state.activeLogTab] - 1, 1, 900);
      return;
    }

    var monthEl = e.target.closest('[data-month]');
    if (monthEl) {
      moveMonth(Number(monthEl.getAttribute('data-month')));
      return;
    }

    var dayEl = e.target.closest('[data-day]');
    if (dayEl) {
      closeModalDiscard();
      selectDay(dayEl.getAttribute('data-day'));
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
      detailOpener = { attr: 'data-edit-item', value: eiid };
      var editObj = null;
      for (var m = 0; m < state.editItems.length; m++) {
        if (state.editItems[m].draftId === eiid) { editObj = state.editItems[m]; break; }
      }
      if (editObj) openLG05ForFood(editObj.foodId, editObj, 'LG-04');
      return;
    }

    var editInfoEl = e.target.closest('[data-edit-info]');
    if (editInfoEl) {
      var infoId = editInfoEl.getAttribute('data-edit-info');
      var infoItem = (state.activeModal === 'LG-04' ? state.editItems : state.draftItems).filter(function (it) { return it.draftId === infoId; })[0];
      detailOpener = { attr: 'data-edit-info', value: infoId };
      if (infoItem) openFoodForm(FOOD_MAP[infoItem.foodId], infoItem);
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
        closeCurrentModal();
      } else if (act === 'go-back') {
        goBack();
      } else if (act === 'open-search') {
        state.searchQuery = '';
        state.activeModal = 'LG-02';
        render();
      } else if (act === 'clear-search') {
        state.searchQuery = '';
        var input = document.getElementById('search-input');
        input.value = '';
        renderSearchResults();
        input.focus();
      } else if (act === 'open-food-form') {
        if (state.activeModal === 'LG-05') {
          var openItems = state.returnModal === 'LG-04' ? state.editItems : state.draftItems;
          openFoodForm(FOOD_MAP[state.editingFoodId], openItems.filter(function (it) { return it.draftId === state.editingDraftId; })[0]);
        } else {
          openFoodForm(null, null, state.searchQuery.trim().replace(/\s+/g, ' '));
        }
      } else if (act === 'save-food-form') {
        saveFoodForm(false);
      } else if (act === 'confirm-food-form') {
        saveFoodForm(true);
      } else if (act === 'use-typed-name') {
        useTypedName();
      } else if (act === 'edit-add-food') {
        state.draftItems = state.editItems.map(function (it) {
          return { draftId: it.draftId, foodId: it.foodId, unit: it.unit, amount: it.amount, roughSize: it.roughSize };
        });
        state.selectedMealSlot = state.editSlotTarget || state.editSlotOriginal || currentSlot();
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
        var last = findLastMeal(state.selectedMealSlot);
        if (last) commitMealRecord(last.items);
      } else if (act === 'save-empty-meal') {
        commitMealRecord([], '같이 먹으니까 좋아요!');
      } else if (act === 'save-meal') {
        if (state.draftItems.length > 0) {
          commitMealRecord(state.draftItems);
        }
      } else if (act === 'open-keypad') {
        if (!state.isKeyboardOpen) {
          state.keypadBuffer = amountLabel(state.portionAmount);
          state.keypadFresh = true;
          state.isKeyboardOpen = true;
        }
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

    var openDetailEl = e.target.closest('[data-open-detail]');
    if (openDetailEl) {
      var dfid = openDetailEl.getAttribute('data-open-detail');
      var origin = openDetailEl.getAttribute('data-detail-origin') || 'LG-01';
      var found = null;
      for (var j = 0; j < state.draftItems.length; j++) {
        if (isSameFood(state.draftItems[j].foodId, dfid)) { found = state.draftItems[j]; break; }
      }
      detailOpener = { attr: 'data-open-detail', value: dfid };
      openLG05ForFood(found ? found.foodId : dfid, found, origin);
      return;
    }

    var editDraftEl = e.target.closest('[data-edit-draft]');
    if (editDraftEl) {
      var did = editDraftEl.getAttribute('data-edit-draft');
      detailOpener = { attr: 'data-edit-draft', value: did };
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
      typeKey(keyEl.getAttribute('data-key'));
    }
  });

  /* 물리 키보드 지원 (LG-05 직접 입력 중 & ESC 닫기) */
  document.addEventListener('keydown', function (e) {
    if (state.activeModal === 'none' || e.isComposing) return;
    if (e.key === 'Escape') {
      closeCurrentModal();
      return;
    }
    if (e.key === 'Tab') {
      /* 창이 열려 있으면 그 안에서만 돈다 */
      var items = Array.prototype.filter.call(els.modalSheet.querySelectorAll('button, input'), function (el) {
        return el.getClientRects().length > 0;
      });
      var first = items[0];
      var last = items[items.length - 1];
      var current = document.activeElement;
      if (!els.modalSheet.contains(current) || (e.shiftKey ? (current === first || current === els.modalSheet) : current === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    if (e.key === 'Enter' && state.activeModal === 'LG-02-form' && e.target.hasAttribute('data-form-field')) {
      /* 다음 칸으로, 마지막 칸에서는 담기 */
      e.preventDefault();
      var fields = Array.prototype.slice.call(els.modalSheet.querySelectorAll('[data-form-field]'));
      var next = fields[fields.indexOf(e.target) + 1];
      if (next) next.focus();
      else saveFoodForm(false);
      return;
    }
    if (state.activeModal === 'LG-05' && state.isKeyboardOpen) {
      if (/^[0-9.]$/.test(e.key)) typeKey(e.key);
      else if (e.key === 'Backspace') typeKey('del');
      else if (e.key === 'Enter' && !(document.activeElement && document.activeElement.closest('.ios-keyboard, .capsule-stepper__btn'))) {
        e.preventDefault();
        commitKeypad();
      }
    }
  });

  /* 저장된 기록으로 보고 있는 날짜의 화면을 다시 맞춘다 */
  function loadFromStore(resetState) {
    cancelEatAnim();
    clearToastTimer();
    store = readStore();
    if (resetState) state = resetState();
    refreshGoal();
    state.dayRecords = store.days[state.selectedDay] || [];
    state.undoToast = null;
    applyTotalsToDisplayed();
    state.characterState = state.activeModal === 'none' ? 'idle' : 'peek';
    state.speechText = homeSpeech();
    /* 고치던 기록이 바뀌었을 수 있어 고치기는 닫는다. 새로 담던 음식은 그대로 둔다 */
    if (state.editSlotOriginal || state.editingReplaceSlot) closeModalDiscard();
    else render();
  }

  /* 켜 둔 채로 날짜(새벽 4시)나 끼니 시간이 바뀌면 화면도 맞춘다 */
  var shownSlot = currentSlot();
  var shownToday = dayKey();
  function syncClock() {
    var now = new Date();
    els.statusTime.textContent = now.getHours() + ':' + ('0' + now.getMinutes()).slice(-2);
    var isNewDay = shownToday !== dayKey();
    if (!isNewDay && shownSlot === currentSlot()) return;
    shownSlot = currentSlot();
    if (isNewDay) {
      /* 오늘을 보고 있었으면 새 오늘로 넘어가고, 지난 날짜를 보고 있었으면 그대로 둔다 */
      if (state.selectedDay === shownToday) state.selectedDay = dayKey();
      shownToday = dayKey();
      loadFromStore();
    } else if (state.activeModal === 'none') {
      renderHome();
    }
  }

  setInterval(syncClock, 15000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncClock();
  });
  /* 다른 탭에서 기록했으면 이 탭에도 보여 준다 */
  window.addEventListener('storage', function (e) {
    if (e.key === STORE_KEY || e.key === null) loadFromStore();
  });

  /* 컴패니언 오브 장착 & 초기 렌더 */
  var stageCharMount = document.getElementById('stage-char-mount');
  if (stageCharMount && window.createCharacterSvg) {
    stageCharMount.innerHTML = window.createCharacterSvg('stage');
  }
  /* 목표와 온보딩 화면(goal-screens.js)을 연결한다. 목표가 바뀔 때마다 onGoal을 부른다 */
  window.GoalScreens.start({
    hasRecords: function () { return Object.keys(store.days).length > 0; },
    today: function () { return dayKey(); },
    notice: showNotice,
    hideNotice: hideNotice,
    onGoal: function (nextStore) {
      goalStore = nextStore;
      refreshGoal();
      render();
    },
    onFirstHome: function () {
      if (state.dayRecords.length === 0) state.speechText = '오늘 첫 기록은 뭘로 할까요?';
      render();
    }
  });
  syncClock();
  loadFromStore();
  /* 첫 화면이 그려진 뒤에 음식 목록을 읽는다 */
  requestAnimationFrame(function () { setTimeout(loadFoodFiles, 0); });
})();
