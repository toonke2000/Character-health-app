/* 임시 컴패니언 — A안 소프트 블루 오브 (흰 배경 블루 레퍼런스 질감 기준)
   1. 중심부의 진한 블루가 외곽으로 갈수록 부드럽게 밝아지는 구조
   2. 내부에서 은은하게 빛이 퍼지는 듯한 순수 색상 그라데이션 표현
   3. 반사광·광택·유리·젤리·플라스틱 질감 없음 (테두리 선·하이라이트 미사용)
   4. 색상 변화만으로 형성되는 자연스러운 입체감
   5. 단순하고 평면적인 순백 이목구비 (눈 발광 블러 없음)
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다. */
(function () {
  'use strict';

  function createCharacterSvg(uid) {
    var p = String(uid || 'orb').replace(/[^a-zA-Z0-9_-]/g, '');
    return (
      '<svg class="char-svg" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          /* 중심의 진한 코발트 블루에서 외곽의 맑은 파스텔 스카이 블루로 자연스럽게 밝아지는 주 색상 구조 */
          '<radialGradient id="' + p + '-body" cx="49%" cy="53%" r="53%" fx="49%" fy="53%">' +
            '<stop offset="0%" stop-color="#1478FF"/>' +
            '<stop offset="30%" stop-color="#1C82FF"/>' +
            '<stop offset="58%" stop-color="#3597FF"/>' +
            '<stop offset="80%" stop-color="#5EB2FF"/>' +
            '<stop offset="93%" stop-color="#7EC5FF"/>' +
            '<stop offset="100%" stop-color="#96D2FF"/>' +
          '</radialGradient>' +

          /* 하단과 외곽으로 갈수록 내부 빛이 아주 부드럽게 퍼지는 보조 색감 (반사광·광택 없음) */
          '<radialGradient id="' + p + '-inner-diffusion" cx="62%" cy="94%" r="54%">' +
            '<stop offset="0%" stop-color="#B8E0FF" stop-opacity="0.46"/>' +
            '<stop offset="52%" stop-color="#88CAFF" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#3597FF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 상단 좌측 외곽을 살짝 더 부드럽게 풀어 주는 공기감 그라데이션 */
          '<radialGradient id="' + p + '-top-soft" cx="22%" cy="18%" r="56%">' +
            '<stop offset="0%" stop-color="#8ACBFF" stop-opacity="0.28"/>' +
            '<stop offset="58%" stop-color="#5EB2FF" stop-opacity="0.08"/>' +
            '<stop offset="100%" stop-color="#1C82FF" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +

        /* 매끄러운 무광 구체 (색상 변화만으로 입체감 형성, 테두리 선·하이라이트 없음) */
        '<circle cx="80" cy="80" r="72" fill="url(#' + p + '-body)"/>' +
        '<circle cx="80" cy="80" r="72" fill="url(#' + p + '-inner-diffusion)"/>' +
        '<circle cx="80" cy="80" r="72" fill="url(#' + p + '-top-soft)"/>' +

        /* 단순하고 평면적인 이목구비 (레퍼런스의 살짝 기울어진 우상단 응시, 블러·광택 없음) */
        '<g class="char-face" transform="rotate(-8.5 99 54)">' +
          '<g class="char-eyes">' +
            '<rect x="71" y="38.5" width="19.5" height="35" rx="9.75" fill="#FFFFFF"/>' +
            '<rect x="109" y="39" width="18.5" height="33.5" rx="9.25" fill="#FFFFFF"/>' +
          '</g>' +
          /* 먹는 중(is-eating)에만 나타나는 단순한 평면 미소 */
          '<path class="char-smile" fill="#FFFFFF" d="M84 82.5 Q99.5 84.5 114.5 82.5 C113.2 94.5 106.8 98.5 99.3 98.5 C91.8 98.5 85.4 94.5 84 82.5 Z"/>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
