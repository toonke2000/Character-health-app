# 디자인 규칙 — 캐릭터 헬스케어 앱

**2026-12-29 3차 개정. 지금의 기준은 `prototype/`이다.** 제품 방향은 '기능이 핵심인 스마트 식단·체중관리 비서 + 가벼운 생명감'이고, 컴패니언은 A안 소프트 블루 오브(이름 미정)다. 2차 개정에서 이번에 바뀐 것은 바로 아래 표에 모았다.

| 항목 | 2차 개정 (12-24) | 지금 기준 (12-29, `prototype/`) |
| --- | --- | --- |
| 컴패니언 | 라벤더·퍼리윙클 발광 오브, 얼굴 없음 | **A안 소프트 블루 오브**: 중심 `#0E72FF` → 외곽 `#9BE7FF`, 순백 평면 눈, 먹을 때만 D형 미소 |
| 오브 크기 | 148 / 128 / 82 / 62 / 40 | **180 / 154 / 96 / 68 / 40** |
| 이름표 | 임시 이름 + 날수 | **`N일째 함께`만** |
| 칼로리 게이지 | 넘어도 파랑 | **목표 범위의 위쪽 이하 파랑, 초과 시에만 코랄→로즈** |
| 탄단지 막대 | 넘어도 파랑 | **영양소마다 목표 이하 파랑, 초과 시 앰버** |
| 음식 줄 | `+`는 바로 담기, 이름은 상세 | **줄 어디를 눌러도 `LG-05` 상세가 먼저 열림** |
| 숫자 상승 | 다 먹은 뒤 | **먹는 1.6초 동안 함께** |
| 하단 탭·말투 | `캐릭터` 탭, 말풍선 반말 | **`목표` 탭(과녁 아이콘), 모두 해요체** |
| 휴대폰 크기 | `390 × 844` 고정 | **실제 화면의 폭과 높이에 맞춤** (4장) |
| `LG-05` 버튼 | 처음 담기·다시 담기 모두 `목록에 담기` | **이미 담은 음식은 `이 양으로 바꾸기`** |
| 준비 중 알림 | 규칙 없음 | **화면 정가운데 `NoticeToast`** |
| `LG-02`·`LG-04` | 정적 화면 | **실제로 동작** (이름 그대로 기록, 무게·영양성분 적기, 고치기·삭제 + 5초 실행 취소) |

### 2026-12-30에 바뀐 것

| 항목 | 12-29 | 지금 기준 (12-30, `prototype/`) |
| --- | --- | --- |
| 접힌 홈 시트 | `212px`, 끼니 1줄 | **`332px`, 끼니 4줄** (짧은 화면 `316`, 긴 화면 `364`, 목표가 없으면 19px 낮음) |
| 끼니 줄의 숫자 | 칼로리만 | **칼로리 + 작은 탄·단·지** (`--type-meal-macro`) |
| 날짜 | 글자만 | **날짜 버튼 ▾, `오늘로`, 옆으로 밀기, 월간 달력** |
| 짧은 화면의 말풍선 | 오브 위 | 높이 `759` 이하에서 **오브 오른쪽** |
| 온보딩 질문 화면의 오브 | 시트 위 가운데 | **시트 뒤 왼쪽에 걸침**, 말풍선은 오른쪽 |
| 오브 반응 | 먹기만 | **시선 따라가기, 통통·끄덕·눈 깜빡임** (`character/motion.js`) |

아래는 2차 개정 때의 설명이다. 2026-12-24 2차 개정. 수호가 확정·개선한 **전체 25개 화면(`archive/wireframe-design/` · `tokens.css` · `character/orb.css` · `style.css` · `index.html`)**과 홈 인터랙션 기준 시안(`archive/s01-preview/`)을 실제로 분석해, 기존 `design.md`(1차 개정, S01 홈만 구현 상태)와 달라진 부분을 모두 반영했다.

콘셉트는 **‘맑은 자연광 블루 위의 깨끗한 화이트 확장 시트’**다.

> **3차 개정 원칙:** 화면 파일은 하나도 바꾸지 않고, `prototype/`의 실제 값에 문서를 맞췄다. `archive/wireframe-design/`과 `archive/s01-preview/`는 예전 시안이라 지금과 다를 수 있다.

## 이 문서를 읽는 법

**디자인 토큰**은 색·글자·간격·모서리·그림자에 붙인 표준 이름이다. 브랜드 톤은 **`prototype/tokens.css` (164개 변수)**, 컴패니언은 **`prototype/character/` 폴더(`character.js`, `orb.css`, `motion.js`)**에 있다.

| 표시 | 뜻 |
| --- | --- |
| **확정** | 수호가 정한 규칙, `AGENTS.md` 필수 규칙, 지금 `prototype/`의 값 |
| **와이어** | `wireframe.html`·`structure.md`에서 이어받은 화면 흐름·규격 |
| **실구현 제안** | `archive/wireframe-design/` 25화면에 실제 코드로 구현·검증했으나, 기준 문서(`wireframe.html`·`structure.md`·`PRD.md`)에는 아직 반영하지 않은 항목 |

- 기준 화면은 **iOS `390 × 844`**, 단위는 `px`다.
- 개별 고화질 PNG 캡처는 `archive/wireframe-design/captures/`(25장), `archive/wireframe-captures/`(원본 22장)에 저장돼 있고, 최신 디자인 25장은 [피그잼 보드](https://www.figma.com/board/BFyL5yIXSujUFnbbZDUdfU)에도 6개 섹션으로 올라가 있다.

### 지난 기록: 1차 개정과 2차 개정(`archive/wireframe-design/`, 12-24)의 차이

> 당시 값을 그대로 남긴 기록이다. 지금 값은 이 문서 맨 위 표와 1~8장을 따른다.

| 항목 | 기존 `design.md` (1차 개정) | 실제 구현 (`archive/wireframe-design/`, 2026-12-24) | 상태 |
| --- | --- | --- | --- |
| **토큰·캐릭터 파일 분리** | `tokens.css`/`character/` 분리 *제안* | **`tokens.css`(105변수) + `character/orb.css`(10변수) 실구현 분리** | 확정 |
| **적용 범위** | S01 홈 2화면만 구현 (`LG-01`~`05`, `HM-02`는 문서 제안) | **전체 6섹션 25개 화면 실구현** (2-B 즐겨찾기 화면 신설) | 실구현 제안 |
| **신규 표면/레이어 토큰** | `--surface-tray: #F6F8FC` 단일 색, 키보드·버블 토큰 없음 | `--surface-tray: #E6F0FF`, `--surface-tray-top: #EDF5FF`, `--surface-tray-border`, `--surface-nutrition-box`, `--surface-bubble-carb/protein/fat`, `--surface-keyboard/key/key-alt`, `--shadow-toast`, `--layer-peek: 35`, `--size-orb-md/xs/mini` 추가 | 실구현 제안 |
| **`LG-02` 풀 시트 높이** | `797px` (`wireframe.html` 기준) | **`790px`** (`54px` iOS 상태바 바로 아래에 맞닿도록 조정) | 실구현 제안 |
| **실행 취소 막대 + 무대** | 위치 규칙만 문서화 | 요약 위 **`bottom: 316px`**(`.stage--eating` `368px`), 확장 상단 **`top: 104px`**(`.stage--toast-compact` 가로형 `94px` + `486px` 컴팩트 시트) 실구현 | 실구현 제안 |
| **`LG-01` 음식 고르기** | `"음식 없이 먹었다고 기록하기"`, `최근 먹은 음식`, `담기`/`담음` 글자 버튼, `#F6F8FC` 단순 트레이 | **`"메뉴 없이 식사만 기록"`**, **`자주 먹는 음식` / `★ 즐겨찾기` 2단 알약 탭** + **`2-B` 화면**, **`44×44` 원형 `+`/`✓` 아이콘 버튼**, **연파랑 도킹 트레이(`.sheet-footer--tray`) + 개수 배지 + 흰 카드(`.picked-card`)** | 확정(수호 피드백 반영) |
| **`LG-05` 음식 상세·양 정하기** | 텍스트 단위 버튼·네모 스테퍼·단순 2열 표·`"이 양으로 담기"` | **인아웃 구조 Nature 블루 재해석**: 즐겨찾기 별표 토글, **3원 겹침 탄단지**, `kcal`+`영양소 상세 ›`/`영양성분 적기 ›`, 캡슐 단위 알약(`.unit-pill`), 캡슐 스테퍼(`.capsule-stepper`), 중립 8영양성분 박스(`.nutrition-detail-box`), **`"목록에 담기"`** (점수·경고색 배제) | 확정(수호 피드백 반영) |
| **물·운동 탭 내부** | "나중에 정해도 되는 것" | **물 탭(`200ml` 강조 + `100/350/500ml` + 최근 기록 줄), 운동 탭(2×2 선형 아이콘 카드 + `300px` `LG-03` + 최근 기록 줄)** 실구현 | 실구현 제안 |
| **SVG 아이콘 스프라이트** | 15종 (`archive/s01-preview/`) | **33종** (`#i-check`, `#i-star`, `#i-star-fill`, `#i-close`, `#i-back`, `#i-minus`, `#i-search`, `#i-camera`, `#i-trash`, `#i-bowl`, `#i-cup`, `#i-ex-walk/run/cycle` 등 추가) | 실구현 제안 |
| **보조 최소 글자 크기** | 본문 최소 `13px`(하단 탭 `12px`만 예외) | 일부 배지·라벨·표 보조 글자에 **`11px~12.5px`** 사용 확인 (3장 감사 표 참조) | 추후 확인 |

---

## 1. Design Principles

| 번호 | 원칙 | 화면에서 지키는 방법 |
| --- | --- | --- |
| 1 | **박스 안의 박스 금지** | 정보마다 흰 카드를 씌우지 않는다. 하나의 시트(`rgba(255,255,255,0.94)`) 안에서 **얇은 구분선(hairline)**으로만 나눈다 (예외: 담은 음식 도킹 트레이 안의 `.picked-card`는 상단 목록과의 시각 분리를 위해 순백 카드 사용) |
| 2 | **요약 먼저, 상세는 올렸을 때 (A안)** | 기본 화면에서는 무대(`322px`) 아래에 칼로리 요약과 네 끼니를 보여 준다. 위로 올리면 상세 영양·탭·`오늘 숫자 ›`가 열리고, 오브는 작아져(`96×96px`) 계속 보인다 |
| 3 | **배경은 맑은 자연광, 시트는 깨끗한 흰색** | 색과 그라데이션은 배경·게이지·강조 버튼·도킹 트레이·3원 탄단지의 연한 파스텔 틴트에만 쓴다. 숫자와 목록은 흰색/진남색으로 선명하게 유지한다 |
| 4 | **파랑 단일 포인트, 막대 색만 예외** | 버튼·글자·아이콘은 파랑과 진남색만 쓴다. 칼로리 게이지(목표 범위의 위쪽 초과)는 코랄→로즈, 탄단지 막대(목표 초과)는 앰버가 되지만 **막대 채움색에만** 쓴다. 경고 문구·경고 아이콘·다이어트 점수(`IN/OUT %`, `"다이어트에 좋아요"`)는 쓰지 않고, 컴패니언의 색·표정·말투도 바뀌지 않는다 |
| 5 | **단순한 기하학 선 아이콘** | 음식 그림·이모지형 아이콘을 쓰지 않는다. `1.7px` 단색 선형 아이콘과 심플한 원형 `+`/`✓` 아이콘으로 통일한다 |
| 6 | **접근성 & 교체 가능한 구조** | 모든 글자 대비 **4.5:1 이상**, 모든 누르는 영역 **44×44px 이상**. UI 톤은 `tokens.css`, 컴패니언의 색과 모습은 `character/` 폴더로 분리한다 |
| 7 | **기능이 먼저, 생명감은 가볍게** | 기록과 숫자는 또렷하고 빠르게, 컴패니언은 화면을 가리지 않는 작은 움직임으로만 살아 있게 한다 |

**쓰지 않는 것 (확정)**

- 목표 초과·부족·과다 표현, 경고 문구, 경고 아이콘, 슬픈 표정 (막대 채움색만 1장 4번의 예외를 따른다)
- 컴패니언의 반사광·광택·유리·유광 플라스틱·젤리·풍선·클레이 질감, 눈의 발광 블러
- 인아웃의 다이어트 점수(`7점`), `"다이어트에 좋아요"`, `"OUT 26% / IN 74%"`, 노랑·초록·빨강 평가 배지
- 빈 끼니 칸의 `미기록`·`0kcal`, 모르는 영양성분의 `0` 표기(`정보 없음`으로 표기)
- 이모지형 음식 그림 아이콘(계란후라이·냄비·도넛 등)
- 총 칼로리 게이지의 네모 눈금 분할선, 캐릭터를 감싸는 주황 반원 게이지
- 주황색 포인트 버튼 및 주황색 하단 활성 탭 (앰버는 탄단지 막대에만)

---

## 2. Color System

### Nature 멀티스톱 배경 (`prototype/tokens.css`, 확정)

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--color-bg-page` | `#E6EFFA` | 데스크톱 쇼케이스 바깥 배경 |
| `--color-nature-ice` | `#F3F8FF` | 모바일 상단 베이스 |
| `--color-nature-mint` | `#BCEEE4` | 하단 왼쪽 방사형 민트 광채 |
| `--color-nature-aqua` | `#6ED1F0` | 상단 왼쪽 방사형 아쿠아 광채 |
| `--color-nature-azure` | `#5C9BF6` | 하단 오른쪽 방사형 애저 광채 |
| `--color-nature-blue` | `#467AF0` | 깊은 블루 참조 토큰 |
| `--color-nature-lavender` | `#C6B9FA` | 상단 오른쪽 방사형 라벤더 광채 |

선형 베이스: `linear-gradient(180deg, #F3F8FF 0%, #DFEDFF 28%, #C4E3FC 58%, #BFD5FC 82%, #D5E4FF 100%)`

### 글자 색

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--color-ink-primary` | `#0B132B` | 날짜, 큰 칼로리 숫자, 끼니/음식 이름, 말풍선, Home Indicator, 토스트 바탕 |
| `--color-ink-secondary` | `#1E293B` | 캐릭터 이름표, 기본 아이콘, 보조 제목, 구역 이름 |
| `--color-ink-muted` | `#475569` | 목표 숫자, 단위, 요약, 비선택 탭, `정보 없음` |
| `--color-ink-on-accent` | `#FFFFFF` | 강조 `+`/`✓`·주요 버튼 글자, 배지 숫자, 토스트 글자 |

### 면과 선 (`tokens.css` 기준)

| 토큰 | 값 | 쓰는 곳 | 구분 |
| --- | --- | --- | --- |
| `--surface-sheet` | `rgba(255, 255, 255, 0.94)` | 홈 확장 시트, 보조 시트 | 확정 |
| `--surface-sheet-solid` | `#FFFFFF` | 보조 시트 고정 푸터 배경 | 실구현 제안 |
| `--surface-sheet-border` | `rgba(255, 255, 255, 0.98)` | 시트 `1px` 외곽 테두리 | 확정 |
| `--surface-tabbar` | `#FFFFFF` | 떠 있는 순백 무테두리 하단 탭바 | 확정 |
| `--surface-bubble` | `rgba(255, 255, 255, 0.88)` | 캐릭터 말풍선 | 확정 |
| `--surface-hairline` | `rgba(15, 23, 42, 0.075)` | 끼니·목록 줄 구분선, 탄단지 세로선, 표 구분선 | 확정 |
| `--surface-groove` | `rgba(15, 23, 42, 0.055)` | 세그먼트 탭(`.log-tabs`, `.list-tabs`, `.unit-pill`) 홈 배경 | 확정 |
| `--surface-icon-chip` | `rgba(15, 23, 42, 0.045)` | 기본 끼니 아이콘 원, 기본 `+` 버튼 바탕 | 확정 |
| `--surface-tray` | `#E6F0FF` | 담은 음식 도킹 트레이 하단 색 | 확정 |
| `--surface-tray-top` | `#EDF5FF` | 담은 음식 도킹 트레이 상단 그라데이션 시작색 | 확정 |
| `--surface-tray-border` | `rgba(29, 78, 216, 0.24)` | 도킹 트레이 `1.5px` 상단 강조 테두리 | 확정 |
| `--surface-nutrition-box` | `#F8FAFE` | `LG-05` 8영양성분 중립 박스 바탕 | 확정 |
| `--surface-bubble-carb` | `#EDF4FF` | `LG-05` 3원 탄단지 왼쪽 원(탄수화물) | 확정 |
| `--surface-bubble-protein` | `#DDF3FD` | `LG-05` 3원 탄단지 가운데 원(단백질) | 확정 |
| `--surface-bubble-fat` | `#EAE8FF` | `LG-05` 3원 탄단지 오른쪽 원(지방) | 확정 |
| `--surface-control` | `rgba(15, 23, 42, 0.22)` | 입력창·보조 버튼 테두리 | 실구현 제안 |
| `--surface-overlay` | `rgba(11, 19, 43, 0.24)` | 보조 시트 뒤 배경 어둡게 막기 | 실구현 제안 |
| `--surface-keyboard` / `--surface-key` / `--surface-key-alt` | `#E5E9F0` / `#FFFFFF` / `#CBD3E1` | 스타일화된 iOS 키보드 목업 전용 | 실구현 제안 |

### 통일 블루 포인트 & 게이지

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--color-accent-aqua` | `#4BC0E8` | 총 칼로리 게이지 시작색 |
| `--color-accent-top` | `#3B82F6` | 아이콘 전용 `+` 버튼 그라데이션 시작색 |
| `--color-accent-royal` | `#2563EB` | **글자 포함 큰 강조 버튼 그라데이션 시작색 (`5.2:1`)** |
| `--color-accent-solid` | `#1D4ED8` | 활성 탭·링크·탄단지 바·체크 원·배지·강조 버튼 끝색 (`6.7:1`) |
| `--color-accent-soft` | `#E8F2FF` | 활성 하단 탭(`홈`), `자세히/접기`, `LastMeal`, 선택 버튼 |
| `--color-accent-soft-alpha` | `rgba(29, 78, 216, 0.10)` | 포커스 링·누르는 곳 점선 표시 바탕 |
| `--color-accent-border` | `rgba(29, 78, 216, 0.18)` | 활성 요소·캡슐 스테퍼 옅은 테두리 |
| `--color-gauge-track` | `rgba(15, 23, 42, 0.08)` | 빈 게이지 트랙 |
| `--color-gauge-zone` | `rgba(29, 78, 216, 0.16)` | 목표 범위 띠 (목표 1,230이면 `1,200~1,350 kcal`) |
| `--color-gauge-over-start` | `#FF9E8C` | 칼로리 게이지 **목표 범위의 위쪽 초과** 시작색 (부드러운 코랄) |
| `--color-gauge-over-end` | `#DB4463` | 칼로리 게이지 **목표 범위의 위쪽 초과** 끝색 (로즈) |
| `--gradient-gauge-over` | 코랄 → 로즈 가로 그라데이션 | 위 두 색을 합친 게이지 채움 |
| `--color-macro-over` | `#E07A14` | 탄단지 막대가 **영양소별 목표를 초과**했을 때 (앰버) |
| `--color-toast-action` | `#7CD0FF` | 어두운 알림 막대(`#0B132B`) 위 `실행 취소` |

**막대 색 규칙 (확정)**

| 막대 | 파랑 | 바뀌는 색 |
| --- | --- | --- |
| 칼로리 게이지 | 목표 범위의 위쪽 이하 (목표 1,230이면 1,350kcal) | 위쪽 초과: 코랄 → 로즈 |
| 탄수화물 | 내 목표 이하 (예: 154g) | 내 목표 초과: 앰버 |
| 단백질 | 62g 이하 | 62g 초과: 앰버 |
| 지방 | 41g 이하 | 41g 초과: 앰버 |

- 색은 `0.3초` 동안 부드럽게 바뀐다. 홈 요약·확장·`HM-02`가 같은 규칙을 쓴다.
- 막대 옆 숫자와 목표를 항상 글자로 함께 보여 주고, 글자 색은 바꾸지 않는다.

### 컴패니언 전용 색 (`prototype/character/`에만 둔다)

| 부분 | 값 | 설명 |
| --- | --- | --- |
| 몸 중심 | `#0E72FF` | 진한 코발트 블루 |
| 몸 중간 | `#1484FF` → `#27A2FF` → `#52C4FF` → `#7AD9FF` | 바깥으로 갈수록 부드럽게 밝아진다 |
| 몸 외곽 | `#9BE7FF` | 맑은 스카이-시안 |
| 몸 아래쪽 | `#C8F2FF` (반투명) | 아래 외곽이 은은하게 밝아지는 보조 색. 반사광이 아니다 |
| 눈·미소 | `#FFFFFF` | 순백 평면. 발광 블러 없음 |
| 바닥 그림자 | `#289EFF` → `#56C2FF` (반투명) | 부드러운 스카이-시안 |
| 둘레 공기감 | `--char-aura-blue`, `--char-aura-cyan` | 아주 옅은 하늘빛 번짐 |

이 색들은 칼로리나 목표에 따라 바뀌지 않는다.

### 글자 명도 대비 실측표 (WCAG 4.5:1 기준, Python 실측)

| 글자 | 바탕 | 실측 대비 | 판정 |
| --- | --- | --- | --- |
| `#0B132B` | `#FFFFFF` (시트/탭바/카드) | **18.4 : 1** | 통과 |
| `#0B132B` | `#F8FAFE` (영양성분 박스) | **17.6 : 1** | 통과 |
| `#0B132B` | `#F1F5FB` (`+` 원형 아이콘 버튼) | **16.8 : 1** | 통과 |
| `#0B132B` | `#EDF5FF` (트레이 상단) | **16.7 : 1** | 통과 |
| `#0B132B` | `#EDF4FF` (탄수화물 원) | **16.6 : 1** | 통과 |
| `#0B132B` | `#EAE8FF` (지방 원) | **15.3 : 1** | 통과 |
| `#0B132B` | `#DFEDFF` (상단 하늘 배경) | **15.5 : 1** | 통과 |
| `#0B132B` | `#C4E3FC` (중단 하늘 배경) | **13.8 : 1** | 통과 |
| `#1E293B` | `#FFFFFF` (시트/탭바) | **14.6 : 1** | 통과 |
| `#7CD0FF` | `#0B132B` (토스트 `실행 취소`) | **10.8 : 1** | 통과 |
| `#475569` | `#FFFFFF` / `#F8FAFE` | **7.6 : 1 / 7.3 : 1** | 통과 |
| `#475569` | `#EDF4FF` / `#DDF3FD` / `#EAE8FF` (3원 라벨·`정보 없음`) | **6.9 / 6.6 / 6.3 : 1** | 통과 |
| `#FFFFFF` | `#1D4ED8` (강조 끝색 · `✓` 원 · 배지) | **6.7 : 1** | 통과 |
| `#1D4ED8` | `#F3F7FD` (캡슐 스테퍼 버튼) | **6.2 : 1** | 통과 |
| `#1D4ED8` | `#DDF3FD` (단백질 원 숫자) | **5.8 : 1** | 통과 |
| `#1D4ED8` | `#E6F0FF` (트레이 합계 kcal) | **5.8 : 1** | 통과 |
| `#FFFFFF` | `#2563EB` (큰 강조 버튼 시작색) | **5.2 : 1** | 통과 |
| `#FFFFFF` | `#3B82F6` (아이콘 전용 그라데이션 시작색) | **3.7 : 1** | 글자 미사용 |

---

## 3. Typography

단일 산세리프 체계 **`Pretendard`**를 쓴다. (`"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`)

| 토큰 | 굵기 / 크기 / 줄 높이 | 자간 | 쓰는 곳 |
| --- | --- | --- | --- |
| `--type-hero` | `700 / 30px / 34px` | `-0.03em` | 시트 상단 칼로리 숫자 (`990`) |
| `--type-intro` | `700 / 26px / 35px` | `-0.03em` | 시작 화면의 큰 문장 (2026-12-29) |
| `--type-screen` | `700 / 22px / 30px` | `-0.02em` | 온보딩·목표 화면의 제목 (2026-12-29) |
| `--type-title` | `600 / 17px / 22px` | `-0.02em` | 헤더 날짜, 보조 시트 제목 |
| `--type-button` | `600 / 16px / 22px` | `-0.01em` | 높이 `52px` 주요 버튼 (`기록하기`, `목록에 담기`, `저장하기`) |
| `--type-ios-time` | `600 / 16px / 20px` | `-0.01em` | iOS 상태바 시간 |
| `--type-name` | `600 / 15px / 20px` | `0` | 끼니 이름, 음식 이름, 운동 카드 |
| `--type-body` | `500 / 14px / 20px` | `0` | 세그먼트 탭, 목표 kcal, 입력창, 토스트 |
| `--type-caption` | `400 / 13px / 18px` | `0` | 목표 범위, 영양소 이름/단위, 요약, 말풍선·이름표(600) |
| `--type-label` | `600 / 13px / 18px` | `0` | `자세히/접기`, `오늘 숫자`, 끼니 kcal, 구역 이름 |
| `--type-meal-macro` | `500 / 11.5px / 15px` | `0` | 끼니 줄의 탄·단·지 (2026-12-30) |
| `--type-tab` | `500 / 12px / 14px` (선택 `700`) | `0` | 하단 탭 라벨만 예외 |

- 모든 숫자는 `font-variant-numeric: tabular-nums`(`.tabular`), 긴 음식 이름은 한 줄 말줄임(`ellipsis`).

### 코드 감사: `13px` 미만 보조 글자 현황 (추후 통일 여부 확인 필요)

`tokens.css`의 `13px` 미만 글자 토큰은 `--type-tab`과 `--type-meal-macro`(대비 `7.4:1`)뿐이고, `style.css`와 `orb.css`에 공간 제약을 고려한 보조 글자 11곳이 있다.

| 파일 · 클래스 | 현재 크기 | 비고 |
| --- | --- | --- |
| `orb.css` `.orb-prop`, `.orb-state-pill` | `11px` | `빈 그릇` 미니 배지 (`.orb-state-pill`은 지금 쓰지 않음) |
| `style.css` `.btn-square span` | `11px` | `52×52` 정사각 아이콘 버튼(`사진`, `삭제`) 하단 라벨 |
| `style.css` `.macro-bubble__label` | `11.5px` | `84×84` 원형 안 `탄수화물`/`단백질`/`지방` 라벨 |
| `style.css` `.picked-badge`, `.macro-bubble__val--unknown` | `12px` | 배지 숫자(`1`, `2`), `정보 없음` |
| `style.css` `.food-copy small`, `.hint-text--detail`, `.nutrition-detail-box .nutrition-table p` | `12.5px` | `LG-01`·`LG-05` `560px` 시트 내부 보조 표·기준량 |

> 쇼케이스 바깥 UI(`.flow-section-num`, `.screen-id`)의 `12px`는 앱 화면 밖 요소다. 실제 앱 구현 시 `11~12.5px` 보조 글자를 `13px`로 올릴지(또는 배지 예외로 둘지) 수호 결정이 필요하다.

---

## 4. Layout, iOS Shell, Sheet Coordinates & Responsive

### 공식 iOS 프레임 (`390 × 844`, 확정)

- `.phone`: `390 × 844px`, `border-radius: 52px`. 폭 `480px` 이하 휴대폰에서는 모서리와 그림자를 없애고 실제 화면 크기로 채운다(아래 "휴대폰 화면 크기 맞춤").
- **상태바**: `top: 0`, `height: 54px`. 중앙 `Dynamic Island`(`120 × 34`, `top: 11px`).
- **헤더**: `top: 54px`, `height: 44px`, `padding: 0 16px 0 20px`. 왼쪽 날짜 버튼(`h: 44`, `▾`), 지난 날짜에서만 `오늘로`(보이는 알약 `32px`, 누르는 영역 `44px`), 오른쪽 유리 프로필 버튼(`44×44`).
- **하단 탭바 영역**: `bottom: 0`, `height: 94px`, 순백 무테두리 알약 `60px`, 아래 `Home Indicator`(`136×5`, `bottom: 8px`).

### 홈 4상태 좌표 (`HM-01`, `prototype/` 기준)

| 상태 | 무대 (`.stage`) | 오브 (`.orb-wrap`) | 토스트 (`.undo-toast`) | 시트 (`.expand-sheet`, `bottom: 92px`) | 해당 프레임 |
| --- | --- | --- | --- | --- | --- |
| **기본 · 요약** | `top: 98`, `h: 322` (`.stage--home`) | `180×180` + 말풍선 + `N일째 함께` | 없음 | `h: 332px` | `1-A`, `6-A` |
| **먹는 중 + 토스트** | `top: 98`, `h: 258` (`.stage--toast-below`) | `154×154` + D형 미소 + 링·액션 배지 + 말풍선 | **`bottom: 436px`** (시트 위 `12px`) | `h: 332px` | `5` |
| **확장 · 상세** | `top: 98`, `h: 146` (`.stage--expanded`) | `96×96` (정원) + `N일째 함께` | 없음 | `h: 504px` | `1-B`, `6-B`, `7`, `10`, `12` |
| **펼친 채 기록 + 상단 토스트** | `top: 162`, `h: 94` (`.stage--toast-compact`, 가로 배치) | `68×68` + 액션 배지 + 가로 말풍선 | **`top: 104px`** (헤더 아래) | `h: 486px` (`.expand-sheet--compact`) | `11`, `14` |

접힌 시트 높이 = 숫자 부분 `132`(목표가 없으면 `113`) + 끼니 줄 `50 × 4`. 먹기가 끝나도 토스트가 보이는 동안에는 오브가 `154`이고, 토스트가 사라지면 `180`으로 돌아온다. 오른쪽 "해당 프레임"은 예전 시안 `archive/wireframe-design/`의 번호다.

### 보조 시트 규격 (`prototype/` 기준, `LG-03`은 준비 중)

| 화면 | 시트 클래스 / 높이 | 좌우 여백 | 캐릭터 처리 |
| --- | --- | --- | --- |
| `LG-01` 음식 고르기 / `LG-05` 음식 상세 / `LG-04` 고치기 / `HM-02` 오늘 숫자 | `.modal-sheet` / **`560px`** | `20px` (푸터 `18px`, 트레이 `16px`) | 시트 위 열린 하늘에 `96×96px` 오브 (`.stage--peek`, `z: 35`). 상태 배지는 쓰지 않는다 |
| `LG-02` 음식 찾기, 무게·영양성분 적기 | `.modal-sheet--full` / **`790px`** (`54px` 상태바 바로 아래) | `20px` | 제목 줄 왼쪽 `40×40px` 미니 오브 (`.orb-wrap--mini`, 움직임 없이 정면 고정) |
| `LG-03` 운동 시간 고르기 | `.modal-sheet--low` / **`300px`** | `20px` | `.stage--peek` `96×96px` 오브 유지 |
| 월간 달력 | `.modal-sheet--calendar` / **`454px`** (`178 + 46 × 6줄`) | `20px` | `.stage--calendar`. `96×96px` 오브가 달력 바로 위에 앉는다 |

### `z-index` 레이어 계층 (`tokens.css`)

`--layer-stage: 5` → `--layer-sheet: 10` → `--layer-header: 14` → `--layer-status: 15` → `--layer-nav: 20` → `--layer-overlay: 30` → `--layer-peek: 35` → `--layer-modal: 40` → `--layer-toast: 50`

### 휴대폰 화면 크기 맞춤 (`prototype/style.css`, 확정)

폭 `480px` 이하에서 `--ios-phone-w: 100%`, `--ios-phone-h: max(600px, 100dvh)`로 바뀐다. 아래에서 `H`는 `--ios-phone-h`다. `S`는 접힌 시트 높이로, `H`가 `759` 이하면 `316`, `760~899`면 `332`, `900` 이상이면 `364`다(목표가 없으면 각각 `19` 낮다). 모든 식은 `H = 844`일 때 위 표의 값과 같다.

| 항목 | 식 | `844` | `664` |
| --- | --- | --- | --- |
| 접힌 시트 `S` | 위 설명 | `332` | `316` |
| 무대 · 요약 | `H − 190 − S` | `322` | `158` |
| 무대 · 요약 + 토스트 | `H ≥ 844`: `H − 254 − S` / 그 아래: `H − 198 − S` (`top: 106`) | `258` | `150` |
| 무대 · 확장 | `max(98, H − 698)` | `146` | `98` |
| 무대 · 시트 위 | `max(70, H − 668)` | `176` | `70` |
| 무대 · 상단 토스트 | `H ≥ 844`: `max(94, H − 750)` / 그 아래: `max(98, H − 698)` (`top: 102`) | `94` | `98` |
| 확장 시트 | `min(504, H − 292)` | `504` | `372` |
| 확장 시트 + 상단 토스트 | `H ≥ 844`: `min(486, H − 358)` / 그 아래: 확장 시트 그대로 | `486` | `372` |
| `560px` 보조 시트 | `min(560, H − 178)` | `560` | `486` |
| `LG-02` 시트 | `H − 54` | `790` | `610` |
| 오브 `lg` | `H ≥ 760`: `clamp(64, H − 606, 180)` / 그 아래: `clamp(64, H − 528, 180)` | `180` | `136` |
| 오브 `md` | `clamp(56, H − 560, 154)` | `154` | `104` |
| 오브 `sm` | `clamp(68, H − 748, 96)` | `96` | `68` |

하단 탭바 `94`와 누르는 영역 `44`는 바꾸지 않는다. 토스트는 `H ≥ 844`에서 `bottom: S + 104`(접힌 홈) / `top: 104`(펼친 홈)이다.

**높이별 추가 규칙** (폭 `480px` 이하)

| 화면 높이 | 규칙 |
| --- | --- |
| `900` 이상 | 접힌 홈의 끼니 줄 `58` |
| `843` 이하 | 토스트를 날짜 줄 자리(`top: 50`)에 겹쳐 띄우고 시트는 움직이지 않는다. 5초 동안 날짜와 `오늘로`가 가려진다. 먹기가 끝나면 오브는 바로 `lg`로 돌아온다 |
| `795` 이하 | 확장 시트 안(`.sheet-detail`)을 밀어 볼 수 있다 |
| `767` 이하 | 보조 시트 위 오브의 이름표를 숨긴다. 온보딩 질문 화면의 오브는 `100`, 무대는 `82` |
| `759` 이하 | 접힌 홈의 끼니 줄 `46`. 말풍선과 이름표를 오브 오른쪽에 세로로 놓고, 말풍선 꼬리는 왼쪽을 향한다. 오브 크기를 지키기 위한 배치다 |
| `737` 이하 | 펼친 홈 이름표의 간격을 줄인다. 숫자 키보드가 열리면 탄단지 원 3개를 숨겨 양 입력칸을 보여 준다 |
| `660` 이하 | 보조 시트 `H − 104`, 시트 위 오브 숨김. 접힌 홈의 식사 아이콘 배지와 `빈 그릇` 숨김. 달력은 `454`를 지킨다 |
| `599` 이하 | 홈은 `600`을 지키고(살짝 밀어 봄), 보조 시트만 보이는 높이에 맞춘다(`100dvh − 54`) |

### 모바일 반응형 필수 규칙 (예전 시안 `archive/wireframe-design/`의 `390px` 붕괴 방지)

```css
@media (max-width: 439px) {
  .frames { flex-direction: column; align-items: stretch; overflow-x: visible; padding: 16px 0 24px; gap: 28px; }
  .frame-item { width: 100%; align-items: center; }
  .frame-head, .frame-note { width: 100%; max-width: var(--ios-phone-w); padding-inline: 16px; }
  .phone { width: 100%; max-width: var(--ios-phone-w); margin: 0 auto; border-radius: 0; box-shadow: none; }
}
```

---

## 5. Spacing, Radius, Shadow & Motion

- **간격**: `4 / 8 / 12 / 16 / 20 / 24 px`
- **모서리**: `sm 12` · `btn 14` · `tab 16` · `sheet 30` · `phone 52` · `full 999` (도킹 트레이 상단 `22px`)
- **그림자**:
  - `--shadow-sheet`: `0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05)`
  - `--shadow-tabbar`: `0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)`
  - `--shadow-accent-glow`: `0 8px 20px -5px rgba(29, 78, 216, 0.42)`
  - `--shadow-bubble`: `0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF`
  - `--shadow-toast`: `0 14px 30px -10px rgba(11, 19, 43, 0.36)`
  - 도킹 트레이 상향 그림자: `0 -10px 26px -14px rgba(29, 78, 216, 0.28)`
- **움직임 & 동작 줄이기**: 시트 전환 `0.42s`, 눌림 `0.14s`(`scale 0.93~0.97`), 막대 색 전환 `0.3s`, 먹기 `1.6s`, 날짜 전환 `0.28s`(민 방향에서 `28px` 들어옴). 오브 움직임은 7장에 있다. `@media (prefers-reduced-motion: reduce)`에서는 오브의 모든 움직임을 멈추고, 먹는 동작을 건너뛰어 숫자를 바로 바꾸며, 모든 `:active` 버튼에 `transform: none`을 적용한다.

---

## 6. Reusable Components (실제 구현 기준 전수 정리)

### 6-1. 홈 화면 공용 컴포넌트 (`HM-01`)

| 컴포넌트 | 클래스 | 크기 / 핵심 규칙 | 상태 · 변형 |
| --- | --- | --- | --- |
| `IosStatusBar` | `.status-bar` | `390×54`, Dynamic Island(`120×34`), 신호·Wi-Fi·배터리 | 고정(`aria-hidden`) |
| `HomeHeader` | `.home-header`, `.home-date-btn`, `.today-btn`, `.icon-btn-glass` | `390×44`, 날짜 버튼(`▾`) + `오늘로` + 유리 프로필 버튼(`44×44`). 옆으로 `48px` 이상 밀면 날짜 이동 | 오늘(`오늘로` 숨김) / 지난 날짜 / 눌림 |
| `CompanionStage` | `.stage` | `--home` / `--expanded` / `--eating` / `--toast-below` / `--peek` / `--calendar` / `--toast-compact`. 오브는 버튼이다 | 기본·확장·액션·보조시트 위 |
| `ExpandableSheet` | `.expand-sheet`, `.sheet-handle-btn` | `bottom: 92px`, 좌우 `12px`, `radius: 30px`, 손잡이 터치 `44px` | 요약(`332`) / 확장(`504`) / 컴팩트(`486`) |
| `SmoothGauge` | `.smooth-gauge` | `h: 9px`, 눈금 없는 연속 아쿠아→블루 + 목표 범위 띠(`1.5px` 흰 선) | 목표 범위의 위쪽 이하 파랑 / 초과 `.is-over` 코랄→로즈. 끝(위쪽 × 1.25)에서 멈춤. 목표 없으면 숨김 |
| `TodayNumLink` | `.detail-meta-row`, `.today-num-link` | `min-height: 44px`, `오늘 숫자 ›` (`HM-02` 입구) | 기본 / 포커스 |
| `MacroStrip` | `.macro-strip`, `.macro-col`, `.macro-bar` | 3열 오픈(박스 없음, 세로 hairline), `4px` 단색 바 (`HM-02`는 `--lg` `7px`) | 목표 이하 파랑 / 초과 `.is-over` 앰버 / `정보 없음` |
| `SegmentedTabs` | `.log-tabs`, `.log-tab` | 3단 `식사·물·운동`, 각 버튼 `44px` | 미선택 / 선택(순백 알약 + `#1D4ED8`) |
| `MealRow` & `PlusButton` | `.meal-list`, `.summary-meals`, `.meal-row`, `.meal-nums`, `.meal-macros`, `.plus-btn` | 줄 `58px`(요약 `50px`), 오른쪽에 칼로리와 그 아래 `탄 12 · 단 15 · 지 15g`(`11.5px`). `+` `44×44`(`--accent` 파랑 그라데이션), 요약에서는 보이는 크기만 `38px` | 빈 끼니 / 기록 있음 / 현재 끼니 |
| `FloatingBottomNav` | `.bottom-nav-wrap`, `.bottom-nav`, `.home-indicator` | 순백 무테두리 `60px` 알약 + `Home Indicator` | 비선택 / 선택(`#E8F2FF`+`#1D4ED8`) |

### 6-2. 식사 기록 · 음식 상세 · 검색 · 수정 (`LG-01`, `LG-05`, `LG-02`, `LG-04`, `HM-02`)

| 컴포넌트 | 클래스 | 크기 / 핵심 규칙 | 상태 · 변형 |
| --- | --- | --- | --- |
| `ModalSheet` | `.modal-sheet`, `.sheet-title-row`, `.sheet-footer` | `560px` / `--full` `790px` / `--low` `300px`. 상단 손잡이 + 제목 줄 `44px` + 고정 푸터 | 기본 / 풀 / 낮은 시트 |
| `Button` (7종) | `.btn-primary`, `.btn-secondary`, `.btn-square`, `.btn-sm-primary`, `.btn-sm-secondary`, `.btn-text`, `.btn-text-weak` | 주요 `h: 52`(`#2563EB→#1D4ED8`), 정사각 `52×52`, `.btn-text` **`min-width: 44px; min-height: 44px`** | 기본 / 눌림 |
| `LastMeal` | `.last-meal-card` | `min-h: 52`, `#E8F2FF` + `1px` `--color-accent-border` + `바로 기록` | 기본 |
| `SearchField` / `TextField` | `.search-field`, `.text-field` | `h: 44~48`, 포커스 `2px solid #1D4ED8` + `3px` 반투명 링 + `.caret` | 기본 / 활성(포커스) |
| `ListTabs` | `.list-tabs`, `.list-tab` | 2단 알약 탭 **`자주 먹는 음식` / `★ 즐겨찾기`**, 각 `44px` | 자주 먹는 음식 / 즐겨찾기 |
| `FoodRow` | `.food-list`, `.food-row`, `.food-row-btn` | 기본 `50px`, `--tall` `56px`(`LG-02`), `--edit`(`LG-04`). **줄 전체가 버튼 하나이고, 이름·설명·아이콘 어디를 눌러도 `LG-05`가 열린다** | 담기 전 / 담음 |
| `PickIcon` | `.pick-icon-btn`, `.pick-icon-btn--added` | 음식 줄 오른쪽의 원형 표시. 따로 눌리는 버튼이 아니라 줄 버튼의 일부다. 미선택 `#F1F5FB` `+` / 담음 `#1D4ED8` 흰 `✓` | 담기 전 / 담음 |
| `PickedTray` | `.sheet-footer--tray`, `.picked-tray`, `.picked-badge`, `.picked-card` | 연파랑 그라데이션 + `1.5px` 상단 파랑 테두리 + 상향 그림자 + `20px` 파란 개수 배지 + 순백 `.picked-card`(`54px`, `양 바꾸기`·`빼기`. 무게를 모르는 음식은 `정보 적기`·`빼기`). 목록 최대 높이 `120px`, 3개부터 `138px` 안에서 스크롤 | 1개 / 2개 / 3개 이상 |
| `FavToggleBtn` | `.fav-toggle-btn`, `.fav-toggle-btn--on` | `44×44`, 제목 줄 `#i-star` / `#i-star-fill`(`#1D4ED8`) | 해제 / 등록 |
| `MacroBubbles` | `.macro-bubbles`, `.macro-bubble` | `84×84` 3원(`-10px` 겹침, 가운데 단백질 `z: 2`+흰 테두리), `--compact` `70×70` | 숫자 / `정보 없음` |
| `FoodForm` | `.form-field`, `.form-label`, `.form-row--2/--3`, `.text-field` | `LG-02` 무게·영양성분 적기. 이름 1칸, 먹은 양·칼로리 2열, 탄·단·지 3열(간격 `8px`). 입력칸 `h: 48`, 글자 `16px`, 단위는 오른쪽 `13px`. 버튼 `48px`(위 여백 `16px`). 라벨 옆에 옅은 `(선택)` | 기본 / 포커스(`2px solid #1D4ED8` + `3px` 반투명 링) |
| `DetailKcalBar` | `.detail-kcal-bar`, `.detail-kcal-link` | 좌측 `22px` kcal + 기준량, 우측 `영양소 상세 ›` / `영양성분 적기 ›`(`44px`) | 기본 / `--compact` |
| `UnitPill` | `.unit-pill`, `.unit-pill-btn` | `h: 48` 캡슐 홈, 내부 버튼 `44px`, `--sub` 눈대중 `조금·보통·많이` | 미선택 / 선택(순백 알약+`#1D4ED8`) |
| `CapsuleStepper` | `.capsule-stepper`, `.capsule-stepper__btn` | `h: 50` 캡슐(`#F3F7FD`), 좌우 `44×44` 원형 `−`/`+`, 중앙 `22px` 숫자 | 기본 / `--focused`(`2px solid #1D4ED8`) |
| `NutritionDetailBox` | `.nutrition-detail-box`, `.nutrition-table` | `#F8FAFE` 중립 박스, `radius: 16`, 2열×4줄(`25px`), 경고색 없음 | 정상 / `정보 없음` |
| `ChoiceGroup` | `.choice-group`, `.choice-btn` | `LG-04` 끼니 / `LG-03` 운동 시간 / 물 용량 공용 `44px` | 미선택 / 선택(`#E8F2FF`+`2px #1D4ED8`) |
| `MonthCalendar` | `.calendar-week`, `.calendar-grid`, `.calendar-day` | 7열, 한 줄 `46px`, 늘 6줄. 날짜 원 `34px`, 기록 점 `5px` 파랑 하나. 기록이 없는 날에는 표시 없음 | 오늘(파란 테두리) / 고른 날(파란 원) / 기록 있음(점) / 오지 않은 날(흐림, 누를 수 없음) |
| `UndoToast` | `.undo-toast`, `.undo-toast__action` | `h: 52`, `#0B132B` 바탕 + `#7CD0FF` `실행 취소`(`44px`). 기록·고침·삭제 뒤 5초. 먹는 중에도 누를 수 있다 | `--above-collapsed`(`bottom: 436`) / `--top`(`top: 104`). 높이 `843` 이하 휴대폰은 둘 다 `top: 50` |
| `NoticeToast` | `.notice-toast` | **화면 정가운데**(`top: 50%`, `left: 50%`), 최소 높이 `44px`, 진남색 92% 바탕 + 흰 글자, 2.4초. `○○은 아직 준비 중이에요` | 보임 / 숨김 |
| `IosKeyboard` | `.ios-keyboard`, `.kb-toolbar`, `.kb-num-grid`, `.kb-alpha` | 숫자·한글 키보드 목업, 상단 `완료` `44px` | 숫자 / 한글 |

### 6-3. 물 · 운동 탭 컴포넌트 (`HM-01`, `LG-03`)

| 컴포넌트 | 클래스 | 크기 / 핵심 규칙 |
| --- | --- | --- |
| `WaterPanel` | `.water-panel`, `.panel-head-row` | 제목은 운동 패널과 같은 `14px` 진남색. `오늘 마신 물` + `물 200ml 마셨어요`(48px 강조) + `100/350/500ml` 3열 버튼 |
| `ExerciseGrid` | `.exercise-panel`, `.exercise-grid`, `.exercise-card` | 2×2 카드(`h: 54`), 좌측 `30×30` 연파랑 원형 선형 아이콘(`걷기·달리기·자전거·근력`) |
| `LoggedChipRow` | `.logged-chip-row`, `.logged-chip-copy` | `h: 46`, 상단 hairline, 기록 직후 `물 200ml · 14:10` / `걷기 30분 · 18:30` 한 줄 표시 |

---

## 7. Icon (33종) & 컴패니언 (`character/`) Guidelines

### SVG 스프라이트 (`prototype/index.html`, 총 33개 `<symbol>`)

- **iOS 상태바 (3):** `ios-signal`, `ios-wifi`, `ios-battery`
- **오브 (1):** `i-orb-sparkle` (예전 오브용. 지금 오브는 `character.js`가 그려서 쓰지 않는다)
- **공통 UI (14):** `i-profile`, `i-close`, `i-back`, `i-chevron`, `i-chevron-up`, `i-chevron-down`, `i-plus`, `i-minus`, `i-check`, `i-star`, `i-star-fill`, `i-search`, `i-camera`, `i-trash`
- **기록 탭·소품 (5):** `i-tab-meal`, `i-tab-water`, `i-tab-move`, `i-bowl`, `i-cup`
- **운동 (3):** `i-ex-walk`, `i-ex-run`, `i-ex-cycle` (근력은 `i-tab-move` 재사용)
- **끼니 (4):** `i-breakfast`(일출), `i-lunch`(해), `i-dinner`(초승달), `i-snack`(4각 별)
- **하단 탭 (3):** `i-nav-home`(채움형), `i-nav-review`, `i-nav-goal`(과녁)

### 컴패니언: A안 소프트 블루 오브 (확정)

**이름은 미정이다.** 화면에는 `N일째 함께`만 쓴다.

**색과 질감**

- 중심의 진한 코발트 블루(`#0E72FF`)가 외곽의 맑은 스카이-시안(`#9BE7FF`)으로 부드럽게 밝아지는 **순수 색상 변화**로만 입체감을 낸다.
- 반사광·광택·유리·유광 플라스틱·젤리·풍선·클레이 질감을 쓰지 않는다.
- 아래쪽에 부드러운 스카이-시안 바닥 그림자를 둔다.

**얼굴**

- 눈은 윗부분이 둥글고 아래가 단정한 **얇고 긴 순백 평면 눈** 두 개다. 정면을 본다. 발광 블러가 없다.
- 입은 평소에 없다. 먹는 중에 환한 평면 D형 미소가 나타난다. 예외로 온보딩에서 `목표 없이 기록만 할래요`를 고르면 `1.6초` 동안 작은 미소가 나타난다.

**크기 5단계 (`character/orb.css`, `390 × 844` 기준. 짧은 휴대폰은 4장)**

| 단계 | 크기 | 쓰는 곳 |
| --- | --- | --- |
| `lg` | **180** | 홈 기본 |
| `md` | **154** | 접힌 홈에서 먹는 중 |
| `sm` | **96** | 펼친 홈, `560px` 시트 위 |
| `xs` | **68** | 펼친 홈에서 실행 취소 막대가 보일 때(알림 컴팩트) |
| `mini` | **40** | `LG-02` 음식 찾기 제목 줄 |

온보딩 질문 화면은 따로 정한 크기(`tokens.css`의 `--size-orb-peek`)를 쓴다. 방향·성별 화면 **154**, 몸 정보·활동량·속도·하루 목표·목표 고치기 화면 **132**, 높이 `767` 이하 휴대폰 **100**이다. 시트 뒤 왼쪽에 걸쳐 아래 `30%`가 가려지고 바닥 그림자는 그리지 않는다.

**움직임**

| 상태 | 움직임 |
| --- | --- |
| 평소 (`180`) | 5.4초마다 눈 깜빡임. 7.6초 주기로 가끔 왼쪽 위를 두리번거리고, 말랑한 스쿼시·스트레치 점프를 한 번 한다. 바닥 그림자의 크기와 진하기가 점프 높이에 맞춰 바뀐다 |
| 작은 크기 (`96`, `68`) | 깜빡임과 시선 이동은 같고, 점프 대신 잔잔하게 떠 있다 |
| 먹는 중 (1.6초) | 시선을 정면에 두고 D형 미소를 지으며 통통 튄다. 그림자도 함께 움직인다 |
| 미니 (`40`) | 바닥 그림자, 깜빡임, 시선 이동, 점프 없이 정면 고정. 둘레의 옅은 번짐만 천천히 밝아졌다 어두워진다 |
| 시선 따라가기 | 누른 곳이나 바뀐 쪽을 `0.32초`에 바라본다. 눈은 좌우 `11px`, 위아래 `8px`까지만 움직인다. 온보딩에서는 `1.8초`, 홈의 날짜·탭 전환에서는 `0.9초` 뒤 제자리로 돌아온다 |
| 통통 (`is-hop`) | `0.62초` 한 번. 홈에서 오브를 누를 때, 온보딩에서 체중 줄이기를 고를 때 |
| 끄덕 (`is-nod`) | `0.6초` 한 번. 온보딩에서 답을 고를 때 |
| 눈 깜빡 (`is-wink`) | `0.36초` 깜빡이고 `1.6초` 동안 작은 미소. 온보딩에서 목표 없이 기록만 고를 때 |
| 동작 줄이기 | 모든 움직임을 멈춘다. 시선도 움직이지 않는다. 먹는 동작을 건너뛰므로 미소도 나타나지 않는다 |

시선과 한 번짜리 움직임은 `character/motion.js`(`OrbMotion.look` · `lookAt` · `play`)가 맡고, 모양을 그리는 `character.js`는 바꾸지 않는다.

**배지**

- `빈 그릇`(`.orb-prop`): 오늘 식사를 기록한 뒤 곁에 남는다. 지난 날짜를 볼 때는 보이지 않는다. 가장 작은 `68`에서는 아이콘만 보인다.
- 먹는 중에는 옅은 링(`.orb-action-ring`)과 식사 아이콘(`.orb-action-badge`)이 붙는다.
- `쳐다보기`·`음식 보기` 글자 배지는 쓰지 않는다.

**말풍선과 화면 읽기**

- 음식 이름이 길면 이름(`.stage-bubble__food`)만 …로 줄이고 ` 맛있어요!`(`.stage-bubble__rest`)는 남긴다. 말풍선과 이름표는 화면 밖으로 나가지 않는다.
- 홈 오브의 `aria-label`은 `함께하는 파란 친구, 누르면 한마디해요`다. 먹는 반응은 보이지 않는 글(`#stage-live`, `.sr-only`)로 알린다. 이름을 정하면 바꾼다.

**바뀌지 않는 원칙:** 먹은 양·칼로리·목표 초과 여부에 따라 색·표정·말투가 슬프거나 경고로 변하지 않는다.

---

## 8. 표준 디자인 토큰 (실제 파일 원문 동기화)

### `prototype/tokens.css` (148개 변수, 2026-12-29 원문)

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

  /* 글자 (4.5:1 이상 명도 대비) */
  --color-ink-primary: #0B132B;
  --color-ink-secondary: #1E293B;
  --color-ink-muted: #475569;
  --color-ink-on-accent: #FFFFFF;

  /* 통일 블루 포인트 & 게이지 (주황/빨강 경고색 미사용. 막대 채움색만 아래 '게이지 상태 색' 예외) */
  --color-accent-aqua: #4BC0E8;
  --color-accent-top: #3B82F6;                /* 아이콘 전용 그라데이션 시작색 */
  --color-accent-royal: #2563EB;              /* 글자 포함 큰 강조 버튼 시작색 (5.2:1) */
  --color-accent-solid: #1D4ED8;              /* 기본 강조 (6.7:1) */
  --color-accent-soft: #E8F2FF;
  --color-accent-soft-alpha: rgba(29, 78, 216, 0.10);
  --color-accent-border: rgba(29, 78, 216, 0.18);
  --color-gauge-track: rgba(15, 23, 42, 0.08);
  --color-gauge-zone: rgba(29, 78, 216, 0.16);
  /* 게이지 상태 색 (2026-12-28 수호 승인): 막대에만 쓰고 글자·버튼에는 쓰지 않는다
     칼로리 목표 범위 위쪽까지: 파랑, 초과: 부드러운 코랄→로즈 / 탄단지 목표 초과: 앰버 */
  --color-gauge-over-start: #FF9E8C;          /* 목표 범위 초과: 부드러운 코랄 */
  --color-gauge-over-end: #DB4463;            /* → 로즈 */
  --color-macro-over: #E07A14;                /* 탄단지 목표 초과: 앰버 */
  --color-toast-action: #7CD0FF;              /* 어두운 알림 막대 위 실행 취소 */

  /* 표면 & 선 */
  --surface-sheet: rgba(255, 255, 255, 0.94);
  --surface-sheet-solid: #FFFFFF;
  --surface-sheet-border: rgba(255, 255, 255, 0.98);
  --surface-tabbar: #FFFFFF;
  --surface-bubble: rgba(255, 255, 255, 0.88);
  --surface-hairline: rgba(15, 23, 42, 0.075);
  --surface-groove: rgba(15, 23, 42, 0.055);
  --surface-icon-chip: rgba(15, 23, 42, 0.045);
  --surface-tray: #E6F0FF;
  --surface-tray-top: #EDF5FF;
  --surface-tray-border: rgba(29, 78, 216, 0.24);
  --surface-nutrition-box: #F8FAFE;
  --surface-bubble-carb: #EDF4FF;
  --surface-bubble-protein: #DDF3FD;
  --surface-bubble-fat: #EAE8FF;
  --surface-control: rgba(15, 23, 42, 0.22);
  --surface-overlay: rgba(11, 19, 43, 0.24);
  --surface-keyboard: #E5E9F0;
  --surface-key: #FFFFFF;
  --surface-key-alt: #CBD3E1;

  /* 화면 곳곳에 직접 적혀 있던 색 (값은 그대로, 이름만 붙여 옮김)
     --alpha-색-숫자: 숫자는 진하기(%) */
  --color-sky-1: #DFEDFF;
  --color-sky-2: #C4E3FC;
  --color-sky-3: #BFD5FC;
  --color-sky-4: #D5E4FF;
  --color-island: #000000;
  --surface-pick: #F1F5FB;
  --surface-stepper: #F3F7FD;
  --surface-keyboard-bar: #F4F6F9;
  --surface-key-hover: #F8FAFC;
  --surface-key-press: #DCE3EE;
  --surface-white: #FFFFFF;
  --alpha-accent-14: rgba(29, 78, 216, 0.14);
  --alpha-accent-24: rgba(29, 78, 216, 0.24);
  --alpha-accent-28: rgba(29, 78, 216, 0.28);
  --alpha-accent-45: rgba(29, 78, 216, 0.45);
  --alpha-aqua-44: rgba(110, 209, 240, 0.44);
  --alpha-azure-38: rgba(92, 155, 246, 0.38);
  --alpha-ink-05: rgba(15, 23, 42, 0.05);
  --alpha-ink-06: rgba(15, 23, 42, 0.06);
  --alpha-ink-07: rgba(15, 23, 42, 0.07);
  --alpha-ink-08: rgba(15, 23, 42, 0.08);
  --alpha-ink-10: rgba(15, 23, 42, 0.10);
  --alpha-ink-14: rgba(15, 23, 42, 0.14);
  --alpha-ink-16: rgba(15, 23, 42, 0.16);
  --alpha-ink-22: rgba(15, 23, 42, 0.22);
  --alpha-ink-28: rgba(15, 23, 42, 0.28);
  --alpha-lavender-36: rgba(198, 185, 250, 0.36);
  --alpha-lavender-48: rgba(198, 185, 250, 0.48);
  --alpha-mint-52: rgba(188, 238, 228, 0.52);
  --alpha-mint-56: rgba(188, 238, 228, 0.56);
  --alpha-navy-92: rgba(11, 19, 43, 0.92);
  --alpha-white-28: rgba(255, 255, 255, 0.28);
  --alpha-white-35: rgba(255, 255, 255, 0.35);
  --alpha-white-62: rgba(255, 255, 255, 0.62);
  --alpha-white-85: rgba(255, 255, 255, 0.85);
  --alpha-white-90: rgba(255, 255, 255, 0.90);
  --alpha-white-92: rgba(255, 255, 255, 0.92);
  --alpha-white-94: rgba(255, 255, 255, 0.94);
  --alpha-white-96: rgba(255, 255, 255, 0.96);

  /* 합성 & 유리 */
  --gradient-accent-icon: linear-gradient(145deg, var(--color-accent-top) 0%, var(--color-accent-solid) 100%);
  --gradient-accent-text: linear-gradient(145deg, var(--color-accent-royal) 0%, var(--color-accent-solid) 100%);
  --gradient-gauge: linear-gradient(90deg, var(--color-accent-aqua) 0%, var(--color-accent-solid) 100%);
  --gradient-gauge-over: linear-gradient(90deg, var(--color-gauge-over-start) 0%, var(--color-gauge-over-end) 100%);
  --glass-blur: blur(24px) saturate(150%);

  /* 글자 스케일 (Pretendard 단일 산세리프) */
  --font-ui: "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  --type-hero: 700 30px/34px var(--font-ui);
  --type-intro: 700 26px/35px var(--font-ui);   /* 시작 화면의 큰 문장 */
  --type-screen: 700 22px/30px var(--font-ui);  /* 온보딩·목표 화면의 제목 */
  --type-title: 600 17px/22px var(--font-ui);
  --type-button: 600 16px/22px var(--font-ui);
  --type-ios-time: 600 16px/20px var(--font-ui);
  --type-name: 600 15px/20px var(--font-ui);
  --type-body: 500 14px/20px var(--font-ui);
  --type-caption: 400 13px/18px var(--font-ui);
  --type-label: 600 13px/18px var(--font-ui);
  --type-meal-macro: 500 11.5px/15px var(--font-ui); /* 끼니 줄의 탄·단·지 */
  --type-tab: 500 12px/14px var(--font-ui);

  /* 간격 · 크기 · iOS 규격 */
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --size-tap: 44px;
  --size-button: 52px;
  --size-field: 48px;
  --size-meal-row: 58px;
  --size-gauge: 9px;
  --size-gauge-sm: 4px;
  /* 기본 홈 시트 = 숫자 부분 + 끼니 4줄 (높이는 style.css의 .phone에서 더한다) */
  --size-summary-head: 132px;
  --size-summary-head-no-goal: 113px;         /* 목표가 없으면 막대 자리만큼 낮다 */
  --size-summary-row: 50px;
  --size-summary-row-sm: 46px;                /* 짧은 화면 */
  --size-summary-row-lg: 58px;                /* 긴 화면 */
  --size-sheet-expanded: 504px;
  --size-sheet-side: 12px;
  --size-sheet-bottom: 92px;
  --size-toast: 52px;
  --size-calendar-day: 46px;
  --size-calendar-mark: 34px;
  --size-calendar-dot: 5px;
  /* 온보딩에서 시트 위에 걸친 오브 */
  --size-orb-peek: 132px;
  --size-orb-peek-lg: 154px;
  --size-orb-peek-sm: 100px;
  --size-peek-stage-sm: 82px;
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

  /* 모서리 · 그림자 · 모션 · 레이어 */
  --radius-sm: 12px;
  --radius-btn: 14px;
  --radius-tab: 16px;
  --radius-sheet: 30px;
  --radius-phone: 52px;
  --radius-full: 999px;
  --shadow-sheet: 0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(15, 23, 42, 0.05);
  --shadow-tabbar: 0 10px 26px -10px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04);
  --shadow-accent-glow: 0 8px 20px -5px rgba(29, 78, 216, 0.42);
  --shadow-bubble: 0 8px 20px -8px rgba(30, 58, 138, 0.18), inset 0 1px 0 #FFFFFF;
  --shadow-toast: 0 14px 30px -10px rgba(11, 19, 43, 0.36);
  --icon-stroke: 1.7;
  --motion-sheet: 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  --motion-press: 0.14s cubic-bezier(0.22, 1, 0.36, 1);

  --layer-stage: 5;
  --layer-sheet: 10;
  --layer-header: 14;
  --layer-status: 15;
  --layer-nav: 20;
  --layer-overlay: 30;
  --layer-peek: 35;
  --layer-modal: 40;
  --layer-toast: 50;
}
```

### `prototype/character/orb.css` (7개 변수)

몸·눈·그림자의 색은 `prototype/character/character.js` 안에 있다(2장 표).

```css
:root {
  --char-aura-blue: rgba(34, 152, 255, 0.24);
  --char-aura-cyan: rgba(114, 214, 255, 0.34);
  --size-orb-lg: 180px;
  --size-orb-md: 154px;
  --size-orb-sm: 96px;
  --size-orb-xs: 68px;
  --size-orb-mini: 40px;
}
```

---

## 9. 지금까지의 문제점 / 개선안 표

> 2026-12-24까지의 기록이다. 오브 크기, `+` 동작, 막대 색처럼 그 뒤 바뀐 것은 이 문서 맨 위 표를 따른다.

초기 시안부터 `archive/wireframe-design/` 25개 화면까지 거치며 찾은 문제와 적용한 개선안을 순서대로 정리했다.

| 단계 | 문제점 | 개선안 |
| --- | --- | --- |
| **초기 시안** | 단순한 기본 앱 느낌(인아웃 유사)과 카드 안의 카드 중첩(AI Slop 인상) | Nature 아쿠아·애저·라벤더 멀티스톱 배경 + 단일 화이트 시트 + 얇은 `hairline` 구분으로 중첩 제거 |
| **색 · 캐릭터** | 주황색 배경과 임시 캐릭터의 이질감, 끼니 이모지형 그림 아이콘이 산만함 | 주황·빨강 제거, **파랑 단일 포인트**로 통일, `1.7px` 단색 선형 아이콘으로 교체, 임시 발광 3D 오브를 `character/`로 분리 |
| **iOS 완성도** | 총 칼로리 게이지 네모 눈금과 직사각 탭바가 삼성 기본앱처럼 보임 | 눈금 없는 `9px` 연속 아쿠아→블루 게이지 + 공식 iOS Dynamic Island + 순백 무테두리 떠 있는 알약 탭바 |
| **홈 밀도** | 처음 화면에 탭·탄단지·4끼니가 모두 노출되어 캐릭터 무대가 좁고 답답함 | **A안 확장 시트** 적용 — 기본(`212px` 요약 + 현재 끼니 1줄) → 올리면 상세(`504px`, `오늘 숫자 ›` + 탭 + 4끼니) |
| **클로드 교차 검토** | ① `390px` 모바일에서 `.phone` `0px` 붕괴 ② 보조 부품 규칙 누락 ③ `오늘 숫자` 입구 소실 ④ 실행 취소 막대가 `+` 가림 ⑤ `#3B82F6` 흰 글자 대비 `3.7:1` ⑥ `prefers-reduced-motion` 눌림 정지 미완 | ① `.frames`/`.frame-item` 반응형 규칙 수정 ② `archive/wireframe-design/` 25화면 실구현 ③ `오늘 숫자 ›` 복구 ④ 토스트 2위치 규칙(`bottom: 316` / `top: 104`) ⑤ 큰 버튼 `#2563EB→#1D4ED8`(`5.2:1+`) 분리 ⑥ `:active` `transform: none` 추가 |
| **24화면 1차 검수** | `LG-01` `2. 음식 고르기` 목록 하단 `7px` 넘침, `LG-04` `8번` `"12:41"` 버튼 너비 `41.3px` | `.food-row--compact` 도입(`47px`), `.btn-text`에 `min-width: 44px` 추가 |
| **수호 피드백 1** | `"음식 없이 먹었다고 기록하기"`가 닫기와 헷갈리고 의미가 불분명함 | **`"메뉴 없이 식사만 기록"`**으로 직관적 문구 변경 (`LG-01` 2·2-B) |
| **수호 피드백 2** | `최근 먹은 음식`보다 자주 먹는 음식과 즐겨찾기(식재료 포함)가 먼저 필요 | 검색창 바로 아래 **`자주 먹는 음식` / `★ 즐겨찾기` 2단 탭** 추가 + **`2-B` 화면** 신설 |
| **수호 피드백 3** | 목록 정보만 보고 담기 전 탄단지·kcal·양을 한눈에 정하기 어려움 | 인아웃 구조를 Nature 블루로 재해석해 **`LG-05` 5화면 전면 개편**(3원 탄단지·단위 알약·캡슐 스테퍼·즐겨찾기 별표·`목록에 담기`, 점수·경고색 배제) |
| **수호 피드백 4** | `담기`/`담음` 글자 버튼이 목록을 무겁고 복잡하게 만듦 | **`44×44` 원형 `+` / 파란 `✓` 아이콘 버튼**으로 단순화 (`LG-01`, `LG-02 2-1`) |
| **수호 피드백 5** | 아래 `담은 음식` 영역이 위 음식 목록과 시각적으로 섞여 보임 | 둥근 상단 테두리 + **연파랑 도킹 트레이(`.sheet-footer--tray`)** + **파란 개수 배지** + **순백 카드(`.picked-card`)**로 뚜렷하게 분리 |

---

## 10. 바꾼 이유 표 (근거 / 위치 / 확인한 폭 / 결과 / 남은 문제)

> 2026-12-24까지의 기록이다. 당시 값과 남은 문제를 그대로 남겼다. 2026-12-29에 바뀐 이유는 `WORKLOG.md`에 있다.

| 바꾼 항목 | 근거 | 위치 | 확인한 폭 | 결과 | 남은 문제 |
| --- | --- | --- | --- | --- | --- |
| **Nature 블루 + 화이트 시트 + 파랑 단일 통일** | 수호 요청(인아웃과 다른 미감, 주황 제거·파랑 통일) & `AGENTS.md` | `archive/wireframe-design/tokens.css`, `style.css` 전체 | `1440×1100`, `1024×1120`, `390×844` | 주황·빨강 경고색 `0건`, 주요 글자 대비 `5.2:1 ~ 18.4:1` 통과 | `PRD.md` 10장(무채색+3색) 및 `12·23` 초안(`Jua`)과 다름 — 승인 후 문서 동기화 필요 |
| **A안 확장 시트 + `오늘 숫자 ›` 입구** | 수호 A안 선택 + 클로드 검토(`HM-02` 경로 복구) | `archive/s01-preview/`, `archive/wireframe-design/index.html` (`1-A`·`1-B`·`6-A`·`6-B`·`7`·`10`·`12`) | `1440×1100`, `1024×1120`, `390×844` | 기본 무대 `430px` 확보, 확장 시 `82×82` 오브 유지·`오늘 숫자 ›` `44px+` 확보 | 다른 끼니·물·운동 기록 시 시트 확장 1회 추가됨(`structure.md`와 차이) |
| **`tokens.css` & `character/orb.css` 분리** | `AGENTS.md` (톤은 `tokens.css`, 캐릭터는 `character/`만 교체) | `archive/wireframe-design/tokens.css`(105변수), `character/orb.css`(10변수) | `1440×1100`, `390×844` | 임시 오브 색과 UI 토큰 완전 분리, 오브 25개 모두 정원(`w === h`) | 최종 캐릭터 확정 시 `character/` 교체 및 실제 앱 `tokens.css` 이관 필요 |
| **390px 모바일 flex 붕괴 수정 & 큰 버튼 `#2563EB→#1D4ED8`** | 클로드 교차 검토(390px 화면 안 보임, `#3B82F6` 대비 `3.7:1`) | `archive/s01-preview/style.css`, `archive/wireframe-design/tokens.css`·`style.css` | `1440×1100`, `390×844` | `390px`에서 25개 프레임 모두 `390×844` 정상 표시, 가로 넘침 `0px`, 큰 버튼 `5.2:1~6.7:1` | `archive/s01-preview/style.css`는 이전 단축 변수명을 유지 중(화면 보존) |
| **실행 취소 막대(`UndoToast`) 2위치 규칙** | 클로드 교차 검토(`+` 버튼 가림 방지) | `archive/wireframe-design/style.css`, `index.html` (`5`, `11`, `14`) | `1440×1100`, `390×844` | 토스트 3개 모두 `+`·오브·말풍선·탭바와 **겹침 `0건`** | 실제 앱에서 5초 자동 닫힘·스크린 리더(`role="status"`) 동작 검증 필요 |
| **`.food-row--compact` + `.btn-text` `min-width: 44px`** | 24화면 자동 검수(`2번` `7px` 넘침, `8번` `12:41` `41.3px`) | `archive/wireframe-design/style.css`, `index.html` (`2`, `2-B`, `8`) | `1440×1100`, `390×844` | 전체 시트 넘침 `0px`, 버튼 **`253/253`개 모두 `44×44px` 이상** | 실제 기기 200% 큰 글자 모드에서 줄 높이 재검증 필요 |
| **`"메뉴 없이 식사만 기록"` 문구 변경** | 수호 피드백 #1 (사용자 이해도 개선) | `archive/wireframe-design/index.html` (`LG-01` `2`, `2-B`) | `1440×1100`, `390×844` | 기존 `"음식 없이 먹었다고 기록하기"` `0건`, 버튼 내 한 줄 표시 확인 | `wireframe.html` 원본 문구와 달라 승인 후 동기화 필요 |
| **`자주 먹는 음식` / `★ 즐겨찾기` 2단 탭 + `2-B` 화면** | 수호 피드백 #2 (실사용 재기록 속도 향상) | `archive/wireframe-design/style.css`(`.list-tabs`), `index.html` (`2`, `2-B`, `3`, `4`) | `1440×1100`, `390×844` | 2단 탭 각 `44px`, `2-B`에 식재료 5종 즐겨찾기 표시, `0px` 넘침 | `즐겨찾기`와 `자주 먹는 음식` 데이터 기준(최근 N일·빈도)은 앱 구현 전 정의 필요 |
| **인아웃 참고 `LG-05` 5화면 개편 (점수·경고 배제)** | 수호 피드백 #3 + `AGENTS.md`(평가/경고 금지) | `archive/wireframe-design/style.css`(`.macro-bubbles` 외), `index.html` (`3-1`~`3-5`) | `1440×1100`, `390×844` | 3원 탄단지 대비 `5.8:1~16.6:1`, 금지 평가 문구 `0건`, `3-5` `정보 없음` 표시 | `.macro-bubble__label`(`11.5px`)·표(`12.5px`)의 `13px` 상향 여부 결정 필요 |
| **`+` / `✓` 원형 아이콘 버튼 (`44×44`)** | 수호 피드백 #4 (시각 단순화) | `archive/wireframe-design/style.css`(`.pick-icon-btn`), `index.html` (`2`, `2-B`, `3`, `4`, `2-1`) | `1440×1100`, `390×844` | `✓` 대비 `6.7:1`, 모든 아이콘 버튼 `aria-label` 및 `44×44` 확보 | 처음 쓰는 사용자가 `+`를 상세 이동으로 볼지 즉시 담기로 볼지 실제 사용성 테스트 권장 |
| **`담은 음식` 연파랑 도킹 트레이 + 흰 카드** | 수호 피드백 #5 (상단 목록과 명확한 시각 구분) | `archive/wireframe-design/style.css`(`.sheet-footer--tray`, `.picked-card`), `index.html` (`3`, `4`) | `1440×1100`, `390×844` | 상단 흰 목록과 즉시 분리, 개수 배지(`1`/`2`)·합계 kcal 가독성 `5.8:1+` | 담긴 음식이 3개 이상일 때 내부 스크롤 높이(`max-height`) 정책 확정 필요 |
| **물·운동 탭 패널 실구현 (`10`~`14`)** | `wireframe.html` 22화면 전체 통일 디자인 적용 | `archive/wireframe-design/style.css`(`.water-panel`, `.exercise-grid`), `index.html` (`10`~`14`) | `1440×1100`, `390×844` | 태운 칼로리 미합산 규칙 유지, 겹침·넘침 `0건`, `300px` `LG-03` 정상 | 물·운동 탭 세부 배치는 `structure.md` 반영 전 `실구현 제안` 상태 |
| **개별 PNG 47장 저장 & 피그잼 보드 정리** | 수호 요청 (개별 업로드 및 피그잼 검토) | `archive/wireframe-design/captures/`(25), `archive/wireframe-captures/`(22), 피그잼 `BFyL5yIXSujUFnbbZDUdfU` | PNG `780×1688` (@2x) | 47장 전부 고화질 정상 생성, 피그잼 `25/25` 업로드·6섹션 정렬 확인 | 원본 와이어프레임 22장은 아직 피그잼에 미업로드(요청 시 추가 가능) |

---

## 11. 기준 문서와의 차이점 및 추후 결정 목록

2026-12-29에 `AGENTS.md`, `PRD.md`, `structure.md`, `interaction.md`, `reference.md`, `wireframe.html`을 모두 이 문서와 같은 내용으로 맞췄다. 같은 날 `prototype/`의 탭 이름(`목표`)과 해요체 말풍선도 고쳤고, 휴대폰 화면 크기 맞춤과 `이 양으로 바꾸기` 규칙은 이 문서와 `structure.md`, `interaction.md`에 적었다. 2026-12-30에는 네 끼니 홈, 날짜 이동과 달력, 온보딩 오브 자리, 오브 반응을 같은 문서들에 반영했다.

### 이번에 기준 문서에서 바뀐 내용

| 번호 | 항목 | 예전 내용 | 지금 기준 (`prototype/`) |
| --- | --- | --- | --- |
| 1 | **식사 기록 누르는 횟수** | 3탭 (`+` → 담기 → 기록하기) | **4번** (`+` → 음식 줄 → 목록에 담기 → 기록하기). 지난번과 같은 식사는 2번. 접힌 홈에서도 네 끼니를 바로 고른다 |
| 2 | **초기 화면 노출 정보** | 탭·상세 탄단지·4끼니 기본 노출 | 요약 시트에 **칼로리·탄단지 한 줄·네 끼니**, 탭과 막대는 펼쳤을 때 (12-30) |
| 3 | **초과 표현** | 막대 색을 바꾸지 않음 | **칼로리 코랄→로즈, 탄단지 앰버** (막대만) |
| 4 | **숫자 상승 시점** | 다 먹은 뒤 | **먹는 1.6초 동안 함께** |
| 5 | **iOS 상·하단 크롬 높이** | 상태바 `47` · 헤더 `52` · 하단 탭 `83` | 상태바 `54` · 헤더 `44` · 하단 탭바 영역 `94` (`LG-02` `790px`) |
| 6 | **컴패니언** | 임시 이름, 크기 `156` 고정 | 이름 미정, **`180 / 154 / 96 / 68 / 40`** |
| 7 | **`LG-01` 목록 구조·문구** | `최근 먹은 음식`, `음식 없이 먹었다고 기록하기`, `담기`/`담음` | **`자주 먹는 음식` / `즐겨찾기`**, **`메뉴 없이 식사만 기록`**, **`+`/`✓` 표시**, **연파랑 도킹 트레이** |
| 8 | **`LG-05` 버튼** | `이 양으로 담기` | **`목록에 담기`** (이미 담은 음식과 기록을 고칠 때는 `이 양으로 바꾸기`) |
| 9 | **보조 최소 글자 크기** | 본문 최소 `13px`(하단 탭 `12px` 예외) | 일부 배지·라벨·보조 표에 **`11px~12.5px`** 사용 |

### 나중에 정해도 되는 것 (다음 단계)

- `11px~12.5px` 보조 글자를 `13px`로 올릴지(배지 예외 허용 여부) 결정
- `자주 먹는 음식` 정렬 기준(최근 N일 기록 횟수 등) 정의
- 글자 200% 확대 대응 확인
- 컴패니언 이름 (모습은 A안으로 정함)
- `목표` 탭에 담을 내용 (아이콘은 과녁 모양으로 바꿈)
- 물·운동 기록 때 컴패니언의 동작
