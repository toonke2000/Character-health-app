# 디자인 규칙 — 캐릭터 헬스케어 앱

2026-12-24 개정. 실제 구현·검증된 기준 시안 **`s01-preview/index.html`, `s01-preview/style.css`(커밋 `2a527e2`)**을 분석해 확정된 디자인 토큰과 재사용 가능한 컴포넌트를 정리한 문서다.

콘셉트는 **‘맑은 자연광 블루 위의 깨끗한 화이트 확장 시트’**다.

## 이 문서를 읽는 법

**디자인 토큰**은 색·글자·간격·모서리·그림자에 붙인 표준 이름이다. 코드에서는 `#1D4ED8` 대신 `--color-accent-solid`처럼 토큰 이름으로 참조해, 브랜드 톤이 바뀔 때 `tokens.css` 한 곳만 수정하면 전체 화면이 함께 바뀌게 한다.

| 표시 | 뜻 |
| --- | --- |
| **확정** | `s01-preview/`에 실제 구현되어 검증된 값 및 `AGENTS.md` 필수 규칙 |
| **와이어** | `wireframe.html`·`wireframe-mvp.html`에서 이어받은 보조 시트 규격 |
| **🆕 제안** | 아직 구현되지 않은 보조 화면(시트·표·토스트)용으로 이 문서에서 제안하는 값. 수호 승인 전 |

- 기준 화면은 **iOS `390 × 844`**, 단위는 `px`다.
- 현재 화면(`s01-preview/`)의 디자인은 이 문서 작성 과정에서 수정하지 않았다.

### 이전 버전(2026-12-23)에서 바뀐 핵심

| 항목 | 이전 (2026-12-23 초안) | 현재 확정 (`s01-preview/`) |
| --- | --- | --- |
| 콘셉트 | 맑은 유리 위의 말랑한 장난감 | 맑은 자연광 블루 위의 깨끗한 화이트 확장 시트 |
| 배경 톤 | 크림(`#FFF9F1`) → 연하늘(`#EEF5FF`) | Nature 아쿠아 민트 · 시안 · 애저 블루 · 은은한 라벤더 멀티스톱 |
| 포인트 색 | 식사 살구 `#FF9F5A` / 물 하늘 / 운동 연두 | **파랑 단일 통일** (`#4BC0E8` · `#3B82F6` · `#2563EB` · `#1D4ED8` · `#E8F2FF`). 주황색 제거 |
| 제목·숫자 글꼴 | `Jua` + `Pretendard` 혼용 | **`Pretendard` 단일 산세리프** (애플 시스템 글꼴 폴백) |
| 캐릭터 빈 화면 | 회색 도형 + 바닥면 + 빈 그릇 | **발광 퍼리윙클-블루 3D 오브** + 4각 반짝임 선 아이콘 (임시, 추후 `character/` 교체) |
| 홈 기록 구조 | 캐릭터 무대 → 칼로리 카드 → 탭 → 끼니 4칸 고정 | **상단 오브 무대 → 하단 확장 시트**(기본 요약 1줄 → 위로 올려 상세 4줄) |
| 상·하단 크롬 | 일반 직사각형 바 | **공식 iOS 상단(Dynamic Island) + 떠 있는 순백 무테두리 알약 탭바 + Home Indicator** |
| 아이콘 | 채움형 면 아이콘 | **1.7px 라운드 선형 기하학 아이콘** (하단 활성 탭 `홈`만 채움형) |
| 칼로리 게이지 | 회보라 막대, `8px` | **눈금 없는 연속 빈 트랙** `9px`, 아쿠아→블루 그라데이션 채움 + 목표 범위 띠(양옆 `1.5px` 흰 선) |

---

## 1. Design Principles

| 번호 | 원칙 | 화면에서 지키는 방법 |
| --- | --- | --- |
| 1 | **박스 안의 박스 금지** | 정보마다 흰 카드를 씌우지 않는다. 하나의 시트(`rgba(255,255,255,0.94)`) 안에서 **얇은 구분선(hairline)**으로만 나눈다 |
| 2 | **요약 먼저, 상세는 올렸을 때** | 기본 화면에서는 캐릭터 무대를 넓게 열고(`430px`) 요약과 현재 끼니 1줄만 보여 준다. 위로 올리면 전체 영양·탭·4줄이 확장되고, 오브는 작아져(`82×82px`) 계속 보인다 |
| 3 | **배경은 맑은 자연광, 시트는 깨끗한 흰색** | 색과 그라데이션은 배경과 게이지·강조 버튼에만 쓴다. 숫자와 목록을 읽는 시트·하단 탭바는 깨끗한 흰색으로 유지한다 |
| 4 | **파랑 단일 포인트, 평가 색 배제** | 주황색과 빨간 경고색을 쓰지 않는다. 많이 먹거나 목표를 넘어도 색·문구·오브 반응이 달라지지 않는다 |
| 5 | **단순한 기하학 선 아이콘** | 음식 그림·이모지형 아이콘을 쓰지 않는다. `1.7px` 단색 선형 아이콘으로 통일한다 |
| 6 | **접근성 & 교체 가능한 구조** | 모든 글자 대비 **4.5:1 이상**, 모든 누르는 영역 **44×44px 이상**. 톤은 `tokens.css`, 캐릭터는 `character/` 폴더만 바꾸면 전체에 적용되게 분리한다 |

**쓰지 않는 것 (확정)**

- 목표 초과·부족·과다·음식 점수·달성률 표현, 빨간색 경고, 슬픈 표정
- 빈 끼니 칸의 `미기록`·`0kcal`
- 카드 안에 카드를 중첩하는 레이아웃(AI Slop 느낌)
- 이모지형 음식 그림 아이콘(계란후라이·냄비·도넛 등)
- 총 칼로리 게이지의 네모 눈금 분할선
- 캐릭터를 감싸는 주황 반원 게이지
- 주황색 포인트 버튼 및 주황색 하단 활성 탭

---

## 2. Color System

실제 구현 파일 `s01-preview/style.css`에서 추출한 값이다.

### Nature 멀티스톱 배경

`Nature — Weather App`의 `Air Quality`(아쿠아→애저), `River Level`(연민트), `Wind`(은은한 라벤더)에서 영감을 받은 공기감 그라데이션이다.

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-bg-page` | `--bg-page` | `#E6EFFA` | 데스크톱 쇼케이스 바깥 배경 | 확정 |
| `--color-nature-ice` | `--nature-ice` | `#F3F8FF` | 모바일 화면 상단 베이스 | 확정 |
| `--color-nature-mint` | `--nature-mint` | `#BCEEE4` | 하단 왼쪽 방사형 민트 광채 | 확정 |
| `--color-nature-aqua` | `--nature-aqua` | `#6ED1F0` | 상단 왼쪽 방사형 아쿠아 광채 | 확정 |
| `--color-nature-azure` | `--nature-azure` | `#5C9BF6` | 하단 오른쪽 방사형 애저 광채 | 확정 |
| `--color-nature-blue` | `--nature-blue` | `#467AF0` | 깊은 블루 베이스 참조 토큰 | 확정 |
| `--color-nature-lavender` | `--nature-lavender` | `#C6B9FA` | 상단 오른쪽 방사형 라벤더 광채 | 확정 |

선형 베이스 그라데이션:
`linear-gradient(180deg, #F3F8FF 0%, #DFEDFF 28%, #C4E3FC 58%, #BFD5FC 82%, #D5E4FF 100%)`

### 글자 색

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-ink-primary` | `--ink-primary` | `#0B132B` | 날짜, 큰 칼로리 숫자, 끼니 이름, 말풍선, Home Indicator | 확정 |
| `--color-ink-secondary` | `--ink-secondary` | `#1E293B` | 캐릭터 이름표, 기본 아이콘, 보조 제목 | 확정 |
| `--color-ink-muted` | `--ink-muted` | `#475569` | 목표 숫자, 단위, 요약, 비선택 탭 | 확정 |
| `--color-ink-on-accent` | `--ink-on-accent` | `#FFFFFF` | 강조 `+` 버튼, 토스트 글자 | 확정 |

### 면과 선

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--surface-sheet` | `--sheet-bg` | `rgba(255, 255, 255, 0.94)` | 하단 확장 시트, 보조 시트 | 확정 |
| `--surface-sheet-border` | `--sheet-border` | `rgba(255, 255, 255, 0.98)` | 시트 `1px` 외곽 테두리 | 확정 |
| `--surface-tabbar` | `--tabbar-bg` | `#FFFFFF` | 떠 있는 순백 무테두리 하단 탭바 | 확정 |
| `--surface-hairline` | `--glass-hairline` | `rgba(15, 23, 42, 0.075)` | 끼니 줄 구분선, 탄단지 세로선, 시트 구분선 | 확정 |
| `--surface-groove` | `--glass-groove` | `rgba(15, 23, 42, 0.055)` | 세그먼트 탭 바(`식사·물·운동`) 홈 배경 | 확정 |
| `--surface-bubble` | 인라인 값 | `rgba(255, 255, 255, 0.86)` | 캐릭터 말풍선 | 확정 |
| `--surface-icon-chip` | 인라인 값 | `rgba(15, 23, 42, 0.045)` | 기본 끼니 아이콘 원형 바탕, 기본 `+` 버튼 바탕 | 확정 |
| `--surface-overlay` | 신규 | `rgba(11, 19, 43, 0.25)` | 보조 시트 뒤 배경 어둡게 막기 | 🆕 제안 |

### 통일된 블루 포인트 & 게이지

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- |
| `--color-accent-aqua` | `--accent-aqua` | `#4BC0E8` | 총 칼로리 게이지 시작색 | 확정 |
| `--color-accent-top` | `--accent-top` | `#3B82F6` | 강조 `+` 버튼 그라데이션 시작색 | 확정 |
| `--color-accent-royal` | 신규 | `#2563EB` | 텍스트가 들어가는 큰 강조 버튼 시작색 (`5.2:1` 대비 보장) | 🆕 제안 |
| `--color-accent-solid` | `--accent-solid` | `#1D4ED8` | 활성 탭 글자·아이콘, 탄단지 바, 버튼 끝색 | 확정 |
| `--color-accent-soft` | `--accent-soft` | `#E8F2FF` | 활성 하단 탭(`홈`), `자세히/접기` 알약, 활성 끼니 아이콘 원 | 확정 |
| `--color-accent-soft-alpha` | `--accent-soft-alpha` | `rgba(29, 78, 216, 0.10)` | 반투명 블루 강조 바탕 | 확정 |
| `--color-accent-border` | `--accent-border` | `rgba(29, 78, 216, 0.18)` | 활성 요소 옅은 테두리 | 확정 |
| `--color-gauge-track` | `--gauge-track` | `rgba(15, 23, 42, 0.08)` | 빈 게이지 트랙 | 확정 |
| `--color-gauge-zone` | `--gauge-zone` | `rgba(29, 78, 216, 0.16)` | 목표 범위 띠 (`1,200~1,350 kcal`) | 확정 |
| `--color-toast-action` | 신규 | `#7CD0FF` | 어두운 알림 막대(`#0B132B`) 위 `실행 취소` | 🆕 제안 |

### 임시 발광 오브 전용 색 (추후 `character/` 폴더로 분리)

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 값 | 쓰는 곳 |
| --- | --- | --- | --- |
| `--orb-lavender` | `--orb-lavender` | `#D3C3FF` | 오브 왼쪽 위 외곽 빛 |
| `--orb-periwinkle` | `--orb-periwinkle` | `#8580FB` | 오브 중심 퍼리윙클 톤 |
| `--orb-indigo` | `--orb-indigo` | `#6366F1` | 오브 그림자·광채 톤 |
| `--orb-sky` | `--orb-sky` | `#65C4FF` | 오브 오른쪽 아래 발광 하이라이트 |
| `--orb-blue` | `--orb-blue` | `#3B82F6` | 오브 하단 블루 확산 |

> 오브 색은 앱 전체 토큰(`tokens.css`)과 분리해, 실제 캐릭터가 확정되면 `character/` 폴더만 교체한다.

### 글자 명도 대비 실측표 (WCAG 4.5:1 기준)

| 글자 | 바탕 | 실측 대비 | 판정 |
| --- | --- | --- | --- |
| `#0B132B` (ink-primary) | `#FFFFFF` (시트/탭바) | **18.4 : 1** | 통과 |
| `#0B132B` (ink-primary) | `#DFEDFF` (상단 하늘 배경) | **15.5 : 1** | 통과 |
| `#0B132B` (ink-primary) | `#C4E3FC` (중단 하늘 배경) | **13.8 : 1** | 통과 |
| `#1E293B` (ink-secondary) | `#C4E3FC` (이름표 배경) | **11.0 : 1** | 통과 |
| `#1E293B` (ink-secondary) | `#FFFFFF` (시트/탭바) | **14.6 : 1** | 통과 |
| `#475569` (ink-muted) | `#FFFFFF` (시트/탭바) | **7.6 : 1** | 통과 |
| `#475569` (ink-muted) | `#F3F8FF` (상단 아이스 배경) | **7.1 : 1** | 통과 |
| `#1D4ED8` (accent-solid) | `#FFFFFF` (`식사` 활성 탭) | **6.7 : 1** | 통과 |
| `#1D4ED8` (accent-solid) | `#E8F2FF` (`홈` 활성 탭, `자세히/접기`) | **5.9 : 1** | 통과 |
| `#FFFFFF` (ink-on-accent) | `#1D4ED8` (강조 `+` 끝색) | **6.7 : 1** | 통과 |
| `#FFFFFF` (ink-on-accent) | `#2563EB` (큰 강조 버튼 시작색) | **5.2 : 1** | 통과 |
| `#FFFFFF` (ink-on-accent) | `#0B132B` (알림 막대 🆕) | **18.4 : 1** | 통과 |
| `#FFFFFF` (ink-on-accent) | `#3B82F6` (`--accent-top` 단색) | **3.7 : 1** | **주의** |

> **중요:** `#3B82F6` 위 흰 글자는 `3.7:1`이다. 아이콘만 있는 `44×44` `+` 버튼에서는 그라데이션 중심~하단이 진해 문제없지만, **`기록하기`처럼 글자가 들어가는 큰 강조 버튼**에는 반드시 `linear-gradient(145deg, #2563EB 0%, #1D4ED8 100%)`을 사용한다.

### 향후 화면 확장 시 Nature 그라데이션 적용 원칙 🆕 제안

- **홈 화면**: `Air Quality`·`River Level`·`Wind`의 맑은 블루·아쿠아·라벤더 공기감만 배경에 쓰고, 시트·탭바는 깨끗한 흰색으로 둔다.
- **돌아보기(`RV-01`)·추억 카드**: 앰버·라벤더·민트·자홍 등 `Nature`의 다채로운 그라데이션은 홈에 섞지 않고, 돌아보기 요약 카드나 추억 카드처럼 독립된 화면에 **한두 장씩만** 사용한다.

---

## 3. Typography

단일 산세리프 체계 **`Pretendard`**를 쓴다. (`"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`)

| 토큰 (표준안) | 현재 `s01-preview` 변수 | 굵기 / 크기 / 줄 높이 | 자간 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- | --- | --- |
| `--type-hero` | `--text-hero` | `700 / 30px / 34px` | `-0.03em` | 시트 상단 칼로리 숫자 (`990`) | 확정 |
| `--type-title` | `--text-date` | `600 / 17px / 22px` | `-0.02em` | 헤더 날짜, 시트 제목 | 확정 |
| `--type-ios-time` | `--text-ios-time` | `600 / 16px / 20px` | `-0.01em` | iOS 상태바 시간 | 확정 |
| `--type-name` | `--text-name` | `600 / 15px / 20px` | `0` | 끼니 이름, 음식 이름 | 확정 |
| `--type-body` | `--text-body` | `500 / 14px / 20px` | `0` | 세그먼트 탭, 목표 kcal, 일반 문장 | 확정 |
| `--type-caption` | `--text-caption` | `400 / 13px / 18px` | `0` | 목표 범위, 영양소 이름/단위, 음식 요약, 말풍선·이름표(600) | 확정 |
| `--type-label` | `--text-label` | `600 / 13px / 18px` | `0` | `자세히 / 접기` 알약, 끼니 칼로리, 구역 이름 | 확정 |
| `--type-tab` | `--text-tab` | `500 / 12px / 14px` (선택 `700`) | `0` | 하단 탭 라벨만 예외 | 확정 |

**규칙**

- 본문 최소 크기는 `13px`, 하단 탭만 `12px` 예외다.
- 모든 숫자(시간, 칼로리, 탄단지, 목표 범위)는 `font-variant-numeric: tabular-nums`(`.tabular`)를 적용해 숫자가 바뀔 때 흔들리지 않게 한다.
- 숫자와 단위를 시각적으로 분리한다: `약`은 `600 14px` muted, `990`은 `700 30px` primary, `/ 1,230 kcal`은 `500 14px` muted.
- 긴 음식 요약은 `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`로 한 줄로 자른다.

---

## 4. Layout, iOS Shell & Expandable Sheet

### 공식 iOS 모바일 프레임 (`390 × 844`, 확정)

- `.phone`: `width: 390px`, `height: 844px`, `border-radius: 52px` (`max-width: 439px` 실제 모바일 브라우저에서는 `border-radius: 0`, `width: 100%`).
- **상태바 (`.status-bar`)**: `top: 0`, `height: 54px`. 중앙 `Dynamic Island`(`120 × 34px`, `top: 11px`), 왼쪽 시간, 오른쪽 신호·Wi-Fi·배터리.
- **헤더 (`.home-header`)**: `top: 54px`, `height: 44px`, `padding: 0 16px 0 20px`. 왼쪽 날짜, 오른쪽 원형 글라스 프로필 버튼(`44 × 44px`).
- **하단 떠 있는 탭바 영역 (`.bottom-nav-wrap`)**: `bottom: 0`, `height: 94px` (`padding: 12px 20px 22px`).
  - `.bottom-nav`: `height: 60px`, `border-radius: 999px`, `padding: 4px`. 순백 무테두리.
  - `.home-indicator`: `136 × 5px`, `bottom: 8px`, 중앙 정렬.

### 홈 화면 2상태 구조 (확정)

시트는 화면 좌우 `12px` 띄우고(`width: 366px`), 하단 탭바 위 `10px`(`bottom: 92px`)에 floating rounded card(`border-radius: 30px`)로 자리한다.

| 상태 | 무대 (`.stage`) | 오브 (`.orb-wrap`) | 말풍선 (`.stage-bubble`) | 시트 (`.expand-sheet`) | 시트 안에 보이는 것 |
| --- | --- | --- | --- | --- | --- |
| **기본 · 요약** | `top: 98px`, **`height: 430px`** | **`148 × 148px`** | 보임 (`margin-bottom: 24px`) | **`height: 212px`** | 손잡이, `약 990 / 1,230 kcal`, `자세히 ⌃`, 연속 게이지, 탄·단·지 한 줄 요약, 현재 시간대 끼니 1줄(`저녁 +`) |
| **확장 · 상세** | `top: 98px`, **`height: 150px`** | **`82 × 82px`** (정원 유지) | 숨김 (`opacity: 0; height: 0`) | **`height: 504px`** | 손잡이, `약 990 / 1,230 kcal`, `접기 ⌄`, 목표 범위, 연속 게이지, 3열 오픈 탄단지, `식사·물·운동` 탭, 끼니 4줄 전체 |

- `s01-preview/`에서는 JavaScript 없이 `<input type="checkbox" class="sheet-toggle">` + `<label for="sheet-toggle-*">`로 손잡이 및 `자세히 / 접기` 클릭 시 시트가 부드럽게 열리고 닫힌다.
- 실제 앱(React/TS)에서는 터치 드래그(위/아래 스와이프)와 클릭 모두 지원하고, 기기 `prefers-reduced-motion`을 따른다.

### 보조 시트 규격 (와이어)

| 시트 | 높이 | 좌우 여백 | 용도 |
| --- | --- | --- | --- |
| 기본 입력 시트 | `560px` | `20px` | 식사 기록(`LG-01`), 양 정하기(`LG-05`), 기록 고치기(`LG-04`), 오늘 숫자(`HM-02`) |
| 전체 높이 시트 | `797px` | `20px` | 음식 찾기·영양성분 직접 적기(`LG-02`) |
| 낮은 시트 | `300px` | `20px` | 운동 시간 고르기(`LG-03`) |

### `z-index` 레이어 계층

| 레이어 | 토큰 (표준안) | 값 | 실제 구현 (`s01-preview`) |
| --- | --- | --- | --- |
| 캐릭터 무대 | `--layer-stage` | `5` | `.stage` (`z-index: 5`) |
| 확장 시트 | `--layer-sheet` | `10` | `.expand-sheet` (`z-index: 10`) |
| 헤더 | `--layer-header` | `14` | `.home-header` (`z-index: 14`) |
| 상단 상태바 | `--layer-status` | `15` | `.status-bar` (`z-index: 15`) |
| 하단 탭바 | `--layer-nav` | `20` | `.bottom-nav-wrap` (`z-index: 20`) |
| 보조 모달 딤 막 🆕 | `--layer-overlay` | `30` | MVP 보조 시트용 |
| 보조 모달 시트 🆕 | `--layer-modal` | `40` | MVP 보조 시트용 |
| 알림 막대(Toast) 🆕 | `--layer-toast` | `50` | 실행 취소 막대용 |

---

## 5. Spacing, Radius, Shadow & Motion

### 간격 (확정)

| 토큰 (표준안) | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--space-4` | `4px` | 탭바 안쪽 패딩, 미세 간격 |
| `--space-8` | `8px` | 게이지·캡션 사이, 요소 사이 |
| `--space-12` | `12px` | 끼니 줄 좌우 요소 간격, 시트 좌우 바깥 여백, 하단 탭바 위 여백 |
| `--space-16` | `16px` | 헤더 오른쪽, 세그먼트 탭 바 내부 |
| `--space-20` | `20px` | 헤더 왼쪽, 요약 시트 안쪽 좌우 여백, 하단 탭바 좌우 바깥 여백 |
| `--space-24` | `24px` | 말풍선-오브 사이(기본), 영양성분 표 2열 간격 |

### 모서리 (확정)

| 토큰 (표준안) | 현재 변수 | 값 | 쓰는 곳 |
| --- | --- | --- | --- |
| `--radius-sm` | `--r-sm` | `12px` | 끼니 줄 클릭 영역 |
| `--radius-btn` | `--r-btn` | `14px` | `+` 버튼, 세그먼트 선택 알약 |
| `--radius-tab` | `--r-tab` | `16px` | 세그먼트 탭 홈(`식사·물·운동`) |
| `--radius-sheet` | `--r-sheet` | `30px` | 확장 하단 시트 |
| `--radius-phone` | `--r-phone` | `52px` | 데스크톱 미리보기 iOS 프레임 |
| `--radius-full` | `--r-full` | `999px` | 탭바, Dynamic Island, 말풍선, 오브, 게이지, 알약 버튼, 아이콘 원 |

### 그림자 & 유리 흐림 (확정)

| 토큰 (표준안) | 현재 변수 | 값 | 쓰는 곳 |
| --- | --- | --- | --- |
| `--shadow-sheet` | `--sheet-shadow` | `0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05)` | 확장 하단 시트 |
| `--shadow-tabbar` | `--tabbar-shadow` | `0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)` | 순백 떠 있는 하단 탭바 |
| `--shadow-accent-glow` | `--accent-glow` | `0 8px 20px -5px rgba(29, 78, 216, 0.45)` | 강조 `+` 버튼, 주요 블루 버튼 |
| `--shadow-bubble` | 인라인 값 | `0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF` | 캐릭터 말풍선 |
| `--glass-blur` | `--glass-blur` | `blur(24px) saturate(150%)` | 시트·말풍선·헤더 프로필 버튼 |

### 움직임 & 접근성 (확정)

| 토큰 (표준안) | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--motion-sheet` | `0.42s cubic-bezier(0.22, 1, 0.36, 1)` | 시트 확장·축소, 오브 크기 전환 |
| `--motion-press` | `0.14s cubic-bezier(0.22, 1, 0.36, 1)` | 버튼 눌림(`scale(0.93 ~ 0.95)`) |
| `orb-float` / `orb-breathe` | `4.2s ease-in-out infinite` | 발광 오브 부유 및 광채 호흡 |

- `@media (prefers-reduced-motion: reduce)`에서는 `--motion-sheet`, `--motion-press`를 `0s`로 두고 오브 애니메이션(`orb-aura`, `orb-sphere`)을 정지한다.
- 모든 키보드 포커스 요소에 `outline: 2px solid var(--color-ink-primary); outline-offset: 2px;`를 제공한다. 시트 손잡이는 내부 `.sheet-handle-pill`에만 `outline-offset: 4px`를 그려 상단 전체가 네모로 둘러싸이지 않게 한다.

---

## 6. Reusable Components

`s01-preview/`에 구현된 컴포넌트 10종과, 앞으로 이어질 MVP 보조 화면에서 같은 언어로 확장할 컴포넌트 3종(🆕)을 정리했다.

| 컴포넌트 | 구현 클래스 (`s01-preview`) | 크기 / 핵심 구조 | 상태 · 변형 | 사용 토큰 |
| --- | --- | --- | --- | --- |
| **1. `IosStatusBar`** | `.status-bar` | `390 × 54px`. 시간 + `Dynamic Island`(`120×34`) + 신호·Wi-Fi·배터리 | 고정(`aria-hidden`) | `--type-ios-time`, `--color-ink-primary` |
| **2. `HomeHeader`** | `.home-header`, `.icon-btn-glass` | `390 × 44px`. 날짜(`h2`) + 원형 유리 프로필 버튼(`44×44`) | 기본 / 눌림(`scale 0.94`) | `--type-title`, `--glass-blur` |
| **3. `CompanionStage` & `CompanionOrb`** | `.stage`, `.stage-bubble`, `.orb-wrap`, `.orb-aura`, `.orb-sphere`, `.stage-name` | 기본 `430px`(오브 `148×148`) / 확장 `150px`(오브 `82×82`). **`flex: none; aspect-ratio: 1/1;`, `.orb-sphere`는 `position: absolute; inset: 0;`** 로 어떤 높이에서도 정원을 유지 | 기본(말풍선 표시) / 확장(말풍선 숨김, 오브 축소) | `--orb-*`, `--motion-sheet` |
| **4. `ExpandableSheet`** | `.expand-sheet`, `.sheet-handle-btn`, `.sheet-action-label`, `.sheet-summary`, `.sheet-detail` | `bottom: 92px`, 좌우 `12px`, `radius: 30px`. **손잡이 `<label>`은 `height: 44px`(`padding: 11px 0 28.5px; margin-bottom: -16px`)** 로 44px 터치 보장 | 요약(`212px`) / 상세(`504px`) | `--surface-sheet`, `--shadow-sheet`, `--motion-sheet` |
| **5. `KcalReadout` & `SmoothGauge`** | `.sheet-top-row`, `.kcal-readout`, `.smooth-gauge` | 숫자 `30px` + `약` `14px` + 목표 `14px`. 게이지 `9px` 연속 트랙 + 목표 범위 띠(`--zone-start`, `--zone-width`, 양옆 `1.5px` 흰 경계선) | 빈(`0%`) / 진행(`58.7%`) / 범위 넘음(막대 끝 멈춤, 색 고정) | `--type-hero`, `--color-gauge-track`, `--color-gauge-zone`, `--color-accent-aqua`, `--color-accent-solid` |
| **6. `MacroStrip`** | `.macro-strip`, `.macro-col`, `.macro-bar` | 3열 균등 오픈 그리드. **개별 박스 없음**, 세로 `hairline`으로만 구분. 각 열: 라벨 `13px` → `146/154g` (`tabular-nums`) → `4px` 단색 바 | `0%` ~ `100%` | `--surface-hairline`, `--color-accent-solid`, `--color-gauge-track` |
| **7. `SegmentedTabs`** | `.log-tabs`, `.log-tab` | 홈(`--surface-groove`, `padding: 2px`, `radius: 16px`), 각 버튼 `height: 44px`, `radius: 14px` | 미선택(muted) / 선택(순백 `#FFFFFF` 알약 + `#1D4ED8` 굵기 `700`) | `--surface-groove`, `--color-accent-solid` |
| **8. `MealRow` & `MealIcon`** | `.meal-list`, `.meal-row`, `.meal-icon`, `.meal-body` | 줄 높이 `58px`(요약 `60px`), 줄 사이 `hairline`. 아이콘 원 `34×34` + `18×18` 선형 아이콘(`1.7px`) | 빈 끼니(이름+`+`만) / 기록 있음(`›`+요약+칼로리) / 현재 끼니(파랑 아이콘 원 + 강조 `+`) | `--surface-hairline`, `--color-accent-soft`, `--color-accent-solid` |
| **9. `PlusButton`** | `.plus-btn`, `.plus-btn--accent` | `44 × 44px`, `radius: 14px`, 중앙 `+` `18×18`(`stroke-width: 2.1`) | 기본(연회색 투명 버튼) / 강조(블루 그라데이션 + 글로우) / 눌림(`scale 0.93`) | `--color-accent-top`, `--color-accent-solid`, `--shadow-accent-glow` |
| **10. `FloatingBottomNav`** | `.bottom-nav-wrap`, `.bottom-nav`, `.nav-item`, `.home-indicator` | 순백 무테두리 알약 `height: 60px`, `padding: 4px`, 각 탭 `height: 52px`. 아래 `Home Indicator`(`136×5px`) | 비선택(`#475569`) / 선택(`#E8F2FF` 바탕 + `#1D4ED8` 굵기 `700`, `홈` 채움형) | `--surface-tabbar`, `--shadow-tabbar`, `--color-accent-soft`, `--color-accent-solid` |
| **11. `PrimaryButton` 🆕** | (향후 구현) | 높이 `52px`, 너비 전체, `radius: 16px`. **큰 글자 버튼은 `#2563EB → #1D4ED8` 사용**(흰 글자 대비 `5.2:1+`) | 기본 / 눌림(`scale 0.97`) / 저장 중 | `--color-accent-royal`, `--color-accent-solid`, `--shadow-accent-glow` |
| **12. `FormField` & `NutritionTable` 🆕** | (향후 구현) | 검색·입력창 `height: 48px`, `radius: 14px`, `hairline` 테두리. 영양성분 2열 오픈 표(`gap: 24px`, 줄 높이 `28px`, `tabular-nums`, 모르는 값은 `정보 없음`) | 기본 / 포커스(`#1D4ED8` `2px`) | `--surface-hairline`, `--color-accent-solid`, `--color-ink-muted` |
| **13. `UndoToast` 🆕** | (향후 구현) | `350 × 52px`, 하단 탭바 위 `12px`, `radius: 16px`, 바탕 `#0B132B` + 흰 글자 + `실행 취소` `#7CD0FF` | 5초 표시 후 사라짐 | `--color-ink-primary`, `--color-toast-action` |

### 재사용 가능한 HTML 패턴 예시

```html
<!-- 1. 연속 게이지 (목표 범위 띠 + 양옆 흰 경계선) -->
<div class="smooth-gauge" role="progressbar" aria-label="오늘 칼로리"
     aria-valuenow="990" aria-valuemin="0" aria-valuemax="1688">
  <span class="smooth-gauge__zone" style="--zone-start: 71.1%; --zone-width: 8.9%;"></span>
  <span class="smooth-gauge__fill" style="--fill: 58.7%;"></span>
  <span class="smooth-gauge__marks" style="--zone-start: 71.1%; --zone-width: 8.9%;"></span>
</div>

<!-- 2. 강조 + 버튼 (지금 시간대 빈 끼니) -->
<button type="button" class="plus-btn plus-btn--accent" aria-label="저녁에 음식 담기">
  <svg aria-hidden="true"><use href="#i-plus"/></svg>
</button>
```

---

## 7. Icon & Character Guidelines

### 아이콘 규칙 (확정)

- 모든 아이콘은 HTML 상단 `<svg class="svg-sprite" aria-hidden="true">` 안의 `<symbol>`로 한 번만 정의하고 `<use href="#id"/>`로 재사용한다.
- 스타일: **`fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round;`**
  - `+` 아이콘만 `stroke-width: 2.1`
  - 하단 탭 활성 아이콘(`홈`)만 단색 채움형으로 구분
- 끼니 아이콘 매핑 (음식 그림 금지):
  - 아침 `#i-breakfast`: 수평선 위 반원 해(일출)
  - 점심 `#i-lunch`: 정원 해와 짧은 빛선
  - 저녁 `#i-dinner`: 초승달
  - 간식 `#i-snack`: 4각 반짝임 별
- 접근성: 장식 아이콘은 `aria-hidden="true"`, 아이콘만 있는 버튼은 반드시 `aria-label`을 적는다(예: `저녁에 음식 담기`).

### 캐릭터 규칙 (임시 → 추후 교체)

- 현재 `s01-preview/`의 발광 퍼리윙클-블루 오브(`#i-orb-sparkle` 포함)는 **캐릭터 확정 전 임시 빈 화면**이다.
- 추후 캐릭터를 확정하면 `character/` 폴더의 SVG만 교체해 기본 `148×148px` / 확장 `82×82px` 무대에 그대로 올린다.
- 먹은 양·칼로리·목표 달성에 따라 캐릭터 표정이나 색이 바뀌지 않는다.

---

## 8. 재사용 가능한 디자인 토큰 (`tokens.css` 표준안)

향후 앱(React + TypeScript + Vite)의 `tokens.css`에 그대로 옮겨 쓸 표준 토큰 블록이다. 현재 `s01-preview/style.css`의 실제 구현값과 1:1로 일치한다.

```css
:root {
  /* 1. Nature 멀티스톱 배경 */
  --color-bg-page: #E6EFFA;
  --color-nature-ice: #F3F8FF;
  --color-nature-mint: #BCEEE4;
  --color-nature-aqua: #6ED1F0;
  --color-nature-azure: #5C9BF6;
  --color-nature-blue: #467AF0;
  --color-nature-lavender: #C6B9FA;

  /* 2. 글자 색 (4.5:1 이상) */
  --color-ink-primary: #0B132B;
  --color-ink-secondary: #1E293B;
  --color-ink-muted: #475569;
  --color-ink-on-accent: #FFFFFF;

  /* 3. 통일 블루 포인트 & 게이지 */
  --color-accent-aqua: #4BC0E8;
  --color-accent-top: #3B82F6;       /* 아이콘 전용 그라데이션 시작색 */
  --color-accent-royal: #2563EB;     /* 🆕 글자 있는 강조 버튼 시작색 (5.2:1) */
  --color-accent-solid: #1D4ED8;     /* 글자·아이콘·막대 기본 강조 (6.7:1) */
  --color-accent-soft: #E8F2FF;
  --color-accent-soft-alpha: rgba(29, 78, 216, 0.10);
  --color-accent-border: rgba(29, 78, 216, 0.18);
  --color-gauge-track: rgba(15, 23, 42, 0.08);
  --color-gauge-zone: rgba(29, 78, 216, 0.16);
  --color-toast-action: #7CD0FF;     /* 🆕 */

  /* 4. 표면 & 선 */
  --surface-sheet: rgba(255, 255, 255, 0.94);
  --surface-sheet-border: rgba(255, 255, 255, 0.98);
  --surface-tabbar: #FFFFFF;
  --surface-bubble: rgba(255, 255, 255, 0.86);
  --surface-hairline: rgba(15, 23, 42, 0.075);
  --surface-groove: rgba(15, 23, 42, 0.055);
  --surface-icon-chip: rgba(15, 23, 42, 0.045);
  --surface-overlay: rgba(11, 19, 43, 0.25); /* 🆕 */

  /* 5. 합성 그라데이션 & 유리 */
  --gradient-accent: linear-gradient(145deg, var(--color-accent-top) 0%, var(--color-accent-solid) 100%);
  --gradient-accent-text: linear-gradient(145deg, var(--color-accent-royal) 0%, var(--color-accent-solid) 100%); /* 🆕 */
  --gradient-gauge: linear-gradient(90deg, var(--color-accent-aqua) 0%, var(--color-accent-solid) 100%);
  --glass-blur: blur(24px) saturate(150%);

  /* 6. 타이포그래피 (Pretendard 단일 체계) */
  --font-ui: "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  --type-hero: 700 30px/34px var(--font-ui);
  --type-title: 600 17px/22px var(--font-ui);
  --type-ios-time: 600 16px/20px var(--font-ui);
  --type-name: 600 15px/20px var(--font-ui);
  --type-body: 500 14px/20px var(--font-ui);
  --type-caption: 400 13px/18px var(--font-ui);
  --type-label: 600 13px/18px var(--font-ui);
  --type-tab: 500 12px/14px var(--font-ui);

  /* 7. 간격 & 크기 */
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --size-tap: 44px;
  --size-meal-icon: 34px;
  --size-meal-row: 58px;
  --size-gauge: 9px;
  --size-gauge-sm: 4px;
  --size-orb-lg: 148px;
  --size-orb-sm: 82px;
  --size-sheet-collapsed: 212px;
  --size-sheet-expanded: 504px;
  --size-sheet-side: 12px;
  --size-sheet-bottom: 92px;

  /* 8. iOS 규격 */
  --ios-phone-w: 390px;
  --ios-phone-h: 844px;
  --ios-island-w: 120px;
  --ios-island-h: 34px;
  --ios-island-top: 11px;
  --ios-tabbar-h: 60px;
  --ios-tabbar-side: 20px;
  --ios-tabbar-bottom: 22px;
  --ios-indicator-w: 136px;
  --ios-indicator-h: 5px;
  --ios-indicator-bottom: 8px;

  /* 9. 모서리 */
  --radius-sm: 12px;
  --radius-btn: 14px;
  --radius-tab: 16px;
  --radius-sheet: 30px;
  --radius-phone: 52px;
  --radius-full: 999px;

  /* 10. 그림자 */
  --shadow-sheet: 0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05);
  --shadow-tabbar: 0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04);
  --shadow-accent-glow: 0 8px 20px -5px rgba(29, 78, 216, 0.45);
  --shadow-bubble: 0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF;

  /* 11. 모션 & 아이콘 & 레이어 */
  --icon-stroke: 1.7;
  --motion-sheet: 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  --motion-press: 0.14s cubic-bezier(0.22, 1, 0.36, 1);
  --layer-stage: 5;
  --layer-sheet: 10;
  --layer-header: 14;
  --layer-status: 15;
  --layer-nav: 20;
  --layer-overlay: 30; /* 🆕 */
  --layer-modal: 40;   /* 🆕 */
  --layer-toast: 50;   /* 🆕 */
}
```

> **주의:** `s01-preview/style.css`는 현재 화면을 건드리지 않기 위해 기존 변수명(`--ink-primary`, `--r-sheet`, `--sheet-bg` 등)을 그대로 두고 있다. 나중에 실제 앱 코드(`tokens.css`)를 만들 때 위 표준 이름으로 일괄 적용한다.

---

## 9. 기준 문서와의 차이점 및 남은 결정 사항

이 작업에서는 기준 문서(`PRD.md`, `structure.md`, `reference.md`, `wireframe.html`)를 수정하지 않았다. 실제 앱을 구현하기 전에 수호와 아래 항목을 확인해야 한다.

| 항목 | 기존 기준 문서 | 현재 확정 시안 (`s01-preview/` · 본 문서) | 필요한 조치 |
| --- | --- | --- | --- |
| 홈 끼니 4칸 노출 | `structure.md`: 아침·점심·저녁·간식 4칸이 스크롤 없이 항상 보임 | 기본 요약 시트에는 현재 끼니 1줄만 보이고, 위로 올리면 4칸 모두 보임 | 수호 승인 시 `structure.md` 수정 |
| 브랜드 색 · 글꼴 | `PRD.md` 10장: 무채색 + 살구/하늘/연두 3색, Pretendard 700 | Nature 블루 그라데이션 + 파랑 단일 통일, `Pretendard` 단일 체계 | 수호 승인 시 `PRD.md` 10장 정리 |
| 캐릭터 생김새 | `PRD.md`·`structure.md`: 미정(회색 임시 캐릭터) | 발광 퍼리윙클-블루 3D 오브(임시 빈 화면) | 최종 캐릭터 확정 후 `character/` 폴더에만 반영 |
| 물·운동 탭 색 | `PRD.md` 10장: 물 파랑 / 운동 초록 구분 | 홈은 파랑 단일 통일, 탭 전환 시 색 구분 여부는 미결정 | 추후 물·운동 화면 시안에서 확정 |
| `s01-preview/` 코드 정리 | 현재 `style.css` 내 단축 변수명 사용 | 8장 표준 `tokens.css` 구조 정의 완료 | 다음 코드 리팩토링/앱 생성 단계에서 분리 적용 |
