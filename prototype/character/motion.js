/* 컴패니언의 짧은 반응: 시선 옮기기와 한 번짜리 움직임. 홈과 온보딩이 함께 쓴다
   - 모양(character.js)은 그대로 두고, 눈의 위치(--gaze-x, --gaze-y)와 클래스만 바꾼다
   - 사용자가 누른 곳과 고른 것에만 반응한다. 먹은 양·칼로리·목표 달성은 받지 않는다
   - 동작 줄이기에서는 아무것도 움직이지 않는다 */
(function () {
  'use strict';

  var GAZE_MAX_X = 11;
  var GAZE_MAX_Y = 8;
  var GAZE_HOLD_MS = 1800;
  var GAZE_BACK_MS = 420;          // orb.css의 --gaze-move보다 조금 길게
  var MOVES = ['is-hop', 'is-nod', 'is-wink'];

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timers = new WeakMap();

  function clamp(n) { return Math.max(-1, Math.min(1, n)); }

  /* 눈을 (x, y)만큼 옮긴다. -1~1이고, 1이면 가장 멀리 본다 */
  function look(orb, x, y, holdMs) {
    var sphere = orb.querySelector('.orb-sphere');
    var gaze = orb.querySelector('.char-gaze');
    if (mqReduce.matches || !gaze) return;
    clearTimeout(timers.get(orb));
    if (!sphere.classList.contains('is-tracking')) {
      /* 혼자 두리번거리던 자리에서 이어서 움직이게 한다 */
      var now = new DOMMatrix(getComputedStyle(gaze).transform);
      sphere.style.setProperty('--gaze-x', now.e + 'px');
      sphere.style.setProperty('--gaze-y', now.f + 'px');
      sphere.classList.add('is-tracking');
      void gaze.getBoundingClientRect();
    }
    sphere.style.setProperty('--gaze-x', (clamp(x) * GAZE_MAX_X).toFixed(1) + 'px');
    sphere.style.setProperty('--gaze-y', (clamp(y) * GAZE_MAX_Y).toFixed(1) + 'px');
    timers.set(orb, setTimeout(function () {
      sphere.style.removeProperty('--gaze-x');
      sphere.style.removeProperty('--gaze-y');
      timers.set(orb, setTimeout(function () { sphere.classList.remove('is-tracking'); }, GAZE_BACK_MS));
    }, holdMs || GAZE_HOLD_MS));
  }

  /* 화면의 한 점을 바라본다 */
  function lookAt(orb, clientX, clientY) {
    var box = orb.getBoundingClientRect();
    if (!box.width) return;
    var phone = document.getElementById('app').getBoundingClientRect();
    look(orb,
      (clientX - box.left - box.width / 2) / (phone.width * 0.5),
      (clientY - box.top - box.height / 2) / (phone.height * 0.4));
  }

  /* 'hop' 통통 · 'nod' 끄덕 · 'wink' 눈 깜빡 + 살짝 미소 */
  function play(orb, name) {
    var sphere = orb.querySelector('.orb-sphere');
    if (mqReduce.matches) return;
    sphere.classList.remove.apply(sphere.classList, MOVES);
    void sphere.offsetWidth;       // 이어서 눌러도 처음부터 다시 움직인다
    sphere.classList.add('is-' + name);
  }

  window.OrbMotion = { look: look, lookAt: lookAt, play: play };
})();
