# 디자인 규칙 — 캐릭터 헬스케어 앱

2026-12-24 개정. 수호가 **A안(확장 시트 방식)**을 선택함에 따라, 기준 시안 **`s01-preview/index.html`, `s01-preview/style.css`**를 분석하고 교차 검토에서 찾은 보완 사항(보조 시트 부품 규칙, `오늘 숫자` 입구, 실행 취소 막대 위치, 확정/제안 구분, 390px 반응형 규칙, 캐릭터 반응·분리 규칙)까지 모두 반영해 정리했다.

콘셉트는 **‘맑은 자연광 블루 위의 깨끗한 화이트 확장 시트’**다.

## 이 문서를 읽는 법

**디자인 토큰**은 색·글자·간격·모서리·그림자에 붙인 표준 이름이다. 코드에서는 `#1D4ED8` 대신 `--color-accent-solid`처럼 토큰으로 참조해, 브랜드 톤을 바꿀 때 `tokens.css` 한 곳만 고치면 전체에 적용되게 한다.

| 표시 | 뜻 |
| --- | --- |
| **확정** | 수호가 승인해 `s01-preview/`에 구현·검증된 값 및 `AGENTS.md` 필수 규칙 |
| **와이어** | `wireframe.html`·`wireframe-mvp.html`에서 이어받은 보조 화면 구조·크기 |
| **🆕 제안** | 아직 화면으로 확인·승인받지 않은 보조 화면 스타일 및 세부 규칙. 구현 전 확인 필요 |

- 기준 화면은 **iOS `390 × 844`**, 단위는 `px`다.
- 이번 문서 개정 시점에는 **기준 문서 네 개(`PRD.md`, `structure.md`, `reference.md`, `wireframe.html`)를 수정하지 않았다.** (9장에 차이점 5가지 정리)

### 이전 버전(2026-12-23 초안)에서 바뀐 핵심

| 항목 | 이전 초안 (2026-12-23) | 현재 확정 (`s01-preview/` · A안) |
| --- | --- | --- |
| 콘셉트 | 맑은 유리 위의 말랑한 장난감 | 맑은 자연광 블루 위의 깨끗한 화이트 확장 시트 |
| 배경 톤 | 크림(`#FFF9F1`) → 연하늘(`#EEF5FF`) | Nature 아쿠아 민트 · 시안 · 애저 블루 · 은은한 라벤더 멀티스톱 |
| 포인트 색 | 식사 살구 / 물 하늘 / 운동 연두 3색 | **파랑 단일 통일** (`#4BC0E8` · `#3B82F6` · `#2563EB` · `#1D4ED8` · `#E8F2FF`). 주황 제거 |
| 글꼴 | `Jua` + `Pretendard` 혼용 | **`Pretendard` 단일 산세리프** |
| 홈 구조 | 4칸 고정 노출 | **A안 확장 시트**(기본 요약 + 현재 끼니 1줄 → 위로 올려 상세 4줄·탭·`오늘 숫자`) |
| 상·하단 바 | 직사각형 바 | **공식 iOS 상단(Dynamic Island) + 순백 무테두리 떠 있는 알약 탭바 + Home Indicator** |
| 캐릭터 빈 화면 | 회색 도형 + 바닥면 + 빈 그릇 | **발광 퍼리윙클-블루 3D 오브** (임시, 추후 `character/` 폴더 교체) |
| 아이콘 | 채움형 면 아이콘 | **1.7px 라운드 선형 기하학 아이콘** (하단 활성 탭 `홈`만 채움형) |
| 총 칼로리 게이지 | 회보라 막대, `8px` | **눈금 없는 연속 빈 트랙** `9px`, 아쿠아→블루 그라데이션 + 목표 범위 띠(`1.5px` 흰 선) |

---

## 1. Design Principles

| 번호 | 원칙 | 화면에서 지키는 방법 |
| --- | --- | --- |
| 1 | **박스 안의 박스 금지** | 정보마다 흰 카드를 씌우지 않는다. 하나의 시트(`rgba(255,255,255,0.94)`) 안에서 **얇은 구분선(hairline)**으로만 나눈다 |
| 2 | **요약 먼저, 상세는 올렸을 때 (A안)** | 기본 화면에서는 무대를 넓게 열고(`430px`) 칼로리 요약·현재 끼니 1줄만 보여 준다. 위로 올리면 상세 영양·탭·4줄·`오늘 숫자 ›`가 열리고, 오브는 작아져(`82×82px`) 계속 보인다 |
| 3 | **배경은 맑은 자연광, 시트는 깨끗한 흰색** | 색과 그라데이션은 배경·게이지·강조 버튼에만 쓴다. 숫자와 목록을 읽는 시트와 하단 탭바는 흰색으로 유지한다 |
| 4 | **파랑 단일 포인트, 평가 색 배제** | 주황색과 빨간 경고색을 쓰지 않는다. 많이 먹거나 목표를 넘어도 색·문구·캐릭터 반응이 바뀌지 않는다 |
| 5 | **단순한 기하학 선 아이콘** | 음식 그림·이모지형 아이콘을 쓰지 않는다. `1.7px` 단색 선형 아이콘으로 통일한다 |
| 6 | **접근성 & 교체 가능한 구조** | 모든 글자 대비 **4.5:1 이상**, 모든 누르는 영역 **44×44px 이상**. UI 톤은 `tokens.css`, 캐릭터·임시 오브 색은 `character/` 폴더로 완전히 분리한다 |

**쓰지 않는 것 (확정)**

- 목표 초과·부족·과다·음식 점수·달성률 표현, 빨간색 경고, 슬픈 표정
- 빈 끼니 칸의 `미기록`·`0kcal`
- 카드 안에 카드를 중첩하는 레이아웃
- 이모지형 음식 그림 아이콘(계란후라이·냄비·도넛 등)
- 총 칼로리 게이지의 네모 눈금 분할선, 캐릭터를 감싸는 주황 반원 게이지
- 주황색 포인트 버튼 및 주황색 하단 활성 탭

---

## 2. Color System

### Nature 멀티스톱 배경 (`tokens.css` 영역, 확정)

`Nature — Weather App`의 `Air Quality`(아쿠아→애저), `River Level`(연민트), `Wind`(은은한 라벤더)에서 참고한 공기감 그라데이션이다.

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-bg-page` | `--bg-page` | `#E6EFFA` | 데스크톱 쇼케이스 바깥 배경 | 확정 |
| `--color-nature-ice` | `--nature-ice` | `#F3F8FF` | 모바일 상단 베이스 | 확정 |
| `--color-nature-mint` | `--nature-mint` | `#BCEEE4` | 하단 왼쪽 방사형 민트 광채 | 확정 |
| `--color-nature-aqua` | `--nature-aqua` | `#6ED1F0` | 상단 왼쪽 방사형 아쿠아 광채 | 확정 |
| `--color-nature-azure` | `--nature-azure` | `#5C9BF6` | 하단 오른쪽 방사형 애저 광채 | 확정 |
| `--color-nature-blue` | `--nature-blue` | `#467AF0` | 깊은 블루 참조 토큰 | 확정 |
| `--color-nature-lavender` | `--nature-lavender` | `#C6B9FA` | 상단 오른쪽 방사형 라벤더 광채 | 확정 |

선형 베이스: `linear-gradient(180deg, #F3F8FF 0%, #DFEDFF 28%, #C4E3FC 58%, #BFD5FC 82%, #D5E4FF 100%)`

### 글자 색

| 토큰 (표준안) | 현재 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-ink-primary` | `--ink-primary` | `#0B132B` | 날짜, 큰 칼로리 숫자, 끼니/음식 이름, 말풍선, Home Indicator, 토스트 바탕 | 확정 |
| `--color-ink-secondary` | `--ink-secondary` | `#1E293B` | 캐릭터 이름표, 기본 아이콘, 보조 제목 | 확정 |
| `--color-ink-muted` | `--ink-muted` | `#475569` | 목표 숫자, 단위, 요약, 비선택 탭, `정보 없음` | 확정 |
| `--color-ink-on-accent` | `--ink-on-accent` | `#FFFFFF` | 강조 `+`·주요 버튼 글자, 토스트 글자 | 확정 |

### 면과 선

| 토큰 (표준안) | 현재 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--surface-sheet` | `--sheet-bg` | `rgba(255, 255, 255, 0.94)` | 홈 확장 시트, 보조 시트 | 확정 (보조 시트는 🆕 제안) |
| `--surface-sheet-border` | `--sheet-border` | `rgba(255, 255, 255, 0.98)` | 시트 `1px` 외곽 테두리 | 확정 |
| `--surface-tabbar` | `--tabbar-bg` | `#FFFFFF` | 떠 있는 순백 무테두리 하단 탭바 | 확정 |
| `--surface-bubble` | 인라인 값 | `rgba(255, 255, 255, 0.86)` | 캐릭터 말풍선 | 확정 |
| `--surface-hairline` | `--glass-hairline` | `rgba(15, 23, 42, 0.075)` | 끼니 줄 구분선, 탄단지 세로선, 표 구분선 | 확정 |
| `--surface-groove` | `--glass-groove` | `rgba(15, 23, 42, 0.055)` | 세그먼트 탭 바 홈 배경 | 확정 |
| `--surface-icon-chip` | 인라인 값 | `rgba(15, 23, 42, 0.045)` | 기본 끼니 아이콘 원, 기본 `+` 버튼 바탕 | 확정 |
| `--surface-tray` | 신규 | `#F6F8FC` | 담은 음식 칸(`PickedTray`) 바탕 | 🆕 제안 |
| `--surface-control` | 신규 | `rgba(15, 23, 42, 0.22)` | 입력창·보조 버튼 테두리 | 🆕 제안 |
| `--surface-overlay` | 신규 | `rgba(11, 19, 43, 0.25)` | 보조 시트 뒤 배경 어둡게 막기 | 🆕 제안 |

### 통일 블루 포인트 & 게이지

| 토큰 (표준안) | 현재 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-accent-aqua` | `--accent-aqua` | `#4BC0E8` | 총 칼로리 게이지 시작색 | 확정 |
| `--color-accent-top` | `--accent-top` | `#3B82F6` | 아이콘 전용 `+` 버튼 그라데이션 시작색 | 확정 |
| `--color-accent-royal` | 신규 | `#2563EB` | **글자 있는 큰 강조 버튼 시작색 (`5.2:1`)** | 🆕 제안 |
| `--color-accent-solid` | `--accent-solid` | `#1D4ED8` | 활성 탭 글자·아이콘, 탄단지 바, 강조 버튼 끝색 | 확정 |
| `--color-accent-soft` | `--accent-soft` | `#E8F2FF` | 활성 하단 탭(`홈`), `자세히/접기` 알약, 선택 버튼 바탕, `LastMeal` | 확정 (보조 화면은 🆕 제안) |
| `--color-accent-soft-alpha` | `--accent-soft-alpha` | `rgba(29, 78, 216, 0.10)` | 반투명 블루 강조 바탕 | 확정 |
| `--color-accent-border` | `--accent-border` | `rgba(29, 78, 216, 0.18)` | 활성 요소 옅은 테두리 | 확정 |
| `--color-gauge-track` | `--gauge-track` | `rgba(15, 23, 42, 0.08)` | 빈 게이지 트랙 | 확정 |
| `--color-gauge-zone` | `--gauge-zone` | `rgba(29, 78, 216, 0.16)` | 목표 범위 띠 (`1,200~1,350 kcal`) | 확정 |
| `--color-toast-action` | 신규 | `#7CD0FF` | 어두운 알림 막대(`#0B132B`) 위 `실행 취소` | 🆕 제안 |

### 임시 발광 오브 전용 색 (`character/` 폴더로 분리 — 앱 `tokens.css`에 넣지 않는다)

| `character/` 전용 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- |
| `--orb-lavender` | `#D3C3FF` | 오브 왼쪽 위 외곽 빛 | 임시 |
| `--orb-periwinkle` | `#8580FB` | 오브 중심 퍼리윙클 | 임시 |
| `--orb-indigo` | `#6366F1` | 오브 그림자·광채 | 임시 |
| `--orb-sky` | `#65C4FF` | 오브 오른쪽 아래 발광 하이라이트 | 임시 |
| `--orb-blue` | `#3B82F6` | 오브 하단 블루 확산 | 임시 |

> **분리 원칙:** 배경 그라데이션(`--color-nature-*`)은 `tokens.css`에, 임시 오브·캐릭터 색(`--orb-*`)은 `character/` 폴더에만 둔다.

### 글자 명도 대비 실측표 (WCAG 4.5:1 기준)

| 글자 | 바탕 | 실측 대비 | 판정 |
| --- | --- | --- | --- |
| `#0B132B` | `#FFFFFF` (시트/탭바) | **18.4 : 1** | 통과 |
| `#0B132B` | `#DFEDFF` (상단 하늘 배경) | **15.5 : 1** | 통과 |
| `#0B132B` | `#C4E3FC` (중단 하늘 배경) | **13.8 : 1** | 통과 |
| `#1E293B` | `#C4E3FC` (이름표 배경) | **11.0 : 1** | 통과 |
| `#1E293B` | `#FFFFFF` (시트/탭바) | **14.6 : 1** | 통과 |
| `#475569` | `#FFFFFF` (시트/탭바) | **7.6 : 1** | 통과 |
| `#475569` | `#F3F8FF` (상단 아이스 배경) | **7.1 : 1** | 통과 |
| `#1D4ED8` | `#FFFFFF` (`식사` 활성 탭) | **6.7 : 1** | 통과 |
| `#1D4ED8` | `#E8F2FF` (`홈` 활성 탭, `자세히/접기`, 선택 버튼) | **5.9 : 1** | 통과 |
| `#FFFFFF` | `#1D4ED8` (강조 끝색) | **6.7 : 1** | 통과 |
| `#FFFFFF` | `#2563EB` (큰 강조 버튼 시작색) | **5.2 : 1** | 통과 |
| `#FFFFFF` | `#0B132B` (알림 막대 🆕) | **18.4 : 1** | 통과 |
| `#FFFFFF` | `#3B82F6` (`--color-accent-top` 단색) | **3.7 : 1** | **주의** |

> 글자가 들어가는 큰 강조 버튼(`기록하기`, `이 양으로 담기`, `저장하기`, `바로 기록`)에는 `#3B82F6`을 쓰지 않고 반드시 `linear-gradient(145deg, #2563EB 0%, #1D4ED8 100%)`을 사용한다.

---

## 3. Typography

단일 산세리프 체계 **`Pretendard`**를 쓴다. (`"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`)

| 토큰 (표준안) | 현재 변수 | 굵기 / 크기 / 줄 높이 | 자간 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- | --- |
| `--type-hero` | `--text-hero` | `700 / 30px / 34px` | `-0.03em` | 시트 상단 칼로리 숫자 (`990`) | 확정 |
| `--type-title` | `--text-date` | `600 / 17px / 22px` | `-0.02em` | 헤더 날짜, 보조 시트 제목 | 확정 |
| `--type-button` | 신규 | `600 / 16px / 22px` | `-0.01em` | 높이 `52px` 주요 버튼 (`기록하기` 등) | 🆕 제안 |
| `--type-ios-time` | `--text-ios-time` | `600 / 16px / 20px` | `-0.01em` | iOS 상태바 시간 | 확정 |
| `--type-name` | `--text-name` | `600 / 15px / 20px` | `0` | 끼니 이름, 음식 이름 | 확정 |
| `--type-body` | `--text-body` | `500 / 14px / 20px` | `0` | 세그먼트 탭, 목표 kcal, 입력창, 문장 | 확정 |
| `--type-caption` | `--text-caption` | `400 / 13px / 18px` | `0` | 목표 범위, 영양소 이름/단위, 요약, 표, 말풍선·이름표(600) | 확정 |
| `--type-label` | `--text-label` | `600 / 13px / 18px` | `0` | `자세히/접기`, `오늘 숫자`, 끼니 kcal, 구역 이름 | 확정 |
| `--type-tab` | `--text-tab` | `500 / 12px / 14px` (선택 `700`) | `0` | 하단 탭 라벨만 예외 | 확정 |

- 본문 최소 `13px`, 하단 탭만 `12px` 예외. 모든 숫자는 `font-variant-numeric: tabular-nums`(`.tabular`).
- 긴 음식 이름·요약은 한 줄 말줄임(`ellipsis`).

---

## 4. Layout, iOS Shell, Expandable Sheet & Responsive

### 공식 iOS 프레임 (`390 × 844`, 확정)

- `.phone`: `390 × 844px`, `border-radius: 52px` (`max-width: 439px` 모바일에서는 `width: 100%; max-width: 390px; border-radius: 0;`).
- **상태바**: `top: 0`, `height: 54px`. 중앙 `Dynamic Island`(`120 × 34`, `top: 11px`), 왼쪽 시간, 오른쪽 신호·Wi-Fi·배터리.
- **헤더**: `top: 54px`, `height: 44px`, `padding: 0 16px 0 20px`. 왼쪽 날짜, 오른쪽 유리 프로필 버튼(`44×44`).
- **하단 떠 있는 탭바 영역**: `bottom: 0`, `height: 94px` (`padding: 12px 20px 22px`), 순백 무테두리 알약 `60px`, 아래 `Home Indicator`(`136×5`, `bottom: 8px`).

### 모바일 반응형 필수 규칙 (`390px` 안 보임 버그 방지, 확정)

절대 배치(`position: absolute`) 자식이 많은 `.phone`을 `flex` 컨테이너 안에 둘 때는 **`.frame-item`이 `0px`로 붕괴되지 않도록** 반드시 아래 규칙을 유지한다.

```css
@media (max-width: 439px) {
  .frames { flex-direction: column; align-items: stretch; gap: 24px; }
  .frame-item { width: 100%; }
  .phone { width: 100%; max-width: var(--phone-w); margin: 0 auto; border-radius: 0; box-shadow: none; }
}
```

### 홈 2상태 좌표 (A안 확정)

| 상태 | 무대 (`.stage`) | 오브 (`.orb-wrap`) | 말풍선 | 시트 (`.expand-sheet`, `bottom: 92px`, 좌우 `12px`) | 보이는 정보 |
| --- | --- | --- | --- | --- | --- |
| **A-1 기본 · 요약** | `top: 98px`, `height: 430px` | `148 × 148px` | 보임 (`margin-bottom: 24px`) | **`height: 212px`** | 손잡이, `약 990 / 1,230 kcal`, `자세히 ⌃`, 연속 게이지, 탄·단·지 한 줄, 현재 끼니 1줄(`저녁 +`) |
| **A-2 확장 · 상세** | `top: 98px`, `height: 150px` | **`82 × 82px`** (정원 유지) | 숨김 | **`height: 504px`** | 손잡이, `약 990 / 1,230 kcal`, `접기 ⌄`, 목표 범위 + **`오늘 숫자 ›` (`HM-02` 입구)**, 연속 게이지, 3열 오픈 탄단지, `식사·물·운동` 탭, 끼니 4줄 전체 |

### 보조 시트 규격 (와이어)

| 화면 | 높이 | 좌우 여백 | 입력 중 캐릭터 |
| --- | --- | --- | --- |
| `LG-01` 식사 기록 / `LG-05` 양 정하기 / `LG-04` 고치기 / `HM-02` 오늘 숫자 | `560px` | `20px` | 시트 위 열린 공간에 `82×82px` 오브/캐릭터 계속 보임 (`reference.md` 5번) |
| `LG-02` 음식 찾기 / 영양성분 직접 적기 | `797px` | `20px` | 제목 줄 왼쪽 `40×40px` 얼굴 |
| `LG-03` 운동 기록 | `300px` | `20px` | 기본 크기 무대 그대로 유지 |

> **규칙:** 시트 위에 또 시트를 올리지 않는다. (`LG-05` 양 정하기는 `LG-01` 시트 내부 내용만 바꾼다.)

### `z-index` 레이어 계층

`stage 5` → `expand-sheet 10` → `header 14` → `status-bar 15` → `bottom-nav 20` → `modal-overlay 30 (🆕)` → `modal-sheet 40 (🆕)` → `toast 50 (🆕)`

---

## 5. Spacing, Radius, Shadow & Motion

### 간격 · 모서리 · 그림자 (확정)

- 간격: `4 / 8 / 12 / 16 / 20 / 24 px`
- 모서리: `sm 12` · `btn 14` · `tab 16` · `sheet 30` · `phone 52` · `full 999`
- 그림자:
  - 시트 `--shadow-sheet`: `0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05)`
  - 하단 탭바 `--shadow-tabbar`: `0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)`
  - 강조 버튼 `--shadow-accent-glow`: `0 8px 20px -5px rgba(29, 78, 216, 0.45)`
  - 말풍선 `--shadow-bubble`: `0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF`
- 유리 흐림: `--glass-blur: blur(24px) saturate(150%)`. 미지원 브라우저에서는 `rgba(255,255,255,0.96)` 불투명 대체.

### 움직임 & `prefers-reduced-motion` (확정)

- 시트·오브 전환: `0.42s cubic-bezier(0.22, 1, 0.36, 1)`
- 버튼 눌림: `0.14s cubic-bezier(0.22, 1, 0.36, 1)` (`scale 0.93 ~ 0.95`)
- 오브 호흡·부유: `4.2s ease-in-out infinite`
- **`@media (prefers-reduced-motion: reduce)`**: `--motion-sheet: 0s`, `--motion-press: 0s`, `.orb-aura`/`.orb-sphere` `animation: none`, 모든 `:active` 버튼의 **`transform: none`** 적용.

---

## 6. Reusable Components

### 6-1. 홈 화면 구현 컴포넌트 (`s01-preview/`, 확정)

| 컴포넌트 | 클래스 | 크기 / 핵심 규칙 | 상태 · 변형 |
| --- | --- | --- | --- |
| `IosStatusBar` | `.status-bar` | `390×54`. Dynamic Island(`120×34`), 신호·Wi-Fi·배터리 | 고정(`aria-hidden`) |
| `HomeHeader` | `.home-header`, `.icon-btn-glass` | `390×44`. 날짜 + 유리 프로필 버튼(`44×44`) | 기본 / 눌림 |
| `CompanionStage` & `CompanionOrb` | `.stage`, `.orb-wrap`, `.orb-sphere`, `.stage-bubble`, `.stage-name` | 기본 `430px`(`148×148`) / 확장 `150px`(`82×82`). **`flex: none; aspect-ratio: 1/1;`, `.orb-sphere` `position: absolute; inset: 0;`** 필수 | 기본(말풍선 표시) / 확장(말풍선 숨김, 오브 정원 축소) |
| `ExpandableSheet` | `.expand-sheet`, `.sheet-handle-btn`, `.sheet-action-label` | `bottom: 92px`, 좌우 `12px`, `radius: 30px`. **손잡이 `<label>` `height: 44px`** (`padding: 11px 0 28.5px; margin-bottom: -16px`) | 요약(`212px`) / 상세(`504px`) |
| `KcalReadout` & `SmoothGauge` | `.sheet-top-row`, `.smooth-gauge` | 숫자 `30px` + 단위 `14px`. 게이지 `9px` 연속 트랙 + 목표 범위 띠(양옆 `1.5px` 흰 선) | 빈 / 진행 / 넘음(색 고정) |
| `TodayNumLink` | `.detail-meta-row`, `.today-num-link` | A-2 목표 범위 줄 오른쪽 **`오늘 숫자 ›`** (`min-height: 44px`, **`HM-02` 진입 입구**) | 기본 / 포커스 |
| `MacroStrip` | `.macro-strip`, `.macro-col`, `.macro-bar` | 3열 오픈 그리드(**박스 없음**, 세로 `hairline`), `4px` 단색 바 | `0%` ~ `100%` |
| `SegmentedTabs` | `.log-tabs`, `.log-tab` | 홈(`--surface-groove`, `padding: 2px`), 각 버튼 `44px`, `radius: 14px` | 미선택 / 선택(순백 알약 + `#1D4ED8`) |
| `MealRow` & `MealIcon` | `.meal-list`, `.meal-row`, `.meal-icon`, `.meal-body` | 줄 높이 `58px`(요약 `60px`), 사이 `hairline`. 아이콘 원 `34×34` + `18×18` 선형 아이콘 | 빈 끼니 / 기록 있음(`›`+요약+kcal) / 현재 끼니 |
| `PlusButton` | `.plus-btn`, `.plus-btn--accent` | `44×44`, `radius: 14px`, `+` `18×18`(`stroke-width: 2.1`) | 기본 / 강조(블루 그라데이션) |
| `FloatingBottomNav` | `.bottom-nav-wrap`, `.bottom-nav`, `.nav-item`, `.home-indicator` | 순백 무테두리 알약 `60px`, 탭 `52px`, 아래 `Home Indicator` | 비선택(`#475569`) / 선택(`#E8F2FF` + `#1D4ED8`) |

### 6-2. 보조 화면 공용 컴포넌트 (`LG-01`~`LG-05`, `HM-02`용, 와이어 + 🆕 제안)

다음 화면을 구현할 때 같은 블루·화이트 시트 언어로 재사용할 부품 규칙이다.

#### `Button` (7종)

| 종류 | 크기 | 바탕 | 글자 / 테두리 | 모서리 | 쓰는 곳 |
| --- | --- | --- | --- | --- | --- |
| 강조 (`Primary`) | 높이 `52`, 너비 전체 | `#2563EB → #1D4ED8` | `16px 600` `#FFFFFF` (**5.2:1+**) | `16` | 기록하기, 이 양으로 담기, 저장하기, 그대로 기록하기 |
| 보조 (`Secondary`) | 높이 `52` | `#FFFFFF` | `16px 600` `#0B132B`, `1px` `--surface-control` | `16` | 저장 안 함, 한 번 더 확인 취소 |
| 네모 (`Square`) | `52 × 52` | `#FFFFFF` | `13px 600` `#0B132B`, `1px` `--surface-control` | `16` | 삭제, 사진(보류) |
| 작은 강조 | `92 × 44` | `#2563EB → #1D4ED8` | `14px 600` `#FFFFFF` | `12` | 지난번과 같게의 `바로 기록` |
| 작은 보조 | `52×44` / `76×44` | `#FFFFFF` | `13px 600` `#0B132B`, `1px` `--surface-control` | `12` | 담기, 빼기, 양 바꾸기, 다시 시도 |
| 글자 (`Text`) | 높이 `44`, 좌우 `8` | 없음 | `14px 500` `#1D4ED8`, 밑줄 | — | 끼니 바꾸기, 음식 더 담기, 영양성분 적기 |
| 약한 글자 | 높이 `52`, 너비 전체 | 없음 | `14px 500` `#475569`, 밑줄 | — | 음식 없이 먹었다고 기록하기 |

- 흐린 비활성 버튼은 만들지 않고, 누를 수 없으면 숨긴다. 저장 중에는 눌린 모습으로 잠가 중복 제출을 막는다.

#### 선택 버튼 (`UnitTabs`, `RoughPicker`, `MealPicker`)

- 그램·인분·눈대중, 조금·보통·많이, 아침·점심·저녁·간식에 공용. 높이 `44px`, 사이 `8px`, 같은 너비, 모서리 `12px`.
- **미선택**: `#FFFFFF` 바탕 + `1px` `--surface-control` + `#1E293B` 글자.
- **선택 (`담음` 포함)**: `#E8F2FF` 바탕 + **`2px solid #1D4ED8`** + `#1D4ED8` 굵기 `600` (색+두께+굵기 동시 변화).

#### 보조 `BottomSheet`

- `--surface-sheet`, 위쪽 모서리 `30px`, 좌우 안쪽 `20px`, `--shadow-sheet`.
- 상단 손잡이 `label`(`44px` 터치 영역, 시각 막대 `38×4.5px`) → 제목 줄 `44px`(뒤로·닫기 `44×44` 선형 아이콘, 외곽선 없음) → 본문 스크롤 → 아래 고정 푸터(`위 12 · 좌우 20 · 아래 34`, 위에 `hairline`).

#### 음식 목록 & 담은 음식

| 이름 | 크기 | 스타일 |
| --- | --- | --- |
| `SectionLabel` | 높이 `32` (`위 12 · 아래 2`) | `13px 600`, `#1E293B` |
| `FoodRow` | 높이 `56`, 버튼 앞 `12` | 이름 `15px 600`, 기준량 `13px` muted, 줄 사이 `hairline` |
| `LastMeal` | 높이 `56`, 좌우 `16/6` | `#E8F2FF` 바탕, `radius: 16`, 안에 `바로 기록` |
| `PickedTray` | `위 8 · 좌우 20 · 아래 12`, 최대 높이 `160` | `--surface-tray` 바탕, 위 `hairline`, 3개부터 내부 스크롤 |
| `PickedFood` | 높이 `56` (고치기 `64`) | 양 바꾸기 `76×44`, 빼기 `52×44`, 눈대중 줄 `48px` |

#### 입력 & 수량 조절 & 영양성분 표

| 이름 | 크기 | 스타일 |
| --- | --- | --- |
| `SearchField` / `TextField` | 높이 `48`, `radius: 14` | `#FFFFFF`, `1px` `--surface-control`, 포커스 `2px solid #1D4ED8`, `지우기` 터치 `44px` |
| `AmountStepper` | 높이 `52`, − `52` / 숫자 / + `52`, 사이 `8` | −·+는 `Square` 보조 버튼(아이콘 사용), 숫자 칸은 테두리 + `tabular-nums`, 키보드 위 `완료` `44px` |
| `NutritionTable` | 2열 `gap: 24`, 줄 높이 `28` | `13px`, `tabular-nums`, 줄마다 `hairline`, 모르는 값은 `정보 없음` muted. **당류·나트륨 높아도 색 변화 금지** |

#### `UndoToast` (실행 취소 막대 — `+` 버튼 가림 방지 위치 규칙 🆕 제안)

- 크기: `350 × 52px`, `radius: 16px`, 바탕 `#0B132B` + 흰 글자(`18.4:1`) + `실행 취소`(`#7CD0FF`, 높이 `44px`), 5초 후 자동 사라짐.
- **표시 위치 규칙 (절대 `+` 버튼과 하단 탭바를 가리지 않는다)**:
  - **요약 시트 상태(기본)**: 요약 시트 바로 위 **`bottom: 316px`** (캐릭터 무대 하단 여백에 배치).
  - **확장 시트 상태(4끼니 노출 시)**: 상단 헤더 아래 **`top: 110px`** (오브 상단 여백에 배치해 `간식` 등 어떤 `+` 버튼도 덮지 않음).

---

## 7. Icon & Character Guidelines

### 아이콘 규칙 (확정)

- HTML 상단 `<svg class="svg-sprite" aria-hidden="true">` 안에 `<symbol>`로 정의해 `<use href="#id"/>`로 재사용.
- 공통: `fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round;` (`+`만 `stroke-width: 2.1`, 하단 활성 `홈` 아이콘만 채움형).
- 끼니 매핑(음식 그림 금지): 아침 `#i-breakfast`(일출 호), 점심 `#i-lunch`(원형 해), 저녁 `#i-dinner`(초승달), 간식 `#i-snack`(4각 별).
- 장식 아이콘은 `aria-hidden="true"`, 아이콘 전용 버튼은 반드시 `aria-label` 제공.

### 캐릭터 & 반응 규칙 (`structure.md` 6장 + `AGENTS.md`, 확정)

- 현재 발광 퍼리윙클-블루 오브(`#i-orb-sparkle`)는 **임시 빈 화면**이며, 캐릭터 확정 시 `character/` 폴더만 교체한다.
- **반응 규칙**: 먹은 양·칼로리·목표 달성에 따라 표정·색·동작이 달라지지 않는다. 목표를 넘어도 빨간색·경고·슬픈 표정을 쓰지 않는다.
- 기본 상태에서는 `148×148` + 말풍선, **시트를 확장하거나 식사 입력 시트가 열리면 `82×82` 정원으로 축소해 상단 공간에 계속 보인다.** (말풍선·이름표 겹침 금지)

---

## 8. 표준 디자인 토큰 (`tokens.css` 제안본)

앱 구현 시 `tokens.css`로 분리할 표준 변수다. `s01-preview/style.css`는 현재 화면을 보존하기 위해 단축 변수명을 그대로 유지한다.

```css
:root {
  /* 배경 (Nature 멀티스톱) */
  --color-bg-page: #E6EFFA;
  --color-nature-ice: #F3F8FF;
  --color-nature-mint: #BCEEE4;
  --color-nature-aqua: #6ED1F0;
  --color-nature-azure: #5C9BF6;
  --color-nature-blue: #467AF0;
  --color-nature-lavender: #C6B9FA;

  /* 글자 */
  --color-ink-primary: #0B132B;
  --color-ink-secondary: #1E293B;
  --color-ink-muted: #475569;
  --color-ink-on-accent: #FFFFFF;

  /* 블루 포인트 & 게이지 */
  --color-accent-aqua: #4BC0E8;
  --color-accent-top: #3B82F6;       /* 아이콘 전용 */
  --color-accent-royal: #2563EB;     /* 🆕 글자 강조 버튼 시작색 (5.2:1) */
  --color-accent-solid: #1D4ED8;     /* 기본 강조 (6.7:1) */
  --color-accent-soft: #E8F2FF;
  --color-accent-border: rgba(29, 78, 216, 0.18);
  --color-gauge-track: rgba(15, 23, 42, 0.08);
  --color-gauge-zone: rgba(29, 78, 216, 0.16);
  --color-toast-action: #7CD0FF;     /* 🆕 */

  /* 표면 & 선 */
  --surface-sheet: rgba(255, 255, 255, 0.94);
  --surface-sheet-border: rgba(255, 255, 255, 0.98);
  --surface-tabbar: #FFFFFF;
  --surface-bubble: rgba(255, 255, 255, 0.86);
  --surface-hairline: rgba(15, 23, 42, 0.075);
  --surface-groove: rgba(15, 23, 42, 0.055);
  --surface-icon-chip: rgba(15, 23, 42, 0.045);
  --surface-tray: #F6F8FC;           /* 🆕 */
  --surface-control: rgba(15, 23, 42, 0.22); /* 🆕 */
  --surface-overlay: rgba(11, 19, 43, 0.25); /* 🆕 */

  /* 합성 & 유리 */
  --gradient-accent-icon: linear-gradient(145deg, var(--color-accent-top) 0%, var(--color-accent-solid) 100%);
  --gradient-accent-text: linear-gradient(145deg, var(--color-accent-royal) 0%, var(--color-accent-solid) 100%); /* 🆕 */
  --gradient-gauge: linear-gradient(90deg, var(--color-accent-aqua) 0%, var(--color-accent-solid) 100%);
  --glass-blur: blur(24px) saturate(150%);

  /* 글자 스케일 (Pretendard 단일) */
  --font-ui: "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  --type-hero: 700 30px/34px var(--font-ui);
  --type-title: 600 17px/22px var(--font-ui);
  --type-button: 600 16px/22px var(--font-ui); /* 🆕 */
  --type-ios-time: 600 16px/20px var(--font-ui);
  --type-name: 600 15px/20px var(--font-ui);
  --type-body: 500 14px/20px var(--font-ui);
  --type-caption: 400 13px/18px var(--font-ui);
  --type-label: 600 13px/18px var(--font-ui);
  --type-tab: 500 12px/14px var(--font-ui);

  /* 간격 · 크기 · iOS 규격 */
  --space-4: 4px; --space-8: 8px; --space-12: 12px;
  --space-16: 16px; --space-20: 20px; --space-24: 24px;
  --size-tap: 44px; --size-button: 52px; --size-field: 48px;
  --size-meal-row: 58px; --size-gauge: 9px; --size-gauge-sm: 4px;
  --size-orb-lg: 148px; --size-orb-sm: 82px;
  --size-sheet-collapsed: 212px; --size-sheet-expanded: 504px;
  --size-sheet-side: 12px; --size-sheet-bottom: 92px;
  --ios-phone-w: 390px; --ios-phone-h: 844px;
  --ios-island-w: 120px; --ios-island-h: 34px; --ios-island-top: 11px;
  --ios-tabbar-h: 60px; --ios-tabbar-side: 20px; --ios-tabbar-bottom: 22px;
  --ios-indicator-w: 136px; --ios-indicator-h: 5px; --ios-indicator-bottom: 8px;

  /* 모서리 · 그림자 · 모션 · 레이어 */
  --radius-sm: 12px; --radius-btn: 14px; --radius-tab: 16px;
  --radius-sheet: 30px; --radius-phone: 52px; --radius-full: 999px;
  --shadow-sheet: 0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05);
  --shadow-tabbar: 0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04);
  --shadow-accent-glow: 0 8px 20px -5px rgba(29, 78, 216, 0.45);
  --shadow-bubble: 0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF;
  --icon-stroke: 1.7;
  --motion-sheet: 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  --motion-press: 0.14s cubic-bezier(0.22, 1, 0.36, 1);
  --layer-stage: 5; --layer-sheet: 10; --layer-header: 14; --layer-status: 15;
  --layer-nav: 20; --layer-overlay: 30; --layer-modal: 40; --layer-toast: 50;
}
```

> 임시 오브 색(`--orb-*`)은 별도 `character/orb.css`에 분리한다.

---

## 9. 기준 문서와의 차이점 및 추후 결정 목록

클로드 검토에서 짚은 5가지 차이점을 빠짐없이 기록했다. 기준 문서(`PRD.md`, `structure.md`, `reference.md`, `wireframe.html`)는 수호가 따로 승인할 때 한꺼번에 동기화한다.

### 기준 문서와 달라진 5가지

| 번호 | 항목 | 기존 기준 문서 | 현재 A안 확정 시안 |
| --- | --- | --- | --- |
| 1 | **기록 시 누르는 횟수** | 식사 3탭, 물 2탭, 운동 4탭 이내 | 현재 끼니 외 끼니·물·운동 기록은 **시트 확장 동작이 1회 추가**됨 |
| 2 | **초기 화면 노출 정보** | 탭(`식사·물·운동`), 상세 탄단지 막대, 끼니 4칸 모두 기본 노출 | 기본 요약 시트에서는 **탭·상세 탄단지 막대·나머지 3끼니가 접혀 있고**, 현재 끼니 1줄만 노출 |
| 3 | **색 · 글꼴 체계** | `PRD.md` 10장(무채색 + 3색) / 12·23 초안(살구·하늘·연두 + `Jua`) | **파랑 단일 통일 + `Pretendard` 단일** |
| 4 | **iOS 상·하단 크롬 높이** | 상태바 `47` · 헤더 `52` · 하단 탭 `83` | 상태바 `54` · 헤더 `44` · 하단 탭바 영역 `94` |
| 5 | **캐릭터 크기 & 임시 표현** | `156 × 156px` 고정(회색 임시 캐릭터) | **기본 `148 × 148` / 확장 `82 × 82`**, 발광 오브 임시 표현 |

### 나중에 정해도 되는 것 (다음 단계)

- 물·운동 탭 확장 시트 내부 세부 배치
- 목표 칼로리를 넘었을 때의 상세 화면 표현(색·문구 고정 원칙 안에서)
- 글자 200% 확대 대응 시 무대·시트 최소 높이 조정
- 실제 앱 생성 시 `s01-preview/style.css` 변수명을 8장 `tokens.css` 표준 이름으로 치환
- 최종 캐릭터 일러스트 확정 및 `character/` 폴더 이관
