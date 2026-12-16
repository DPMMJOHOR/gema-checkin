#!/usr/bin/env python3
# GEMA 2026 — senarai semua baris bermasalah dalam satu fail Excel
# Output: docs/GEMA-PROBLEMATIC-LIST.xlsx (satu sheet, kolum MASALAH)
import openpyxl, re, os, sys
from collections import defaultdict

os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '../docs/BORANG PENDAFTARAN GEMA (Responses) (1) - Version 2.xlsx'
OUT = sys.argv[2] if len(sys.argv) > 2 else '../docs/GEMA-PROBLEMATIC-LIST.xlsx'

def digs(v):
    return re.sub(r'\D', '', str(v or ''))

def norm_phone(raw):
    d = digs(raw)
    if d.startswith('60') and len(d) >= 10:
        d = '0' + d[2:]
    return d

def norm_name(raw):
    return ' '.join(str(raw or '').upper().split())

wb = openpyxl.load_workbook(SRC)
ws = wb['Form Responses 1']
rows = []  # (rownum, ts, nama, ic_raw, tel_raw, daerah, perniagaan, agensi)
for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
    rows.append((i,) + tuple(r)[:7])

# --- indeks untuk pengesanan pendua/kongsi ---
by_ic = defaultdict(list)
by_phone = defaultdict(list)
for (i, ts, nama, ic, tel, daerah, per, ag) in rows:
    icd = digs(ic)
    if len(icd) == 12:
        by_ic[icd].append((i, norm_name(nama)))
    ph = norm_phone(tel)
    if ph:
        by_phone[ph].append((i, norm_name(nama)))

def same_person(a, b):
    # nama sepadan selepas normalisasi (sama atau subset token)
    if a == b:
        return True
    ta, tb = set(a.split()), set(b.split())
    return bool(ta) and bool(tb) and (ta <= tb or tb <= ta)

dup_ic_rows = {}       # rownum -> list of names in group
shared_ic_rows = {}    # rownum -> list of names in group
for icd, grp in by_ic.items():
    if len(grp) < 2:
        continue
    names = [n for _, n in grp]
    base = names[0]
    if all(same_person(base, n) for n in names[1:]):
        for i, _ in grp:
            dup_ic_rows[i] = names
    else:
        for i, _ in grp:
            shared_ic_rows[i] = names

shared_ph_rows = {}
for ph, grp in by_phone.items():
    if len(grp) < 2:
        continue
    names = [n for _, n in grp]
    base = names[0]
    if not all(same_person(base, n) for n in names[1:]):
        for i, _ in grp:
            shared_ph_rows[i] = names

OUTSIDE = {'MELAKA', 'KEDAH', 'JITRA', 'PERLIS', 'PERAK', 'SELANGOR',
           'KUALA LUMPUR', 'PUTRAJAYA', 'NEGERI SEMBILAN', 'PAHANG',
           'TERENGGANU', 'KELANTAN', 'PULAU PINANG', 'SABAH', 'SARAWAK'}

DISTRICTS = ['JOHOR BAHRU', 'KULAI', 'KOTA TINGGI', 'PONTIAN', 'KLUANG',
             'MUAR', 'BATU PAHAT', 'SEGAMAT', 'PASIR GUDANG', 'TANGKAK',
             'MERSING', 'SKUDAI', 'TEBRAU', 'MASAI', 'GELANG PATAH',
             'BANDAR PENAWAR', 'PAGOH', 'JOHOR']
def is_outside(d):
    d = norm_name(d)
    if not d:
        return False
    if any(k in d for k in DISTRICTS):
        return False
    return any(k in d for k in OUTSIDE) or True  # tak sepadan daerah Johor -> semak

# Johor suburb/district keywords — anything not matching these AND not empty is suspect
JOHOR_HINT = DISTRICTS + ['JB', 'BAHRU', 'BHARU', 'BAGRU', 'BAHARU', 'TINGHI',
                          'ISKANDAR', 'AUSTIN', 'PERMAS', 'PLENTONG', 'ULU TIRAM',
                          'SENAI', 'SELONG', 'LAYANG', 'AYER HITAM', 'YONG PENG',
                          'BENUT', 'SIMPANG RENGGAM', 'LABIS', 'BUKIT GAMBIR',
                          'SUNGAI MATI', 'ENDAU', 'KAHANG', 'PALOH']
def suspect_daerah(d):
    d = norm_name(d)
    if not d:
        return False
    return not any(k in d for k in JOHOR_HINT)

PRIORITY = {
    'IC KONGSI': 0, 'IC TIDAK SAH': 1, 'PENDUA IC': 2,
    'TIADA IC & TELEFON': 3, 'TIADA IC': 4, 'TIADA TELEFON': 5,
    'TELEFON TIDAK SAH': 6, 'TELEFON KONGSI': 7, 'DAERAH LUAR JOHOR': 8,
}

issues = []  # (prio, rownum, issue, nama, ic, tel, daerah, agensi, action)

for (i, ts, nama, ic, tel, daerah, per, ag) in rows:
    icd = digs(ic)
    ph = norm_phone(tel)
    ic_blank = not str(ic or '').strip()
    tel_blank = not str(tel or '').strip()
    found = []

    if i in shared_ic_rows:
        found.append(('IC KONGSI', 'Tentukan IC sebenar — 2 nama berbeza kongsi ' +
                      icd + ' (' + ' / '.join(shared_ic_rows[i]) + ')'))
    if i in dup_ic_rows:
        found.append(('PENDUA IC', 'Pendaftaran berulang orang sama — simpan satu (terkini)'))

    if ic_blank and tel_blank:
        found.append(('TIADA IC & TELEFON', 'Kutip No. IC atau No. Telefon — check-in konsol Urus Setia sahaja'))
    else:
        if ic_blank:
            found.append(('TIADA IC', 'Kutip No. IC (check-in masih boleh guna telefon)'))
        elif len(icd) != 12:
            found.append(('IC TIDAK SAH', 'Nilai IC "' + str(ic).strip() + '" tidak 12 digit — sahkan & betulkan'))
        if tel_blank:
            found.append(('TIADA TELEFON', 'Kutip No. Telefon (check-in masih boleh guna IC)'))
        elif not (9 <= len(ph) <= 11):
            found.append(('TELEFON TIDAK SAH', 'Nilai telefon "' + str(tel).strip() + '" tidak sah — betulkan'))

    if i in shared_ph_rows:
        found.append(('TELEFON KONGSI', 'Telefon sama 2 nama (' + ' / '.join(shared_ph_rows[i]) +
                      ') — cari guna IC, bukan telefon'))

    if suspect_daerah(daerah):
        found.append(('DAERAH LUAR JOHOR', 'Daerah "' + str(daerah).strip() + '" — sahkan peserta luar Johor'))

    for iss, act in found:
        issues.append((PRIORITY[iss], i, iss,
                       str(nama or '').strip(), str(ic or '').strip(),
                       str(tel or '').strip(), str(daerah or '').strip(),
                       str(ag or '').strip(), act))

issues.sort(key=lambda x: (x[0], x[1]))

out = openpyxl.Workbook()
o = out.active
o.title = 'BARIS BERMASALAH'
o.append(['NO', 'BARIS_EXCEL', 'MASALAH', 'NAMA PESERTA', 'NO KAD PENGENALAN',
          'NO TELEFON', 'DAERAH', 'AGENSI/PERTUBUHAN', 'TINDAKAN'])
for n, (p, i, iss, nama, ic, tel, daerah, ag, act) in enumerate(issues, start=1):
    o.append([n, i, iss, nama, ic, tel, daerah, ag, act])

for col, w in zip('ABCDEFGHI', (5, 12, 20, 42, 20, 16, 22, 28, 60)):
    o.column_dimensions[col].width = w
o.freeze_panes = 'A2'
o.auto_filter.ref = 'A1:I' + str(o.max_row)

out.save(OUT)

from collections import Counter
c = Counter(x[2] for x in issues)
print('saved', OUT)
print('total flagged rows:', len(set(x[1] for x in issues)), '| total issues:', len(issues))
for k, v in sorted(c.items(), key=lambda kv: PRIORITY[kv[0]]):
    print(f'  {k}: {v}')
