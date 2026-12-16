#!/usr/bin/env python3
# GEMA 2026 — bersihkan senarai pendaftar (dedupe + normalisasi + tanda JEMPUTAN)
# Input : docs/BORANG PENDAFTARAN GEMA (Responses) (1) - Version 2.xlsx
# Output: docs/BORANG-GEMA-2026-CLEANED.xlsx
import openpyxl, re, os, sys
from collections import defaultdict

os.chdir(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if len(ARGS) > 0 else '../docs/BORANG PENDAFTARAN GEMA (Responses) (1) - Version 2.xlsx'
OUT = ARGS[1] if len(ARGS) > 1 else '../docs/BORANG-GEMA-2026-CLEANED.xlsx'

def digs(v): return re.sub(r'\D', '', str(v or ''))

def norm_phone(raw):
    d = digs(raw)
    if d.startswith('60') and len(d) >= 10:
        d = '0' + d[2:]
    return d

def norm_name(raw):
    return ' '.join(str(raw or '').upper().split())

def same_person(a, b):
    if a == b: return True
    ta, tb = set(a.split()), set(b.split())
    return bool(ta) and bool(tb) and (ta <= tb or tb <= ta)

# ---- daerah -> 10 daerah Johor ----
MAP = [
    (r'PASIR GUDANG|SKUDAI|TEBRAU|MASAI|GELANG PATAH|ISKANDAR|AUSTIN|JOHOR B|\bJB\b', 'JOHOR BAHRU'),
    (r'BANDAR PENAWAR|KOTA TINGG?I|KOTA TINGHI', 'KOTA TINGGI'),
    (r'\bKULAI\b|SENAI', 'KULAI'),
    (r'PONTIAN', 'PONTIAN'),
    (r'KLUANG', 'KLUANG'),
    (r'PAGOH|MUAR', 'MUAR'),
    (r'BATU PAHAT', 'BATU PAHAT'),
    (r'SEGAMAT', 'SEGAMAT'),
    (r'TANGKAK', 'TANGKAK'),
    (r'MERSING', 'MERSING'),
    (r'JITRA|KEDAH', 'KEDAH'),
    (r'MELAKA', 'MELAKA'),
]
def norm_daerah(raw):
    d = norm_name(raw)
    if not d: return ''
    for pat, canon in MAP:
        if re.search(pat, d):
            return canon
    return d  # ambiguous ('JOHOR', 'KULAI-KOTA TINGGI') — kekalkan, flag di laporan

wb = openpyxl.load_workbook(SRC)
ws = wb['Form Responses 1']
rows = [list(r) for r in ws.iter_rows(min_row=2, values_only=True)]
print('input rows:', len(rows))

# ---- dedupe IC: simpan baris TERKINI untuk orang yang sama ----
by_ic = defaultdict(list)
for idx, r in enumerate(rows):
    icd = digs(r[2])
    if len(icd) == 12:
        by_ic[icd].append(idx)

DEDUPE = '--dedupe' in sys.argv  # lalai: KEKALKAN semua baris (arahan pemilik)

drop = set()
dedupe_log = []
for icd, idxs in by_ic.items():
    if len(idxs) < 2: continue
    names = [norm_name(rows[i][1]) for i in idxs]
    if not all(same_person(names[0], n) for n in names[1:]):
        continue  # IC dikongsi orang berbeza — kekalkan semua, flag
    # simpan baris dgn nama paling lengkap (lebih token = carian nama lebih tepat);
    # seri -> timestamp terkini menang
    def key(i):
        ts = rows[i][0]
        ts = ts if ts is not None else __import__('datetime').datetime.min
        return (len(norm_name(rows[i][1]).split()), ts)
    keep = max(idxs, key=key)
    for i in idxs:
        if i != keep:
            dedupe_log.append((i + 2, icd, names[0], str(rows[i][0])))
            if DEDUPE:
                drop.add(i)

print('dupes removed:', len(drop))
kept = [r for i, r in enumerate(rows) if i not in drop]
print('kept rows:', len(kept))

# ---- tulis fail bersih ----
out = openpyxl.Workbook()
o = out.active
o.title = 'Form Responses 1'
o.append(['Timestamp', 'NAMA PESERTA', 'NO KAD PENGENALAN', 'NO TELEFON',
          'DAERAH', 'NAMA PERNIAGAAN', 'PERMOHONAN MENGIKUT AGENSI/PERTUBUHAN',
          'STATUS_KEHADIRAN', 'MASA_MASUK', 'KAUNTER_NOTES'])

stats = defaultdict(int)
for r in kept:
    ts, nama, ic, tel, daerah, per, ag = r[:7]
    nama_c = norm_name(nama)
    icd = digs(ic)
    ic_c = icd if len(icd) == 12 else (str(ic).strip() if ic else '')
    ph = norm_phone(tel)
    tel_c = ph if ph else (str(tel).strip() if tel and not ph else '')
    daerah_c = norm_daerah(daerah)
    ag_c = str(ag or '').strip()
    manual = ts is None
    if manual and not ag_c:
        ag_c = 'JEMPUTAN'
        stats['jemputan_flagged'] += 1
    if icd and len(icd) == 12: stats['ic_ok'] += 1
    if ph: stats['phone_norm'] += 1
    if not icd and not ph: stats['no_contact'] += 1
    o.append([ts, nama_c, ic_c, tel_c, daerah_c,
              str(per or '').strip() or None, ag_c or None, None, None, None])

for col, w in zip('ABCDEFGHIJ', (20, 42, 16, 15, 15, 28, 34, 16, 18, 16)):
    o.column_dimensions[col].width = w
o.freeze_panes = 'A2'
out.save(OUT)

print('saved', OUT)
for k, v in stats.items(): print(' ', k, v)
print('dedupe log:')
for d in dedupe_log: print('  row', d[0], d[1], '|', d[2], '| ts', d[3])
