/* 임시 캐릭터 — 무광 네온 유령 고양이 (소프트 로폴리 SVG)
   최종 캐릭터가 확정되면 이 폴더(character/)만 교체한다.
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다.
   모양은 아래 꼭짓점 숫자, 색은 orb.css의 --char-* 변수만 바꾸면 된다. */
(function () {
  'use strict';

  /* 실루엣 꼭짓점: [가로, 세로, 모서리 둥글기]. 둥글기가 작을수록 뾰족하다. */
  var HEAD = [
    [36, 6, 3], [61, 25, 6], [81, 20, 7], [100, 25, 6], [126, 7, 3],
    [129, 40, 6], [136, 62, 8], [123, 85, 8], [99, 96, 8], [63, 96, 8],
    [38, 84, 8], [25, 61, 8], [33, 39, 6]
  ];
  /* 어깨 → 짧은 오른팔 → 허리 → 왼쪽으로 휘어 끝이 뾰족한 꼬리 → 짧은 왼팔 */
  var BODY = [
    [60, 80, 4], [102, 80, 4], [119, 97, 5], [142, 98, 5], [139, 112, 5],
    [118, 120, 6], [115, 139, 9], [99, 158, 11], [71, 169, 12], [42, 166, 10],
    [21, 146, 2], [44, 148, 8], [54, 140, 8], [49, 120, 6], [27, 119, 5],
    [20, 107, 5], [44, 98, 5]
  ];

  /* 로폴리 면: [밝기 단계 1(어두움)~4(밝음), 꼭짓점들]. 실루엣 밖은 잘려 나간다. */
  var HEAD_FACETS = [
    [4, '37,3 63,25 50,36'], [3, '37,3 50,36 32,42'],
    [3, '126,4 99,25 113,36'], [4, '126,4 113,36 130,42'],
    [3, '63,25 81,20 80,42 50,36'], [2, '81,20 99,25 113,36 80,42'],
    [2, '32,42 50,36 48,62 26,61'], [1, '50,36 80,42 48,62'],
    [1, '80,42 113,36 114,61'], [2, '113,36 130,42 135,62 114,61'],
    [1, '80,42 114,61 82,77 48,62'],
    [3, '26,61 48,62 40,86'], [2, '48,62 82,77 64,97 40,86'],
    [1, '82,77 98,97 64,97'], [2, '114,61 122,86 98,97 82,77'],
    [3, '114,61 135,62 122,86']
  ];
  var BODY_FACETS = [
    [1, '60,78 102,78 82,108'], [2, '60,78 82,108 47,96'], [2, '102,78 115,95 82,108'],
    [3, '47,96 54,119 18,106'], [4, '18,106 54,119 26,120'], [1, '47,96 82,108 54,119'],
    [3, '115,95 144,96 114,119'], [4, '144,96 139,112 114,119'], [1, '115,95 114,119 82,108'],
    [2, '54,119 82,108 86,136 58,142'], [1, '82,108 114,119 112,139 86,136'],
    [3, '112,139 96,159 86,136'], [2, '86,136 96,159 70,170 58,142'],
    [3, '58,142 70,170 41,167 45,149'], [4, '45,149 41,167 18,145']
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

  function facets(list) {
    return list.map(function (facet) {
      return '<polygon class="char-facet-' + facet[0] + '" points="' + facet[1] + '"/>';
    }).join('');
  }

  var HEAD_PATH = softPolygon(HEAD);
  var BODY_PATH = softPolygon(BODY);

  function createCharacterSvg(uid) {
    var p = String(uid || 'char').replace(/[^a-zA-Z0-9_-]/g, '');

    /* 귀 끝·팔 끝·꼬리에 안쪽에서 배어 나오는 빛 */
    var ember = function (cx, cy, r) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + p + '-ember)"/>';
    };
    /* 몸 한 덩어리: 무광 면 → 끝부분 빛 → 가장자리 발광(필터) */
    var part = function (name, facetList, embers) {
      return '<g filter="url(#' + p + '-fresnel)">' +
        '<g clip-path="url(#' + p + '-' + name + '-clip)">' +
          '<rect class="char-facet-2" width="160" height="176"/>' +
          '<g filter="url(#' + p + '-soften)">' + facets(facetList) + '</g>' +
          embers +
        '</g>' +
      '</g>';
    };

    return (
      '<svg class="char-svg" viewBox="0 0 160 176" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<clipPath id="' + p + '-head-clip"><path d="' + HEAD_PATH + '"/></clipPath>' +
          '<clipPath id="' + p + '-body-clip"><path d="' + BODY_PATH + '"/></clipPath>' +

          '<radialGradient id="' + p + '-ember">' +
            '<stop class="char-ember-core" offset="0%" stop-opacity="0.95"/>' +
            '<stop class="char-ember-mid" offset="45%" stop-opacity="0.55"/>' +
            '<stop class="char-ember-mid" offset="100%" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 면 사이 경계를 아주 조금 흐려 유리 조각이 아닌 찰흙처럼 보이게 한다 */
          '<filter id="' + p + '-soften" filterUnits="userSpaceOnUse" x="0" y="0" width="160" height="176">' +
            '<feGaussianBlur stdDeviation="0.6"/>' +
          '</filter>' +

          /* 프레넬 발광: 실루엣 바깥을 흐려 안쪽으로 번지게 한 뒤 실루엣 모양으로 자른다.
             넓은 보라빛 + 좁은 핑크라벤더 두 겹이라 테두리 선 없이 가장자리만 환해진다. */
          '<filter id="' + p + '-fresnel" filterUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="216" color-interpolation-filters="sRGB">' +
            '<feComponentTransfer in="SourceAlpha" result="outside"><feFuncA type="linear" slope="-1" intercept="1"/></feComponentTransfer>' +
            '<feGaussianBlur in="outside" stdDeviation="8" result="wideBlur"/>' +
            '<feComponentTransfer in="wideBlur" result="wideMask"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>' +
            '<feFlood class="char-rim-wide"/>' +
            '<feComposite operator="in" in2="wideMask" result="wideGlow"/>' +
            '<feGaussianBlur in="outside" stdDeviation="3.8" result="nearBlur"/>' +
            '<feComponentTransfer in="nearBlur" result="nearMask"><feFuncA type="gamma" amplitude="2.6" exponent="1.7"/></feComponentTransfer>' +
            '<feFlood class="char-rim-near"/>' +
            '<feComposite operator="in" in2="nearMask" result="nearGlow"/>' +
            '<feMerge result="lit">' +
              '<feMergeNode in="SourceGraphic"/><feMergeNode in="wideGlow"/><feMergeNode in="nearGlow"/>' +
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

        '<g transform="rotate(5 80 88)">' +
          part('body', BODY_FACETS, ember(20, 110, 20) + ember(143, 101, 20) + ember(22, 148, 26) + ember(66, 178, 34)) +
          '<g transform="rotate(-9 80 88)">' +
            part('head', HEAD_FACETS, ember(37, 4, 25) + ember(126, 5, 25)) +
            '<g filter="url(#' + p + '-neon)">' +
              '<g class="char-eyes">' +
                '<path class="char-line" d="M45.5 62.6Q54 59.4 64 59.8"/>' +
                '<path class="char-line" d="M97.5 59.6Q107 59.2 116 62.8"/>' +
              '</g>' +
              '<path class="char-line" d="M70.5 70.5Q71 77.5 76 77.3Q80.2 77 80.6 71.5Q81.2 77 85.6 77.2Q90.4 77.2 90.7 70.2"/>' +
            '</g>' +
          '</g>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
