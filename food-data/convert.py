#!/usr/bin/env python3
"""공공데이터 '전국통합식품영양성분정보' CSV를 앱이 읽는 음식 파일로 바꾼다.

쓰는 법:  python3 food-data/convert.py 받은파일.csv prototype/foods/dishes.js
새 CSV를 더할 때는 다른 이름(예: prototype/foods/packaged.js)으로 만들고
prototype/index.html의 foods/dishes.js 아래에 <script defer> 한 줄을 더한다.

규칙
- 값은 원본의 100g(100ml) 기준 그대로 옮긴다. 빈 값은 0이 아니라 비움(null)이다.
- 업체 음식은 모두 옮긴다. 업체가 없는 음식은 같은 이름이 외식·가정식·급식으로 여러 줄이라
  외식 1개와 가정식 1개만 남기고, 둘 다 없거나 1인분 양을 모르면 급식 1개를 쓴다.
- 식품중량이 비었거나 100이면 기준량과 구분할 수 없어 1인분을 모르는 음식으로 둔다.
  100보다 크면 소수점은 반올림한다(545.2ml는 545ml).
- 100g 안에 들어갈 수 없는 값은 비우고, 어느 값이 틀렸는지 모르면 그 음식을 뺀다.
"""
import collections
import csv
import io
import json
import os
import re
import sys

NUTRIENTS = ['탄수화물(g)', '당류(g)', '단백질(g)', '지방(g)', '포화지방산(g)', '트랜스지방산(g)', '콜레스테롤(mg)', '나트륨(mg)']
CARB, SUGAR, PROTEIN, FAT, SAT = range(5)
KCAL_PER_G = {CARB: 4, SUGAR: 4, PROTEIN: 4, FAT: 9, SAT: 9}
NO_COMPANY = ('', '해당없음')
SET = '간편조리세트'


def number(text):
    text = (text or '').strip()
    if not text:
        return None
    value = float(text)
    return int(value) if value == int(value) else value


def portion(row):
    """1인분(1개)의 양. 모르면 None"""
    m = re.fullmatch(r'([\d.]+)\s*(g|ml)', row['식품중량'].strip().lower())
    amount = number(m[1]) if m else None
    if not amount or amount == 100:
        return None
    return round(amount) if amount > 100 else amount


def origin(row):
    text = row['식품기원명']
    return '외식' if text.startswith('외식') else '가정식' if text.startswith('가정식') else '급식' if '급식' in text else ''


def clean(text):
    text = text.replace('핫(HOT)', '핫').replace('아이스(ICED)', '아이스').replace('ㆍ', '·')
    return re.sub(r'\s+', ' ', text).strip()


def names(row, company):
    """화면에 보일 이름과 음식 종류"""
    head, *rest = [clean(p) for p in row['식품명'].split('_')]
    rest = [p for p in rest if p != SET]
    if not rest:
        return head, head
    if company:
        return ' '.join(rest), head
    return '%s (%s)' % (head, ', '.join(rest)), head


def unit(row, name, company, amount):
    """양을 세는 단위. '인분'이면 일반 음식, 나머지는 포장 단위"""
    group = row['식품대분류명']
    if row['대표식품명'] == '피자':
        return '조각' if '조각' in name else '판' if amount >= 300 else '개'
    if group == '음료 및 차류':
        return '잔'
    if group in ('빵 및 과자류', '유제품류 및 빙과류'):
        return '개'
    return '팩' if company else '인분'


def check(kcal, values):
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
        group.sort(key=lambda r: (portion(r) is None, '분석' not in r['식품기원명'], '산업체' not in r['식품기원명'], '중고등' not in r['식품기원명'], portion(r) or 0))
        top = [r for r in group if portion(r) and r['식품기원명'] == group[0]['식품기원명']]
        return top[len(top) // 2] if top else group[0]
    by = collections.defaultdict(list)
    for r in rows:
        by[origin(r)].append(r)
    kept = [r for r in (best(by['외식']), best(by['가정식']), best(by[''])) if r]
    meal = best(by['급식'])
    if meal and (not kept or (portion(meal) and not any(portion(r) for r in kept))):
        kept.append(meal)
    return kept


def main(src, out):
    with open(src, 'rb') as f:
        raw = f.read()
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp949')
    rows = list(csv.DictReader(io.StringIO(text, newline='')))
    common = collections.defaultdict(list)
    chosen = []
    for r in rows:
        if r['업체명'].strip() in NO_COMPANY:
            common[r['식품명']].append(r)
        else:
            chosen.append(r)
    company_rows = len(chosen)
    for group in common.values():
        chosen.extend(pick_common(group))

    foods, dropped, blanked = [], [], 0
    labels, kinds, units = {}, {}, {}
    def index(table, key):
        return table.setdefault(key, len(table))
    for r in chosen:
        company = '' if r['업체명'].strip() in NO_COMPANY else clean(r['업체명'])
        kcal = number(r['에너지(kcal)'])
        before = [number(r[c]) for c in NUTRIENTS]
        values = check(kcal, before[:])
        if values is None:
            dropped.append(r['식품명'])
            continue
        blanked += values != before
        name, kind = names(r, company)
        amount = portion(r)
        base = r['영양성분함량기준량'].strip().lower()
        if base not in ('100g', '100ml'):
            raise SystemExit('모르는 기준량: ' + base)
        row = [r['식품코드'], name, index(kinds, kind), index(labels, company or origin(r)), int(bool(company)),
               int(base == '100ml'), index(units, unit(r, name, company, amount) if amount else ''), amount or 0, kcal] + values
        while row[-1] is None:
            row.pop()
        foods.append(row)
    if len({f[0] for f in foods}) != len(foods):
        raise SystemExit('식품코드가 겹친다')

    head = {'source': rows[0].get('출처명', ''), 'date': rows[0].get('데이터기준일자', ''), 'kinds': list(kinds), 'labels': list(labels), 'units': list(units)}
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* food-data/convert.py가 만든 파일. 직접 고치지 않는다.\n'
                '   줄: 코드, 이름, 종류, 업체·구분, 업체 음식인지, ml인지, 단위, 1단위의 양, 100g(ml)당 kcal·탄수화물·당류·단백질·지방·포화지방·트랜스지방·콜레스테롤·나트륨 */\n')
        f.write('(window.FOOD_DATA = window.FOOD_DATA || []).push(' + dump(head)[:-1] + ',"foods":[\n')
        f.write(',\n'.join(dump(x) for x in foods))
        f.write('\n]});\n')
    print('원본 %d줄 → 음식 %d개 (업체 %d줄, 일반 %d줄에서 %d개)' % (len(rows), len(foods), company_rows, len(rows) - company_rows, len(chosen) - company_rows))
    print('들어갈 수 없는 값을 비운 음식 %d개, 뺀 음식 %d개: %s' % (blanked, len(dropped), ', '.join(dropped)))
    print('1인분을 모르는 음식 %d개' % sum(not f[7] for f in foods))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
