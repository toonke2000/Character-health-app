# 디자인 레퍼런스 모음

최종 방향: **방향 C(유리 질감 · 입체감 · 위젯 미감) + 밝은 톤 + 캐릭터 매력**

기준 화면: `390 × 844` · 정리일: `2026-12-23`

## 한눈에 보는 레퍼런스 보드

![최종 디자인 레퍼런스 보드](./design_reference_board.png)

## 최종 참고 레퍼런스 5개

| 번호 | 이름 | 핵심 역할 | 참고할 포인트 | 우리 앱 적용 위치 | 출처 | 캡처 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | **(Not Boring) Habits** | 입체 질감 · 손맛 | 3D 입체 질감, 선명한 컬러·빛, 누를 때 탄력 있게 반응하는 모션 | 캐릭터·소품 입체감, 주요 버튼(`+`, `물 200ml`, `기록하기`) | [notbor.ing/product/habits](https://notbor.ing/product/habits) | [01_not_boring.png](./captures/01_not_boring.png) |
| 02 | **Kolo: Daily Recovery Tracker** | 유리 질감 · 위젯 | 은은한 배경 그라데이션, 반투명 유리 카드, 모듈형 위젯 (밝은 톤으로 번역) | 홈 칼로리·탄단지 칸(112px), 말풍선, 하단 시트 | [Behance](https://www.behance.net/gallery/257623043/Kolo-Daily-Recovery-Tracker?tracking_source=curated_galleries_ui-ux) | [02_kolo.png](./captures/02_kolo.png) |
| 03 | **Bevel (Light Mode)** | 밝은 글래스 · 식단 정돈 | 밝은 바탕 위 유리·그림자 마감, 식단/탄단지 카드 밀도와 가독성 (경고색 제외) | 홈 끼니 4칸, 오늘 숫자(`HM-02`), 영양성분 표(`LG-05`) | [bevel.health](https://bevel.health) | [03_bevel.png](./captures/03_bevel.png) |
| 04 | **Partake Foods** | 밝은 색감 · 귀여운 서체 | 경쾌하고 맑은 포인트 컬러, 둥글고 친근한 제목·숫자 서체 감각 | 식사·물·운동 3탭 포인트 색, 칼로리 숫자·말풍선 폰트 | [Awwwards](https://www.awwwards.com/sites/partake-foods) | [04_partake.png](./captures/04_partake.png) |
| 05 | **WOOLAB** | 캐릭터 공간 · 웹 구조 | 캐릭터가 소품과 함께 사는 공간감, PC 웹 확장 시 아기자기한 인터랙티브 구조 | 캐릭터 무대(224px) 소품 배치, 캐릭터 방(`CH-01`), 웹 쇼케이스 | [woolab.art/life](https://woolab.art/life) | [05_woolab.png](./captures/05_woolab.png) |

## 우리 홈 화면 적용안

- **배경 · 캐릭터 무대 (224px)**: `01 (Not Boring)` + `02 Kolo` + `05 WOOLAB` — 밝은 그라데이션 공간 안에 입체 캐릭터와 기록 소품이 오브제처럼 놓인 무대
- **칼로리 · 탄단지 칸 (112px)**: `02 Kolo` + `03 Bevel` + `04 Partake` — 밝은 반투명 유리(라이트 글래스) 위젯 카드와 귀엽고 또렷한 숫자 타이포
- **식사·물·운동 탭 · 끼니 4칸**: `03 Bevel` + `01 (Not Boring)` + `04 Partake` — 정돈된 위젯형 카드 + 맑은 포인트 색 + 손맛이 느껴지는 입체 `+` 버튼
- **PC 웹으로 볼 때 바깥 화면**: `05 WOOLAB` — `390×844` 앱 바깥을 캐릭터 세계관의 아기자기한 웹 공간으로 연출

## 꼭 지킬 3가지 기준

1. **글자 대비 4.5:1 이상 유지**: 밝은 유리 카드 위 글자가 흐려지지 않게 투명도와 본문색을 확보한다.
2. **목표 초과에 빨간색 · 경고 · 슬픈 표정 금지**: `Kolo`·`Bevel`의 경고성 빨간색은 쓰지 않고 중립·긍정 톤을 유지한다.
3. **토큰 · 캐릭터 분리 구조 유지**: 색·질감·톤은 `tokens.css`, 캐릭터는 `character/` 폴더만 바꾸면 전체에 적용되게 만든다.
