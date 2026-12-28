/* 임시 캐릭터 — 무광 네온 유령 고양이 (소프트 로폴리 SVG)
   최종 캐릭터가 확정되면 이 폴더(character/)만 교체한다.
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다.
   모양은 아래 꼭짓점 숫자, 색은 orb.css의 --char-* 변수만 바꾸면 된다. */
(function () {
  'use strict';

  /* 실루엣 꼭짓점: [가로, 세로, 모서리 둥글기]. 둥글기가 작을수록 뾰족하다.
     머리와 몸이 나뉘지 않은 한 덩어리: 귀 → 든 오른팔 → 옆구리 → 왼쪽으로 휜 꼬리 → 왼팔 */
  var SHAPE = [
    [43, 5, 1.5], [71, 32, 4], [87, 31, 4], [119, 8, 1.5], [127, 40, 6],
    [128, 66, 6], [149, 55, 4], [156, 63, 4], [134, 98, 8], [134, 120, 9],
    [121, 146, 10], [94, 166, 8], [62, 171, 9], [9, 152, 1.5], [36, 137, 9],
    [40, 118, 9], [36, 105, 8], [5, 82, 4], [9, 72, 4], [34, 71, 7],
    [32, 58, 7], [35, 38, 6]
  ];

  /* 로폴리 면: [종류, 꼭짓점들]. 실루엣 밖은 잘려 나간다.
     1~3은 무광 면(어두움 → 밝음), LIT_PLANES는 아래에서 빛을 받는 면 */
  var PLANES = [
    [3, '43,3 71,32 34,44'], [2, '43,3 71,32 56,40'],
    [3, '119,6 87,31 128,44'], [2, '119,6 87,31 104,40'],
    [1, '56,40 104,40 118,70 82,104 44,70'],
    [3, '30,44 56,40 44,70 30,76'], [2, '130,44 104,40 118,70 130,74'],
    [2, '44,70 82,104 46,122 34,100'], [1, '118,70 134,98 112,128 82,104'],
    [2, '82,104 112,128 78,150 46,122'], [3, '46,122 78,150 60,160 6,152 36,136']
  ];
  var LIT_PLANES = [
    '136,96 137,121 123,149 95,170 62,176 6,153 60,161 90,155 113,137 126,118',
    '158,62 133,101 130,92', '3,82 36,109 38,99'
  ];

  /* 꼭짓점마다 살짝만 둥글린 다각형 경로를 만든다 (각은 남고 날카로움만 빠진다) */
  function softPolygon(points) {
    var n = points.length;
    var toward = function (from, to, distance) {
      var dx = to[0] - from[0];
      var dy = to[1] - from[1];
      var t = Math.min(distance / Math.sqrt(dx * dx + dy * dy), 0.5);
      return (from[0] + dx * t).toFixed(1) + ' ' + (from[1] + dy * t).toFixed(1);
    };
    return points.map(function (pt, i) {
      var prev = points[(i + n - 1) % n];
      var next = points[(i + 1) % n];
      return (i === 0 ? 'M' : 'L') + toward(pt, prev, pt[2]) +
        'Q' + pt[0] + ' ' + pt[1] + ' ' + toward(pt, next, pt[2]);
    }).join('') + 'Z';
  }

  var SHAPE_PATH = softPolygon(SHAPE);
  var PLANES_SVG = PLANES.map(function (plane) {
    return '<polygon class="char-facet-' + plane[0] + '" points="' + plane[1] + '"/>';
  }).join('');
  var LIT_SVG = LIT_PLANES.map(function (points) {
    return '<polygon class="char-lit" points="' + points + '"/>';
  }).join('');

  function createCharacterSvg(uid) {
    var p = String(uid || 'char').replace(/[^a-zA-Z0-9_-]/g, '');

    /* 귀 끝·팔 끝·꼬리 끝에 안쪽에서 배어 나오는 빛 */
    var ember = function (cx, cy, r) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + p + '-ember)"/>';
    };

    return (
      '<svg class="char-svg" viewBox="0 0 160 176" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<clipPath id="' + p + '-clip"><path d="' + SHAPE_PATH + '"/></clipPath>' +

          '<radialGradient id="' + p + '-ember">' +
            '<stop class="char-ember-core" offset="0%" stop-opacity="0.95"/>' +
            '<stop class="char-ember-mid" offset="45%" stop-opacity="0.55"/>' +
            '<stop class="char-ember-mid" offset="100%" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 면 사이 경계를 흐려 유리 조각이 아닌 무광 덩어리처럼 보이게 한다 */
          '<filter id="' + p + '-soften" filterUnits="userSpaceOnUse" x="-10" y="-10" width="180" height="196">' +
            '<feGaussianBlur stdDeviation="2.4"/>' +
          '</filter>' +
          '<filter id="' + p + '-soften-lit" filterUnits="userSpaceOnUse" x="-10" y="-10" width="180" height="196">' +
            '<feGaussianBlur stdDeviation="2"/>' +
          '</filter>' +

          /* 프레넬 발광: 실루엣 바깥을 흐려 안쪽으로 번지게 한 뒤 실루엣 모양으로 자른다.
             under는 바깥을 왼쪽 위로 밀어 넣어, 오른쪽 옆구리와 아랫면의 빛만 두껍게 만든다. */
          '<filter id="' + p + '-fresnel" filterUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="216" color-interpolation-filters="sRGB">' +
            '<feComponentTransfer in="SourceAlpha" result="outside"><feFuncA type="linear" slope="-1" intercept="1"/></feComponentTransfer>' +
            '<feGaussianBlur in="outside" stdDeviation="7" result="wideBlur"/>' +
            '<feComponentTransfer in="wideBlur" result="wideMask"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>' +
            '<feFlood class="char-rim-wide"/>' +
            '<feComposite operator="in" in2="wideMask" result="wideGlow"/>' +
            '<feOffset in="outside" dx="-6" dy="-10" result="shifted"/>' +
            '<feGaussianBlur in="shifted" stdDeviation="7" result="underBlur"/>' +
            '<feComponentTransfer in="underBlur" result="underMask"><feFuncA type="gamma" amplitude="1.15" exponent="1.25"/></feComponentTransfer>' +
            '<feFlood class="char-rim-under"/>' +
            '<feComposite operator="in" in2="underMask" result="underGlow"/>' +
            '<feGaussianBlur in="outside" stdDeviation="2.4" result="nearBlur"/>' +
            '<feComponentTransfer in="nearBlur" result="nearMask"><feFuncA type="gamma" amplitude="2.2" exponent="1.8"/></feComponentTransfer>' +
            '<feFlood class="char-rim-near"/>' +
            '<feComposite operator="in" in2="nearMask" result="nearGlow"/>' +
            '<feMerge result="lit">' +
              '<feMergeNode in="SourceGraphic"/><feMergeNode in="wideGlow"/><feMergeNode in="underGlow"/><feMergeNode in="nearGlow"/>' +
            '</feMerge>' +
            '<feComposite operator="in" in="lit" in2="SourceAlpha"/>' +
          '</filter>' +

          /* 네온 표정 번짐 */
          '<filter id="' + p + '-neon" filterUnits="userSpaceOnUse" x="20" y="30" width="122" height="72" color-interpolation-filters="sRGB">' +
            '<feGaussianBlur in="SourceAlpha" stdDeviation="4" result="wideBlur"/>' +
            '<feFlood class="char-neon-wide"/>' +
            '<feComposite operator="in" in2="wideBlur" result="wideGlow"/>' +
            '<feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="nearBlur"/>' +
            '<feFlood class="char-neon-near"/>' +
            '<feComposite operator="in" in2="nearBlur" result="nearGlow"/>' +
            '<feMerge>' +
              '<feMergeNode in="wideGlow"/><feMergeNode in="nearGlow"/><feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +
        '</defs>' +

        '<g transform="rotate(-4 80 88)">' +
          '<g filter="url(#' + p + '-fresnel)">' +
            '<g clip-path="url(#' + p + '-clip)">' +
              '<rect class="char-facet-2" width="160" height="176"/>' +
              '<g filter="url(#' + p + '-soften)">' + PLANES_SVG + '</g>' +
              ember(43, 3, 20) + ember(119, 6, 20) + ember(6, 82, 20) + ember(155, 62, 20) + ember(10, 152, 24) +
            '</g>' +
          '</g>' +
          /* 아래에서 빛을 받는 면은 발광보다 위에 얹어 각진 밑면이 보이게 한다 */
          '<g clip-path="url(#' + p + '-clip)"><g filter="url(#' + p + '-soften-lit)">' + LIT_SVG + '</g></g>' +
          '<g filter="url(#' + p + '-neon)">' +
            '<g class="char-eyes">' +
              '<path class="char-line" d="M42 60.5Q54 56.6 69 56.4"/>' +
              '<path class="char-line" d="M95 56.2Q108 56 120 60"/>' +
            '</g>' +
            '<path class="char-line" d="M55 73.5Q56.5 83.5 67 84Q77 84.2 82 75.2Q87.5 84.2 97 83.8Q107 83 108.5 73"/>' +
          '</g>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
