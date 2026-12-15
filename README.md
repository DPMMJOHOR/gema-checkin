# GEMA 2026 — Sistem Pendaftaran Masuk (QR Check-In)

Sistem check-in ringkas untuk **PROGRAM GERAKAN EKONIAGA MADANI 2026**
(17 Disember 2026 · KSL Resort & Hotel, Johor Bahru).

**Aliran tetamu:** Imbas QR → masukkan No. Telefon *atau* No. Kad Pengenalan →
rekod dijumpai → tekan **HADIR** → skrin "SELAMAT DATANG" ditunjukkan kepada
petugas untuk menebus doorgift.

## Seni Bina

| Lapisan | Platform | Fungsi |
|---|---|---|
| Pangkalan data | Google Sheet `BORANG PENDAFTARAN GEMA (Responses)` | Rekod borang + `STATUS_KEHADIRAN` (H), `MASA_MASUK` (I), `KAUNTER_NOTES` (J) |
| API | Google Apps Script (`Code.gs`) | `lookup` / `confirm` / `staff_list` / `staff_checkin` dengan `LockService` |
| Frontend | GitHub Pages (repo ini) | `index.html` (tetamu) + `staff.html` (konsol Urus Setia) |
| Tab tambahan | `LOG`, `CONFIG` (dicipta oleh `setup()`) | Log audit + tingkap masa check-in |

## Deployment

### 1. Apps Script (sekali sahaja)

1. Buka Google Sheet `BORANG PENDAFTARAN GEMA (Responses)` → **Extensions → Apps Script**.
   - Jika akses disekat (sheet dimiliki `pusmajdt@gmail.com`): cipta sheet baharu
     di bawah akaun sendiri, tarik data dengan `=IMPORTRANGE("URL","'Form Responses 1'!A:G")`,
     dan pasang Apps Script pada sheet baharu itu.
2. Tampal keseluruhan kandungan `Code.gs`.
3. Sahkan `SHEET_NAME` sepadan dengan nama tab sebenar (lalai: `Form Responses 1`).
4. Jalankan **`setup()`** sekali — ia mencipta tab `LOG` dan `CONFIG`.
5. **Project Settings → Script Properties** → tambah:
   `STAFF_PIN` = `<pin pilihan anda>` (jangan commit PIN ke repo).
6. **Deploy → New deployment → Web app** → *Execute as:* **Me** · *Who has access:* **Anyone** → salin URL `/exec`.

### 2. Frontend (GitHub Pages)

1. Dalam `index.html` dan `staff.html`, ganti `PASTE_YOUR_APPS_SCRIPT_EXEC_URL_HERE`
   dengan URL `/exec` tadi.
2. Push ke `main` → **Settings → Pages → Deploy from branch (main / root)**.
3. URL akhir: `https://<username>.github.io/gema-checkin/` — ini URL untuk QR poster.

### 3. Tingkap masa check-in (tab `CONFIG`)

| Kunci | Nilai lalai |
|---|---|
| `CHECKIN_OPEN` | `2026-12-17 07:00` |
| `CHECKIN_CLOSE` | `2026-12-17 13:00` |

Format `yyyy-MM-dd HH:mm` (masa Malaysia). Kosongkan untuk tanpa had.
Di luar tingkap ini, butang HADIR memaparkan "BELUM DIBUKA / TELAH DITUTUP".

## Ujian

```bash
node --test tests/event-utils.test.js
```

Ujian API langsung (selepas deploy):

```bash
curl -X POST "<EXEC_URL>" -d '{"action":"lookup","q":"<ic ujian>"}'
curl -X POST "<EXEC_URL>" -d '{"action":"confirm","q":"<ic ujian>","rowRef":<baris>}'
```

## Semakan sebelum hari program (16 Dis)

- [ ] Selesaikan IC kongsi `030604010400` (HAJAR HAZIQAH HAZIRAH / ROHAYAT BINTI DIN)
- [ ] Buang baris pendua sebenar
- [ ] Uji 5 IC + 5 nombor telefon sebenar dari sheet
- [ ] Cetak QR ke URL `index.html` (A3, kontras tinggi)
- [ ] Cetak 1 salinan senarai peserta (sandaran luar talian)
- [ ] Lihat `docs/MANUAL-URUS-SETIA.md` untuk taklimat petugas pintu
