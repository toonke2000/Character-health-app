/* 임시 캐릭터 — 오로라 정령 (수호 첨부 레퍼런스 기반 SVG)
   최종 캐릭터가 확정되면 이 폴더(character/)만 교체한다.
   먹은 양·칼로리·목표 달성에 따라 색이나 표정이 변하지 않는다. */
(function () {
  'use strict';

  function createCharacterSvg(uid) {
    var p = String(uid || 'char').replace(/[^a-zA-Z0-9_-]/g, '');
    return (
      '<svg class="char-svg" viewBox="0 0 160 176" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          /* 하단 몸통이 하늘 위로 부드럽게 스며드는 세로 알파 마스크 (직선 끝단 제거) */
          '<linearGradient id="' + p + '-fade-grad" x1="0" y1="0" x2="0" y2="168" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/>' +
            '<stop offset="68%" stop-color="#FFFFFF" stop-opacity="1"/>' +
            '<stop offset="82%" stop-color="#FFFFFF" stop-opacity="0.58"/>' +
            '<stop offset="93%" stop-color="#FFFFFF" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</linearGradient>' +
          '<mask id="' + p + '-body-mask">' +
            '<rect x="0" y="0" width="160" height="176" fill="url(#' + p + '-fade-grad)"/>' +
          '</mask>' +

          /* 머리 오로라 그라데이션 (바이올렛 크라운 · 스카이 블루 볼 · 딥 페리윙클 코어 · 민트 턱광) */
          '<radialGradient id="' + p + '-head-base" cx="56%" cy="56%" r="58%">' +
            '<stop offset="0%" stop-color="#6B7FF5"/>' +
            '<stop offset="48%" stop-color="#5E75EC"/>' +
            '<stop offset="100%" stop-color="#6351E6"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-head-crown" cx="28%" cy="18%" r="62%">' +
            '<stop offset="0%" stop-color="#9A7BFF" stop-opacity="0.96"/>' +
            '<stop offset="44%" stop-color="#7D62F4" stop-opacity="0.82"/>' +
            '<stop offset="100%" stop-color="#7D62F4" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-head-sky" cx="78%" cy="38%" r="56%">' +
            '<stop offset="0%" stop-color="#7BD3FF" stop-opacity="0.96"/>' +
            '<stop offset="48%" stop-color="#4FA9FF" stop-opacity="0.68"/>' +
            '<stop offset="100%" stop-color="#4FA9FF" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-head-mint" cx="26%" cy="84%" r="54%">' +
            '<stop offset="0%" stop-color="#CFF9BA" stop-opacity="0.86"/>' +
            '<stop offset="36%" stop-color="#7AF0CE" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#7AF0CE" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-head-depth" cx="44%" cy="62%" r="40%">' +
            '<stop offset="0%" stop-color="#4D54D8" stop-opacity="0.46"/>' +
            '<stop offset="100%" stop-color="#4D54D8" stop-opacity="0"/>' +
          '</radialGradient>' +

          /* 몸통 오로라 그라데이션 (어깨 민트-시안 · 가슴 아이스 글로우 · 하단 인디고) */
          '<linearGradient id="' + p + '-torso-base" x1="18%" y1="0%" x2="82%" y2="100%">' +
            '<stop offset="0%" stop-color="#7484FA"/>' +
            '<stop offset="42%" stop-color="#69A7FA"/>' +
            '<stop offset="76%" stop-color="#6C6EF2"/>' +
            '<stop offset="100%" stop-color="#4E4AD0"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + p + '-torso-mint" cx="72%" cy="22%" r="64%">' +
            '<stop offset="0%" stop-color="#8DF4D2" stop-opacity="0.95"/>' +
            '<stop offset="46%" stop-color="#66CCF8" stop-opacity="0.62"/>' +
            '<stop offset="100%" stop-color="#66CCF8" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-torso-violet" cx="18%" cy="46%" r="58%">' +
            '<stop offset="0%" stop-color="#9A88FF" stop-opacity="0.82"/>' +
            '<stop offset="56%" stop-color="#7265F0" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#7265F0" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-chest-glow-l" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#E7FFFC" stop-opacity="0.86"/>' +
            '<stop offset="48%" stop-color="#9AF1FA" stop-opacity="0.44"/>' +
            '<stop offset="100%" stop-color="#9AF1FA" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + p + '-chest-glow-r" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#EFFEFF" stop-opacity="0.82"/>' +
            '<stop offset="48%" stop-color="#A8F0F8" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#A8F0F8" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + p + '-neck-shadow" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#4347BE" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#4347BE" stop-opacity="0"/>' +
          '</linearGradient>' +

          /* 클리핑 실루엣 */
          '<clipPath id="' + p + '-head-clip">' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5"/>' +
          '</clipPath>' +
          /* 부드러운 몸통 실루엣 — 아래로 넓어지며 바닥으로 흐려짐 */
          '<clipPath id="' + p + '-torso-clip">' +
            '<path d="M56 97 C64 89 92 89 102 99 C114 111 122 138 128 168 L41 168 C43 137 46 109 56 97 Z"/>' +
          '</clipPath>' +

          /* 미세 벨벳 질감 (부드러운 프로스티드 그레인) */
          '<filter id="' + p + '-velvet" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="2" seed="7" result="noise"/>' +
            '<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.36 0" in="noise" result="softNoise"/>' +
            '<feComposite operator="in" in="softNoise" in2="SourceGraphic"/>' +
          '</filter>' +

          /* 레퍼런스 5번의 미세 반짝임 도트(스티플) 패턴 — 비정형 배치로 자연스러운 3D 질감 */
          '<pattern id="' + p + '-stipple" width="9" height="9" patternUnits="userSpaceOnUse">' +
            '<circle cx="1.4" cy="1.8" r="0.52" fill="#FFFFFF" fill-opacity="0.55"/>' +
            '<circle cx="5.2" cy="1.1" r="0.38" fill="#E6F7FF" fill-opacity="0.45"/>' +
            '<circle cx="7.9" cy="3.6" r="0.48" fill="#FFFFFF" fill-opacity="0.50"/>' +
            '<circle cx="3.3" cy="5.4" r="0.44" fill="#E6F7FF" fill-opacity="0.52"/>' +
            '<circle cx="6.8" cy="7.2" r="0.38" fill="#FFFFFF" fill-opacity="0.42"/>' +
            '<circle cx="1.1" cy="7.8" r="0.36" fill="#E6F7FF" fill-opacity="0.40"/>' +
          '</pattern>' +
          '<radialGradient id="' + p + '-stipple-fade" cx="76%" cy="38%" r="44%">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
            '<stop offset="58%" stop-color="#FFFFFF" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<mask id="' + p + '-stipple-mask">' +
            '<rect x="40" y="12" width="90" height="84" fill="url(#' + p + '-stipple-fade)"/>' +
          '</mask>' +

          /* 흰 빛나는 눈 발광 */
          '<filter id="' + p + '-eye-glow" x="-60%" y="-60%" width="220%" height="220%">' +
            '<feGaussianBlur stdDeviation="2.6" result="blur"/>' +
            '<feMerge>' +
              '<feMergeNode in="blur"/>' +
              '<feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +

          /* 바깥 은은한 오로라 림 */
          '<linearGradient id="' + p + '-rim" x1="12%" y1="0%" x2="88%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.66"/>' +
            '<stop offset="52%" stop-color="#B9F5F0" stop-opacity="0.34"/>' +
            '<stop offset="100%" stop-color="#C8B9FF" stop-opacity="0.16"/>' +
          '</linearGradient>' +
        '</defs>' +

        '<g mask="url(#' + p + '-body-mask)">' +
          /* 몸통 */
          '<g clip-path="url(#' + p + '-torso-clip)">' +
            '<rect x="38" y="88" width="94" height="84" fill="url(#' + p + '-torso-base)"/>' +
            '<rect x="38" y="88" width="94" height="84" fill="url(#' + p + '-torso-mint)"/>' +
            '<rect x="38" y="88" width="94" height="84" fill="url(#' + p + '-torso-violet)"/>' +
            /* 상체 내부 은은한 광채 2곳 (레퍼런스 4번 느낌) */
            '<ellipse cx="60" cy="116" rx="18" ry="15" fill="url(#' + p + '-chest-glow-l)"/>' +
            '<ellipse cx="86" cy="119" rx="22" ry="16" fill="url(#' + p + '-chest-glow-r)"/>' +
            /* 목 아래 살짝 맺힌 그림자 */
            '<ellipse cx="80" cy="92" rx="24" ry="11" fill="url(#' + p + '-neck-shadow)"/>' +
            /* 미세 벨벳 노이즈 */
            '<rect x="38" y="88" width="94" height="84" fill="#FFFFFF" opacity="0.20" filter="url(#' + p + '-velvet)"/>' +
          '</g>' +

          /* 머리 */
          '<g clip-path="url(#' + p + '-head-clip)">' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="url(#' + p + '-head-base)"/>' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="url(#' + p + '-head-crown)"/>' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="url(#' + p + '-head-sky)"/>' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="url(#' + p + '-head-mint)"/>' +
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="url(#' + p + '-head-depth)"/>' +
            /* 관자놀이~볼 미세 도트 질감 (레퍼런스 5번 느낌) */
            '<rect x="40" y="12" width="90" height="84" fill="url(#' + p + '-stipple)" mask="url(#' + p + '-stipple-mask)" opacity="0.44"/>' +
            /* 부드러운 벨벳 프로스티드 그레인 */
            '<ellipse cx="83" cy="54" rx="40" ry="38.5" fill="#FFFFFF" opacity="0.20" filter="url(#' + p + '-velvet)"/>' +
          '</g>' +

          /* 머리 은은한 빛 테두리 */
          '<ellipse cx="83" cy="54" rx="39.4" ry="37.9" stroke="url(#' + p + '-rim)" stroke-width="1.2"/>' +

          /* 빛나는 순백 눈 (3/4 왼쪽 응시) */
          '<g class="char-eyes" filter="url(#' + p + '-eye-glow)">' +
            '<ellipse cx="55.5" cy="57.5" rx="5.4" ry="8.4" fill="#FFFFFF"/>' +
            '<ellipse cx="76.5" cy="59.5" rx="9.4" ry="10.1" fill="#FFFFFF"/>' +
          '</g>' +
        '</g>' +
      '</svg>'
    );
  }

  window.createCharacterSvg = createCharacterSvg;
})();
