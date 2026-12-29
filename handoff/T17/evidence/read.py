"""只读解析 05-02 至 05-07 的原始单元格，供 T17 离线复核。"""
from pathlib import Path
from zipfile import ZipFile
import re
import json
from xml.etree import ElementTree as ET

def table(data):
    rows = []
    for row in ET.fromstring(data).findall('.//{*}sheetData/{*}row'):
        cells = {}
        for cell in row.findall('{*}c'):
            col = re.match('[A-Z]+', cell.get('r'))[0]
            kind = cell.get('t', 'n')
            if cell.find('{*}f') is not None or kind not in ('inlineStr', 'n'):
                raise ValueError(cell.get('r'))
            if kind == 'inlineStr':
                cells[col] = ''.join(t.text or '' for t in cell.iterfind('.//{*}t'))
            elif cell.findtext('{*}v'):
                cells[col] = json.loads(cell.findtext('{*}v'))
        if not cells:
            continue
        if not rows:
            header = cells
            if len(set(header.values())) != len(header):
                raise ValueError('重复列名')
            rows.append(header)
        else:
            rows.append({header[k]: v for k, v in cells.items()})
    return rows[1:]

books = {}
for path in sorted(Path('handoff/T17/input').glob('05-0*.xlsx')):
    book = books[path.name[4]] = {}
    with ZipFile(path) as z:
        rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        for sheet in ET.fromstring(z.read('xl/workbook.xml')).findall('.//{*}sheet'):
            target = rels[next(v for k,v in sheet.items() if k.endswith('}id'))]
            file = target[1:] if target.startswith('/') else 'xl/' + target
            book[sheet.get('name')] = table(z.read(file))
print(json.dumps(books,ensure_ascii=False))
