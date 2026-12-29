#!/usr/bin/env python3
"""공공데이터 '전국통합식품영양성분정보' CSV를 앱이 읽는 음식 파일로 바꾼다.

쓰는 법 (어떤 CSV인지는 파일 안을 보고 스스로 구분한다)
  python3 food-data/convert.py 음식.csv         prototype/foods/dishes.js
  python3 food-data/convert.py 원재료성식품.csv  prototype/foods/ingredients.js
  python3 food-data/convert.py 가공식품.csv      prototype/foods/packaged.js
  python3 food-data/convert.py 건강기능식품.csv  prototype/foods/supplements.js
새 CSV를 받으면 같은 이름으로 다시 만들면 바뀐다. 새 파일을 더할 때는 app.js의 FOOD_FILES에 이름을 적는다.

모든 파일의 규칙
- 값은 원본 기준량(보통 100g, 100ml)의 값 그대로 옮긴다. 빈 값은 0이 아니라 비움이다.

음식
- 업체 음식은 모두 옮긴다. 업체가 없는 음식은 같은 이름이 외식·가정식·급식으로 여러 줄이라
  외식 1개와 가정식 1개만 남기고, 둘 다 없거나 1인분 양을 모르면 급식 1개를 쓴다.
- 식품중량이 비었거나 100이면 기준량과 구분할 수 없어 1인분을 모르는 음식으로 둔다.
  100보다 크면 소수점은 반올림한다(545.2ml는 545ml).
- 100g 안에 들어갈 수 없는 값은 비우고, 어느 값이 틀렸는지 모르면 그 음식을 뺀다.

원재료성식품
- 수산물은 같은 생선이 지역·달마다 한 줄씩 있어 대표 평균 1개만 남긴다. 대표 평균이 없으면 평균, 그다음 최근 값이다.

가공식품
- 식품중량이 1회 섭취참고량의 2.5배까지면 '1개', 그보다 크면 '1회분'(1회 섭취참고량)으로 센다.
  둘 다 모르면 무게로만 적는다.
- 이름·회사·1단위의 양이 같은 줄은 가장 최근 값 1개만 남긴다.

건강기능식품
- 기준량이 100000mg(100g)으로 적힌 줄은 값이 실제로는 1회분이다(예: 오메가3 1캡슐 1.2g에 지방 1g, 10kcal). 1회분 값으로 읽는다.
- 무게로 보아 나올 수 없는 칼로리가 적힌 줄은 뺀다.
"""
import collections
import csv
import io
import os
import re
import sys

NUTRIENTS = ['탄수화물(g)', '당류(g)', '단백질(g)', '지방(g)', '포화지방산(g)', '트랜스지방산(g)', '콜레스테롤(mg)', '나트륨(mg)']
CARB, SUGAR, PROTEIN, FAT, SAT = range(5)
KCAL_PER_G = {CARB: 4, SUGAR: 4, PROTEIN: 4, FAT: 9, SAT: 9}
EMPTY = ('', '해당없음')
SET = '간편조리세트'

Food = collections.namedtuple('Food', 'code name kind label brand base unit amount kcal values')
# base: (양, 'g' 또는 'ml'), unit·amount: 세는 단위와 1단위의 양(모르면 '', None), brand: 0 일반, 1 업체·제품, 2 건강기능식품


def number(text):
    text = (text or '').strip()
    if not text:
        return None
    value = float(text)
    return int(value) if value == int(value) else value


def quantity(text):
    """'500mg' → (0.5, 'g'). 읽을 수 없으면 None"""
    m = re.fullmatch(r'([\d.]+)\s*(mg|g|ml)', (text or '').strip().lower())
    if not m or not float(m[1]):
        return None
    value = number(m[1])
    return (round(value / 1000, 5), 'g') if m[2] == 'mg' else (value, m[2])


def clean(text):
    text = text.replace('핫(HOT)', '핫').replace('아이스(ICED)', '아이스').replace('ㆍ', '·')
    return re.sub(r'\s+', ' ', text).strip()


def nutrients(row):
    return [number(row[c]) for c in NUTRIENTS]


def base_of(row):
    base = quantity(row['영양성분함량기준량'])
    if not base or base[0] != 100:
        raise SystemExit('모르는 기준량: ' + row['영양성분함량기준량'])
    return base


def impossible(kcal, values):
    macros = [v or 0 for v in (values[CARB], values[PROTEIN], values[FAT])]
    return kcal is None or kcal > 950 or sum(macros) > 110


# ---- 음식 ----

def dish_portion(row):
    """1인분(1개)의 양. 모르면 None"""
    q = quantity(row['식품중량'])
    if not q or q[0] == 100:
        return None
    return round(q[0]) if q[0] > 100 else q[0]


def dish_origin(row):
    text = row['식품기원명']
    return '외식' if text.startswith('외식') else '가정식' if text.startswith('가정식') else '급식' if '급식' in text else ''


def dish_name(row, company):
    head, *rest = [clean(p) for p in row['식품명'].split('_')]
    rest = [p for p in rest if p != SET]
    if not rest:
        return head, head
    if company:
        return ' '.join(rest), head
    return '%s (%s)' % (head, ', '.join(rest)), head


def dish_unit(row, name, company, amount):
    """양을 세는 단위. '인분'이면 일반 음식, 나머지는 포장 단위"""
    group = row['식품대분류명']
    if row['대표식품명'] == '피자':
        return '조각' if '조각' in name else '판' if amount >= 300 else '개'
    if group == '음료 및 차류':
        return '잔'
    if group in ('빵 및 과자류', '유제품류 및 빙과류'):
        return '개'
    return '팩' if company else '인분'


def dish_check(kcal, values):
    """들어갈 수 없는 값을 비운다. 음식을 빼야 하면 None"""
    if kcal is None or kcal > 900:
        return None
    for i, per_g in KCAL_PER_G.items():
        v = values[i]
        if v is not None and (v > 100 or v * per_g > kcal * 1.3 + 15):
            values[i] = None
    if (values[SUGAR] or 0) + (values[PROTEIN] or 0) + (values[SAT] or 0) > 105:
        return None
    return values


def pick_common(rows):
    """업체가 없고 이름이 같은 음식 가운데 남길 것"""
    def best(group):
        if not group:
            return None
        group.sort(key=lambda r: (dish_portion(r) is None, '분석' not in r['식품기원명'], '산업체' not in r['식품기원명'], '중고등' not in r['식품기원명'], dish_portion(r) or 0))
        top = [r for r in group if dish_portion(r) and r['식품기원명'] == group[0]['식품기원명']]
        return top[len(top) // 2] if top else group[0]
    by = collections.defaultdict(list)
    for r in rows:
        by[dish_origin(r)].append(r)
    kept = [r for r in (best(by['외식']), best(by['가정식']), best(by[''])) if r]
    meal = best(by['급식'])
    if meal and (not kept or (dish_portion(meal) and not any(dish_portion(r) for r in kept))):
        kept.append(meal)
    return kept


def read_dishes(rows):
    common = collections.defaultdict(list)
    chosen = []
    for r in rows:
        if r['업체명'].strip() in EMPTY:
            common[r['식품명']].append(r)
        else:
            chosen.append(r)
    for group in common.values():
        chosen.extend(pick_common(group))
    for r in chosen:
        company = '' if r['업체명'].strip() in EMPTY else clean(r['업체명'])
        kcal = number(r['에너지(kcal)'])
        name, kind = dish_name(r, company)
        values = dish_check(kcal, nutrients(r))
        if values is None:
            yield name
            continue
        amount = dish_portion(r)
        yield Food(r['식품코드'], name, kind, company or dish_origin(r), int(bool(company)), base_of(r),
                   dish_unit(r, name, company, amount) if amount else '', amount, kcal, values)


# ---- 원재료성식품 ----

def read_ingredients(rows):
    groups = collections.defaultdict(list)
    for r in rows:
        parts = [clean(p) for p in r['식품명'].split('_')]
        rank = 0
        # 수산물은 끝의 두 칸이 지역과 달이다
        if len(parts) > 2 and re.fullmatch(r'평균|\d+월', parts[-1]):
            rank = 0 if parts[-2:] == ['대표', '평균'] else 1 if parts[-1] == '평균' else 2
            parts = parts[:-2]
        # '송어류_무지개송어_육'은 '무지개송어 (육)'으로 보인다
        head = parts[1] if len(parts) > 1 and parts[0].endswith('류') else parts[0]
        rest = parts[2:] if head != parts[0] else parts[1:]
        name = '%s (%s)' % (head, ', '.join(rest)) if rest else head
        groups[name].append((rank, r))
    used = collections.Counter()
    for name, group in sorted(groups.items(), key=lambda g: '생것' not in g[0]):
        best = min(rank for rank, _ in group)
        r = max((r for rank, r in group if rank == best), key=lambda r: r['데이터생성일자'])
        kcal, values = number(r['에너지(kcal)']), nutrients(r)
        if impossible(kcal, values):
            yield name
            continue
        code = r['식품코드']
        used[code] += 1
        if used[code] > 1:
            code += '-%d' % used[code]
        yield Food(code, name, clean(r['대표식품명']), '원재료', 0, base_of(r), '', None, kcal, values)


# ---- 가공식품 ----

def company_name(row, columns):
    for c in columns:
        if row[c].strip() not in EMPTY:
            name = re.sub(r'\(주\)|㈜|\(유\)|주식회사|유한회사|농업회사법인|어업회사법인|농업법인', ' ', row[c])
            name = re.sub(r'\s*\(?제?\s*\d*\s*공장\)?$', '', clean(name))
            return clean(name) or clean(row[c])
    return '가공식품'


def reference_amount(row, base_unit):
    """1회 섭취참고량. 없거나 단위가 다르면 None"""
    text = row['1회 섭취참고량'].strip()
    if text.startswith('드레싱 15g'):
        return 15
    if text.startswith('액상 150ml'):
        return 150
    m = re.fullmatch(r'([\d.]+)(g|ml)(\((g|ml)\))?', text)
    return number(m[1]) if m and base_unit in (m[2], m[4]) else None


def read_packaged(rows):
    latest = {}
    for r in rows:
        name = clean(r['식품명'].replace('_', ' '))
        kcal, values = number(r['에너지(kcal)']), nutrients(r)
        if impossible(kcal, values):
            yield name
            continue
        base = base_of(r)
        ref_text = r['1회 섭취참고량'].strip()
        ref = reference_amount(r, base[1])
        weight = quantity(r['식품중량'])
        weight = weight[0] if weight and weight[1] == base[1] else None
        # 단위가 다른 참고량(가루 음료의 200ml 등)은 통째로 먹는 양을 알 수 없다
        unreadable = bool(re.fullmatch(r'[\d.]+(g|ml)', ref_text)) and ref is None
        if ref_text == '1식' and weight and weight != 100:
            unit, amount = '개', weight
        elif ref and weight and weight != 100 and weight <= ref * 2.5:
            unit, amount = '개', weight
        elif ref:
            unit, amount = '회분', ref
        elif weight and weight != 100 and weight <= 500 and not unreadable:
            unit, amount = '개', weight
        else:
            unit, amount = '', None
        food = Food(r['식품코드'], name, clean(r['대표식품명']), company_name(r, ['유통업체명', '제조사명', '수입업체명']), 1,
                    base, unit, amount, kcal, values)
        key = (name, food.label, base[1], unit, amount)
        if key not in latest or latest[key][0] < r['데이터생성일자']:
            latest[key] = (r['데이터생성일자'], food)
    for _, food in latest.values():
        yield food


# ---- 건강기능식품 ----

def read_supplements(rows):
    seen = set()
    for r in rows:
        name = clean(r['식품명'].replace('_', ' '))
        base, serving = quantity(r['영양성분제공단위량']), quantity(r['1회분량중량/부피'])
        kcal, values = number(r['에너지(kcal)']), nutrients(r)
        if not base or not serving:
            yield name
            continue
        if r['영양성분제공단위량'] == '100000mg' or base[1] != serving[1]:
            base = serving
        if kcal is None or kcal > base[0] * 9 + 5 or sum(v or 0 for v in (values[CARB], values[PROTEIN], values[FAT])) > base[0] * 1.1 + 1:
            yield name
            continue
        food = Food(r['식품코드'], name, clean(r['대표식품명']), company_name(r, ['유통업체명', '수입업체명', '제조사명']), 2,
                    base, '회분(%s)' % clean(r['1회분량']), serving[0], kcal, values)
        key = (food[1:9], tuple(values))
        if key in seen:
            continue
        seen.add(key)
        yield food


READERS = {'D': read_dishes, 'R': read_ingredients, 'P': read_packaged, 'F': read_supplements}


def text_of(value):
    return '' if value is None else re.sub(r'[\t\r\n]', ' ', str(value))


def main(src, out):
    with open(src, 'rb') as f:
        raw = f.read()
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp949')
    rows = list(csv.DictReader(io.StringIO(text, newline='')))
    foods, dropped = [], []
    for item in READERS[rows[0]['데이터구분코드']](rows):
        (dropped if isinstance(item, str) else foods).append(item)
    if len({f.code for f in foods}) != len(foods):
        raise SystemExit('식품코드가 겹친다')

    kinds, labels, units = {}, {}, {}

    def index(table, key):
        return table.setdefault(key, len(table))
    lines = []
    for f in foods:
        cells = [f.name, index(kinds, f.kind), index(labels, f.label), f.brand, f.code, '' if f.base[0] == 100 else f.base[0],
                 1 if f.base[1] == 'ml' else '', index(units, f.unit), f.amount, f.kcal] + list(f.values)
        lines.append('\t'.join(text_of(c) for c in cells).rstrip('\t'))

    def literal(items):
        return '`' + '\n'.join(items).replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${') + '`'
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* food-data/convert.py가 만든 파일. 직접 고치지 않는다. %s 기준.\n' % rows[0]['데이터기준일자'] +
                '   줄(탭으로 나눔): 이름, 종류, 회사·구분, 0 일반 1 제품 2 건강기능식품, 코드, 기준량(비면 100), ml이면 1, 단위, 1단위의 양,\n'
                '   기준량당 kcal, 탄수화물, 당류, 단백질, 지방, 포화지방, 트랜스지방, 콜레스테롤, 나트륨. 빈칸은 정보 없음 */\n')
        f.write('window.addFoods({\nkinds: %s,\nlabels: %s,\nunits: %s,\nrows: %s\n});\n' % (literal(kinds), literal(labels), literal(units), literal(lines)))
    count = collections.Counter(re.sub(r'\(.*', '', f.unit) or '무게만' for f in foods)
    print('원본 %d줄 → %d개, 뺀 음식 %d개: %s' % (len(rows), len(foods), len(dropped), ', '.join(dropped[:12])))
    print('세는 단위:', ', '.join('%s %d' % c for c in count.most_common()))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
