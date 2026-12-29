/* 임시 컴패니언 — A안 발광 오브 (레퍼런스 기반 SVG)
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
            '<circle cx="80" cy="80" r="68"/>' +
          '</clipPath>' +

          /* 기본 선명한 일렉트릭 퍼리윙클-바이올렛 구체 (레퍼런스 1의 깊은 볼륨 + 맑은 톤) */
          '<radialGradient id="' + p + '-base" cx="38%" cy="34%" r="74%">' +
            '<stop offset="0%" stop-color="#6B5CFF"/>' +
            '<stop offset="48%" stop-color="#5349FF"/>' +
            '<stop offset="82%" stop-color="#4548F6"/>' +
            '<stop offset="100%" stop-color="#4A3CE8"/>' +
          '</radialGradient>' +

          /* 왼쪽 위 살짝 더 선명한 바이올렛 코어 (흰 눈 대비 확보) */
          '<radialGradient id="' + p + '-core" cx="34%" cy="44%" r="48%">' +
            '<stop offset="0%" stop-color="#4E42F5" stop-opacity="0.58"/>' +
            '<stop offset="62%" stop-color="#5C4BFF" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="#5C4BFF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 오른쪽 위 은은한 스카이-시안 빛 (레퍼런스 2·하늘 배경 조화) */
          '<radialGradient id="' + p + '-sky" cx="78%" cy="28%" r="54%">' +
            '<stop offset="0%" stop-color="#69CFFF" stop-opacity="0.52"/>' +
            '<stop offset="52%" stop-color="#5498FF" stop-opacity="0.18"/>' +
            '<stop offset="100%" stop-color="#5498FF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 레퍼런스 1 시그니처: 오른쪽 아래로 감싸는 환한 라벤더-아이스 크레센트 발광 */
          '<radialGradient id="' + p + '-crescent-main" cx="76%" cy="82%" r="56%">' +
            '<stop offset="0%" stop-color="#F6F2FF" stop-opacity="0.96"/>' +
            '<stop offset="28%" stop-color="#D4CAFF" stop-opacity="0.80"/>' +
            '<stop offset="56%" stop-color="#9A8FFF" stop-opacity="0.34"/>' +
            '<stop offset="100%" stop-color="#7B6EFF" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-crescent-side" cx="89%" cy="66%" r="38%">' +
            '<stop offset="0%" stop-color="#EAF4FF" stop-opacity="0.72"/>' +
            '<stop offset="48%" stop-color="#B9C9FF" stop-opacity="0.30"/>' +
            '<stop offset="100%" stop-color="#7A8BFF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 상단 좌측 아주 얇은 벨벳 림 라이트 (유리 반사광 X, 은은한 가장자리) */
          '<radialGradient id="' + p + '-top-left-rim" cx="22%" cy="22%" r="48%">' +
            '<stop offset="0%" stop-color="#D4C7FF" stop-opacity="0.38"/>' +
            '<stop offset="56%" stop-color="#9C8EFF" stop-opacity="0.08"/>' +
            '<stop offset="100%" stop-color="#9C8EFF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 안쪽을 부드럽게 감싸 초승달 두께를 매끈하게 정리하는 소프트 그라데이션 (경계선 없음) */
          '<radialGradient id="' + p + '-inner-soft" cx="42%" cy="40%" r="54%">' +
            '<stop offset="0%" stop-color="#5246FF" stop-opacity="0.34"/>' +
            '<stop offset="68%" stop-color="#5246FF" stop-opacity="0.24"/>' +
            '<stop offset="100%" stop-color="#5246FF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 바깥 은은한 테두리 빛 그라데이션 */
          '<linearGradient id="' + p + '-edge" x1="16%" y1="12%" x2="84%" y2="88%">' +
            '<stop offset="0%" stop-color="#E5DDFF" stop-opacity="0.28"/>' +
            '<stop offset="48%" stop-color="#C8CCFF" stop-opacity="0.10"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.82"/>' +
          '</linearGradient>' +

          /* 눈·미소 발광 블룸 */
          '<filter id="' + p + '-face-glow" x="-45%" y="-45%" width="190%" height="190%">' +
            '<feGaussianBlur stdDeviation="2.1" result="blur"/>' +
            '<feMerge>' +
              '<feMergeNode in="blur"/>' +
              '<feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +
        '</defs>' +

        '<g clip-path="url(#' + p + '-clip)">' +
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-base)"/>' +
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-core)"/>' +
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-sky)"/>' +
          /* 안쪽을 어둡게 덮은 오프셋 원으로 크레센트 발광의 입체감 강조 */
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-crescent-main)"/>' +
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-crescent-side)"/>' +
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-top-left-rim)"/>' +
          /* 경계선 없이 부드럽게 스며드는 안쪽 음영으로 초승달 발광을 매끈하게 정리 */
          '<circle cx="80" cy="80" r="68" fill="url(#' + p + '-inner-soft)"/>' +
        '</g>' +

        /* 부드러운 빛 테두리 (오른쪽 아래가 밝게 스며드는 림) */
        '<circle cx="80" cy="80" r="67.4" stroke="url(#' + p + '-edge)" stroke-width="1.2"/>' +

        /* 3/4 왼쪽을 바라보는 커브드 화이트 필(알약) 눈 (레퍼런스 1) */
        '<g class="char-eyes" filter="url(#' + p + '-face-glow)">' +
          /* 왼쪽(먼 쪽) 눈: 살짝 더 좁고 부드럽게 왼쪽으로 휨 */
          '<path fill="#FFFFFF" d="M37.4 55.2 C38.8 50.6 46.2 50.6 47.2 55.4 C47.9 62.6 47.7 69.2 46.6 74.6 C45.4 79.4 38.2 79.2 37.0 74.4 C35.7 68.4 35.8 61.2 37.4 55.2 Z"/>' +
          /* 오른쪽(가까운 쪽) 눈: 살짝 더 도톰하고 부드럽게 휨 */
          '<path fill="#FFFFFF" d="M62.6 54.4 C64.2 49.4 73.8 49.4 75.0 54.8 C76.0 62.4 75.8 69.6 74.4 75.6 C72.8 80.8 63.6 80.6 62.2 75.2 C60.7 68.8 60.8 61.0 62.6 54.4 Z"/>' +
        '</g>' +

        /* 먹는 중(is-eating)에만 은은하게 나타나는 D형 웃음 입 (레퍼런스 2) */
        '<g class="char-smile" filter="url(#' + p + '-face-glow)">' +
          '<path fill="#FFFFFF" d="M44.5 91.5 Q60 94.0 75.5 90.8 C74.2 103.8 67.2 107.6 59.8 107.6 C52.2 107.6 45.8 103.8 44.5 91.5 Z"/>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
