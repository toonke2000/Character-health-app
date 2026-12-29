/* 임시 컴패니언 — A안 소프트 블루 오브 (순수 색상 입체감 + 살아있는 시선·점프 모션)
   - 질감: 반사광·유리·플라스틱·젤리 없음. 중심 진한 블루 → 외곽 맑은 스카이-시안 순수 색상 확산
   - 표정: 정면 순백 평면 눈(평소 가끔 좌상단 응시·깜빡임) + 먹는 중 밝은 D형 평면 미소
   - 모션: 바닥 스카이 그림자와 연동되는 부드러운 부유 및 말랑한 스쿼시·스트레치 점프
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다. */
(function () {
  'use strict';

  function createCharacterSvg(uid) {
    var p = String(uid || 'orb').replace(/[^a-zA-Z0-9_-]/g, '');
    return (
      '<svg class="char-svg" viewBox="0 0 160 176" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          /* 중심의 깊은 블루에서 외곽의 환한 스카이-시안으로 부드럽게 퍼지는 순수 색상 입체감 */
          '<radialGradient id="' + p + '-body" cx="50%" cy="48%" r="54%" fx="50%" fy="48%">' +
            '<stop offset="0%" stop-color="#0E72FF"/>' +
            '<stop offset="30%" stop-color="#1484FF"/>' +
            '<stop offset="56%" stop-color="#27A2FF"/>' +
            '<stop offset="78%" stop-color="#52C4FF"/>' +
            '<stop offset="92%" stop-color="#7AD9FF"/>' +
            '<stop offset="100%" stop-color="#9BE7FF"/>' +
          '</radialGradient>' +

          /* 아래쪽 외곽으로 내부 빛이 은은하게 퍼지는 보조 색상 (반사광·광택 없음) */
          '<radialGradient id="' + p + '-lower-glow" cx="52%" cy="94%" r="54%">' +
            '<stop offset="0%" stop-color="#C8F2FF" stop-opacity="0.56"/>' +
            '<stop offset="48%" stop-color="#7EDBFF" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="#27A2FF" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 바닥 부드러운 스카이-시안 그림자 (점프 높이에 맞춰 크기·진하기가 연동) */
          '<radialGradient id="' + p + '-ground" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#289EFF" stop-opacity="0.34"/>' +
            '<stop offset="58%" stop-color="#56C2FF" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#56C2FF" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +

        /* 바닥 그림자 */
        '<ellipse class="char-shadow" cx="80" cy="162" rx="38" ry="8" fill="url(#' + p + '-ground)"/>' +

        /* 말랑하게 뜨고 점프하는 오브 본체 */
        '<g class="char-body">' +
          '<circle cx="80" cy="78" r="66" fill="url(#' + p + '-body)"/>' +
          '<circle cx="80" cy="78" r="66" fill="url(#' + p + '-lower-glow)"/>' +

          /* 단순하고 평면적인 순백 이목구비 (영상의 좌상단 두리번 응시 + 정지 레퍼런스의 D형 미소) */
          '<g class="char-gaze">' +
            '<g class="char-eyes">' +
              /* 윗부분이 둥글고 아래쪽이 단정한 레퍼런스형 순백 눈 (평면, 블러 없음) */
              '<path fill="#FFFFFF" d="M55.5 67.5 C55.5 60.5 60.2 56.5 65.2 56.5 C70.2 56.5 74.8 60.5 74.8 67.5 L74.8 83.2 C74.8 85.4 73.1 87.0 70.9 87.0 L59.4 87.0 C57.2 87.0 55.5 85.4 55.5 83.2 Z"/>' +
              '<path fill="#FFFFFF" d="M85.2 67.5 C85.2 60.5 89.8 56.5 94.8 56.5 C99.8 56.5 104.5 60.5 104.5 67.5 L104.5 83.2 C104.5 85.4 102.8 87.0 100.6 87.0 L89.1 87.0 C86.9 87.0 85.2 85.4 85.2 83.2 Z"/>' +
            '</g>' +
            /* 먹는 중(is-eating)에만 나타나는 정지 레퍼런스의 환한 평면 D형 미소 */
            '<path class="char-smile" fill="#FFFFFF" d="M62.5 99.5 Q80 101.2 97.5 99.5 C96.2 111.5 89.2 116.2 80 116.2 C70.8 116.2 63.8 111.5 62.5 99.5 Z"/>' +
          '</g>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
