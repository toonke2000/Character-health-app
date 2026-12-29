/* 임시 컴패니언 — A안 발광 오브 (깊은 중심 음영 + 광학 프레넬 글로우 SVG)
   최종 이름·디테일이 확정되면 이 폴더(character/)만 교체한다.
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다. */
(function () {
  'use strict';

  function createCharacterSvg(uid) {
    var p = String(uid || 'orb').replace(/[^a-zA-Z0-9_-]/g, '');
    return (
      '<svg class="char-svg" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<clipPath id="' + p + '-clip">' +
            '<circle cx="80" cy="80" r="66"/>' +
          '</clipPath>' +

          /* 얼굴 가운데는 깊이 있게 가라앉고 가장자리로 갈수록 살아나는 볼륨 베이스 */
          '<radialGradient id="' + p + '-core" cx="44%" cy="46%" r="64%">' +
            '<stop offset="0%" stop-color="#2B1DB8"/>' +
            '<stop offset="36%" stop-color="#3B29DF"/>' +
            '<stop offset="72%" stop-color="#4F3CF6"/>' +
            '<stop offset="100%" stop-color="#6152FF"/>' +
          '</radialGradient>' +

          /* 얼굴 중심부 은은한 벨벳 음영 (흰 눈이 빛처럼 또렷하게 떠 보이도록) */
          '<radialGradient id="' + p + '-face-depth" cx="42%" cy="48%" r="44%">' +
            '<stop offset="0%" stop-color="#1E138F" stop-opacity="0.62"/>' +
            '<stop offset="56%" stop-color="#2E1EC4" stop-opacity="0.28"/>' +
            '<stop offset="100%" stop-color="#3B29DF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 상단 오른쪽 은은한 스카이-코발트 볼륨 (레퍼런스 2·하늘 배경 조화) */
          '<radialGradient id="' + p + '-sky-tint" cx="76%" cy="30%" r="54%">' +
            '<stop offset="0%" stop-color="#4EC6FF" stop-opacity="0.46"/>' +
            '<stop offset="52%" stop-color="#487BFF" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#487BFF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 광학 프레넬(Fresnel) 내부 글로우: 바깥 영역을 안쪽으로 부드럽게 번지게 해
             유리 테두리 없이 실제 발광 에너지 오브처럼 360도 입체 발광 + 우하단 크레센트를 만든다 */
          '<filter id="' + p + '-fresnel" filterUnits="userSpaceOnUse" x="-30" y="-30" width="220" height="220" color-interpolation-filters="sRGB">' +
            '<feComponentTransfer in="SourceAlpha" result="outside"><feFuncA type="linear" slope="-1" intercept="1"/></feComponentTransfer>' +

            /* 1) 360도 넓은 보라-라벤더 내부 글로우 */
            '<feGaussianBlur in="outside" stdDeviation="9.5" result="wideBlur"/>' +
            '<feComponentTransfer in="wideBlur" result="wideMask"><feFuncA type="linear" slope="1.35"/></feComponentTransfer>' +
            '<feFlood flood-color="#9282FF" flood-opacity="0.86"/>' +
            '<feComposite operator="in" in2="wideMask" result="wideGlow"/>' +

            /* 2) 우상단~우측 스카이-시안 은은한 림 글로우 */
            '<feOffset in="outside" dx="-6" dy="4" result="cyanShift"/>' +
            '<feGaussianBlur in="cyanShift" stdDeviation="9" result="cyanBlur"/>' +
            '<feComponentTransfer in="cyanBlur" result="cyanMask"><feFuncA type="gamma" amplitude="1.1" exponent="1.35"/></feComponentTransfer>' +
            '<feFlood flood-color="#58D2FF" flood-opacity="0.62"/>' +
            '<feComposite operator="in" in2="cyanMask" result="cyanGlow"/>' +

            /* 3) 레퍼런스 1 시그니처: 우하단을 넓고 몽환적으로 감싸는 라벤더-화이트 크레센트 발광 */
            '<feOffset in="outside" dx="-11" dy="-12" result="crescentShift"/>' +
            '<feGaussianBlur in="crescentShift" stdDeviation="11" result="crescentBlur"/>' +
            '<feComponentTransfer in="crescentBlur" result="crescentMask"><feFuncA type="gamma" amplitude="1.3" exponent="1.35"/></feComponentTransfer>' +
            '<feFlood flood-color="#F1ECFF" flood-opacity="0.96"/>' +
            '<feComposite operator="in" in2="crescentMask" result="crescentGlow"/>' +

            /* 4) 가장자리 얇은 벨벳 빛 마무리 (하드 테두리 선 대체) */
            '<feGaussianBlur in="outside" stdDeviation="2.8" result="nearBlur"/>' +
            '<feComponentTransfer in="nearBlur" result="nearMask"><feFuncA type="gamma" amplitude="1.75" exponent="1.65"/></feComponentTransfer>' +
            '<feFlood flood-color="#E5DEFF" flood-opacity="0.76"/>' +
            '<feComposite operator="in" in2="nearMask" result="nearGlow"/>' +

            '<feMerge result="lit">' +
              '<feMergeNode in="SourceGraphic"/>' +
              '<feMergeNode in="wideGlow"/>' +
              '<feMergeNode in="cyanGlow"/>' +
              '<feMergeNode in="crescentGlow"/>' +
              '<feMergeNode in="nearGlow"/>' +
            '</feMerge>' +
            '<feComposite operator="in" in="lit" in2="SourceAlpha"/>' +
          '</filter>' +

          /* 눈·미소 다중 발광 블룸 (어두운 중심 위에서 실제 빛처럼 퍼짐) */
          '<filter id="' + p + '-face-glow" filterUnits="userSpaceOnUse" x="14" y="28" width="108" height="104" color-interpolation-filters="sRGB">' +
            '<feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="outerBlur"/>' +
            '<feFlood flood-color="#9BD8FF" flood-opacity="0.82"/>' +
            '<feComposite operator="in" in2="outerBlur" result="outerGlow"/>' +
            '<feGaussianBlur in="SourceAlpha" stdDeviation="1.9" result="innerBlur"/>' +
            '<feFlood flood-color="#FFFFFF" flood-opacity="0.96"/>' +
            '<feComposite operator="in" in2="innerBlur" result="innerGlow"/>' +
            '<feMerge>' +
              '<feMergeNode in="outerGlow"/>' +
              '<feMergeNode in="innerGlow"/>' +
              '<feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +
        '</defs>' +

        /* 발광 오브 본체 (하드 스트로크 없이 프레넬 글로우로 입체감 구현) */
        '<g filter="url(#' + p + '-fresnel)">' +
          '<g clip-path="url(#' + p + '-clip)">' +
            '<circle cx="80" cy="80" r="66" fill="url(#' + p + '-core)"/>' +
            '<circle cx="80" cy="80" r="66" fill="url(#' + p + '-face-depth)"/>' +
            '<circle cx="80" cy="80" r="66" fill="url(#' + p + '-sky-tint)"/>' +
          '</g>' +
        '</g>' +

        /* 3/4 왼쪽을 바라보는 커브드 발광 알약 눈 (레퍼런스 1) */
        '<g class="char-eyes" filter="url(#' + p + '-face-glow)">' +
          /* 왼쪽(먼 쪽) 눈: 부드럽게 왼쪽으로 휜 알약형 */
          '<path fill="#FFFFFF" d="M38.8 56.0 C40.2 51.4 47.4 51.4 48.4 56.2 C49.1 63.0 48.9 69.2 47.8 74.6 C46.6 79.4 39.6 79.2 38.4 74.4 C37.1 68.6 37.2 61.8 38.8 56.0 Z"/>' +
          /* 오른쪽(가까운 쪽) 눈: 살짝 더 도톰하고 3D 곡면을 따라 휨 */
          '<path fill="#FFFFFF" d="M63.6 55.0 C65.2 50.0 74.6 50.0 75.8 55.4 C76.8 62.8 76.6 69.8 75.2 75.6 C73.6 80.8 64.6 80.6 63.2 75.2 C61.7 69.0 61.8 61.4 63.6 55.0 Z"/>' +
        '</g>' +

        /* 먹는 중(is-eating)에만 나타나는 발광 D형 웃음 입 (레퍼런스 2) */
        '<g class="char-smile" filter="url(#' + p + '-face-glow)">' +
          '<path fill="#FFFFFF" d="M45.8 91.2 Q61 93.6 76.2 90.6 C74.9 103.4 68.0 107.2 60.8 107.2 C53.4 107.2 47.0 103.4 45.8 91.2 Z"/>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
