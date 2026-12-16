---
title: MANUAL PENGGUNA — Sistem Daftar Masuk QR GEMA 2026
date: 2026-12-15
version: 2.0
audience: Jawatankuasa & Petugas Pintu, PROGRAM GERAKAN EKONIAGA MADANI 2026
---

# MANUAL PENGGUNA
## Sistem Daftar Masuk QR — PROGRAM GERAKAN EKONIAGA MADANI 2026

**Program:** PROGRAM GERAKAN EKONIAGA MADANI 2026 (GEMA)
**Tarikh:** 17 Disember 2026
**Tempat:** KSL Resort & Hotel, Johor Bahru
**Dianjurkan oleh:** Majlis Amanah Rakyat (MARA)
**Dengan kerjasama:** Dewan Perniagaan Melayu Malaysia (DPMM) Negeri Johor

---

## 1. Pengenalan

Sistem ini membolehkan tetamu **mendaftar masuk sendiri** menggunakan telefon
masing-masing — tanpa aplikasi, tanpa log masuk, tanpa barisan panjang di kaunter.

**Aliran ringkas:**

1. Tetamu mengimbas **kod QR** yang dipamerkan di pintu masuk.
2. Pelayar telefon terbuka ke halaman daftar masuk.
3. Tetamu menaip **Nama**, **No. Telefon** ATAU **No. Kad Pengenalan** yang didaftarkan.
4. Sistem memaparkan rekod pendaftaran tetamu.
5. Tetamu menekan butang **HADIR**.
6. Skrin **hijau** (pas doorgift) dipaparkan — tetamu menunjukkannya kepada
   petugas untuk masuk dan menebus cenderahati.

**Pautan sistem:**

| Komponen | Pautan |
|---|---|
| Halaman tetamu (QR) | `https://dpmmjohor.github.io/gema-checkin/` |
| Konsol Urus Setia | `https://dpmmjohor.github.io/gema-checkin/staff.html` |
| Simpanan data | Google Sheet `GEMA 2026 - Check-in Data` |

---

## 2. Panduan Tetamu — Langkah demi Langkah

### Langkah 1 — Imbas Kod QR

Imbas kod QR di pintu masuk menggunakan kamera telefon. Pelayar akan terbuka ke
halaman pendaftaran.

![Halaman utama](screenshots/01-landing.png)

### Langkah 2 — Masukkan Nama, No. Telefon atau No. IC

Taip **nama penuh** anda, atau **salah satu** nombor yang anda gunakan semasa mendaftar:

- **No. Telefon** — contoh: `0112345678` (boleh juga dengan `6011...`)
- **No. Kad Pengenalan** — 12 digit tanpa sengkang, contoh: `800104035124`

Tekan butang **SEMAK REKOD**.

### Langkah 3 — Sahkan Rekod Anda

Sistem memaparkan nama anda (huruf besar), nama perniagaan dalam kurungan, dan
nombor IC yang dilindungi (sebahagian disembunyikan untuk keselamatan).

![Rekod ditemui](screenshots/02-rekod.png)

- Jika rekod betul → tekan butang hijau **HADIR**.
- Jika bukan nama anda → tekan **"Bukan saya — kembali"** dan semak semula nombor.

### Langkah 3b — Jika Dua Nama Keluar

Sesetengah nombor telefon dikongsi (contoh: suami-isteri atau dua pekerja satu
talian). Sistem akan memaparkan senarai nama — **pilih nama anda sendiri**.

![Pilih nama](screenshots/03-pilih-nama.png)

### Langkah 4 — Skrin Hijau: SELAMAT DATANG (Pas Doorgift)

![Pas doorgift](screenshots/04-welcome-pass.png)

Ini ialah **pas masuk anda**. Apa yang dipaparkan:

- Lencana **SELAMAT DATANG**
- **Nama penuh** anda
- **Nama perniagaan** dalam kurungan
- Agensi dan **masa daftar masuk** direkodkan
- **Jam masa semasa** yang bergerak (bukti skrin ini hidup, bukan tangkapan layar)

**Tunjukkan skrin ini kepada petugas** untuk masuk dewan dan menebus doorgift.
Tekan **Selesai** selepas selesai.

### Skrin Hijau: HADIR (Sudah Direkodkan)

Jika anda **sudah mendaftar masuk** sebelum ini, skrin hijau akan muncul dengan
lencana **HADIR** dan masa kehadiran asal anda.

![Telah direkodkan](screenshots/05-sudah-hadir.png)

Skrin ini **masih sah** sebagai bukti pendaftaran — tunjukkan kepada petugas.
Jika anda yakin ini kesilapan, rujuk Kaunter Semakan.

### Skrin Merah: TIADA REKOD PENDAFTARAN

![Tiada dalam rekod](screenshots/06-tiada-rekod.png)

Maksudnya nombor yang ditaip **tidak sepadan** dengan mana-mana rekod
pendaftaran. Kemungkinan:

- Anda mendaftar menggunakan nombor telefon lain
- Berlaku kesilapan taip semasa mengisi borang pendaftaran
- Pendaftaran belum diterima

**Tindakan:** Sila berjumpa dengan **Urus Setia** di Kaunter Semakan
bersebelahan pintu masuk — anda boleh didaftarkan sebagai **walk-in** di tempat
(tertakluk pada had 94 tempat).

### Skrin: BELUM DIBUKA / DITUTUP

![Ditutup](screenshots/07-ditutup.png)

Pendaftaran masuk hanya dibuka dalam tempoh rasmi program
(**7:00 pagi – 1:00 petang, 17 Disember 2026**). Di luar tempoh itu, butang
HADIR tidak akan berfungsi dan skrin ini dipaparkan.

---

## 3. Panduan Urus Setia — Kaunter Semakan

### 3.1 Membuka Konsol

Buka `https://dpmmjohor.github.io/gema-checkin/staff.html` pada telefon atau
tablet. Masukkan **PIN Urus Setia** apabila diminta (PIN disimpan dalam sesi —
tidak perlu masuk semula setiap kali).

### 3.2 Paparan Konsol

![Konsol Urus Setia](screenshots/08-staff-console.png)

Konsol memaparkan:

- **Ringkasan** — jumlah pendaftar, telah hadir, belum hadir, dan
  **walk-in (x/94)** (kemas kini automatik setiap 60 saat)
- **Kotak carian** — cari mengikut nama, IC, telefon, perniagaan, atau agensi
- **Senarai peserta** — status setiap peserta (HADIR / BELUM); peserta walk-in
  bertanda `WALK-IN` kuning
- Jika carian tiada padanan → dipaparkan `TIADA REKOD PENDAFTARAN` dengan
  panduan untuk guna butang **+ WALK-IN**

### 3.3 Mendaftarkan Tetamu Secara Manual (Sudah Berdaftar)

Gunakan apabila: IC tersalah taip dalam borang · tetamu tiada telefon/data ·
tetamu mendapat skrin merah tetapi memang berdaftar.

1. Taip nama / IC / telefon tetamu dalam kotak carian.
2. Tekan **SAHKAN MASUK** pada baris peserta.
3. Status bertukar **HADIR** dengan catatan masa.
4. Tetamu boleh imbas semula QR — skrin hijau "HADIR" akan muncul
   sebagai pas masuk.

### 3.4 Pendaftaran Walk-in (Tetamu Tidak Berdaftar)

Tetamu yang **tiada dalam senarai** (skrin merah "TIADA REKOD PENDAFTARAN")
boleh didaftarkan di tempat — **hanya oleh Urus Setia**:

![Borang walk-in](screenshots/10-walkin-form.png)

1. Tekan butang hijau **+ WALK-IN** di konsol.
2. Isi **Nama Penuh** dan **No. Telefon atau No. IC** (sekurang-kurangnya satu);
   Perniagaan opsyenal.
3. Tekan **DAFTAR** — rekod baharu disimpan dalam tab `WALKIN` dan muncul
   dalam senarai dengan penanda kuning `WALK-IN`.
4. Terus tekan **SAHKAN MASUK** pada baris tersebut, atau minta tetamu
   melalui proses QR biasa.

**Had:** maksimum **94 peserta walk-in** (tetapan `WALKIN_MAX` dalam tab
CONFIG). Apabila had dicapai, sistem memaparkan "Had walk-in telah dicapai" —
ubah nilai CONFIG untuk menambah had, tiada redeploy diperlukan.

**Perlindungan duplikat:** jika no. telefon/IC telah berdaftar, sistem menolak
dan memaparkan nama pemilik — cari nama tersebut dan SAHKAN MASUK.

### 3.5 Membetulkan Butiran Peserta (EDIT)

Jika ada kesilapan taip dalam data pendaftaran (nama, IC, telefon, perniagaan):

1. Cari peserta dalam senarai → tekan butang **EDIT** pada barisnya.
2. Borang terisi dengan maklumat sedia ada — betulkan yang perlu.
3. Tekan **SIMPAN** — rekod dikemas serta-merta.
4. Sistem menolak jika telefon/IC baharu itu milik peserta lain.

### 3.6 Menjana Laporan Kehadiran (LAPORAN)

Untuk laporan kepada jawatankuasa/selesai program:

![Laporan kehadiran](screenshots/09-laporan.png)

1. Tekan butang ungu **LAPORAN** di konsol.
2. Paparan laporan menunjukkan ringkasan (jumlah daftar, hadir, belum,
   walk-in) dan jadual penuh semua peserta dengan status + masa masuk + jenis.
3. **MUAT TURUN CSV** — fail Excel lengkap semua rekod.
4. **CETAK / PDF** — cetakan bersih tanpa skrin konsol.

### 3.7 Jadual Warna Skrin (Rujukan Petugas Pintu)

| Warna skrin | Maksud | Tindakan petugas |
|---|---|---|
| **HIJAU** — SELAMAT DATANG | Baru sahaja daftar masuk | Pastikan jam bergerak → benarkan masuk + beri doorgift |
| **HIJAU** — HADIR | Sudah daftar masuk awal tadi | Semak masa tertera → masih sah, benarkan masuk + doorgift (satu sahaja) |
| **MERAH** — TIADA REKOD PENDAFTARAN | Nombor tiada dalam senarai | Jangan benarkan masuk — hantar ke Kaunter Semakan (walk-in) |
| **BELUM DIBUKA / DITUTUP** | Di luar waktu pendaftaran | Rujuk Urus Setia |

### 3.8 Mengesan Skrin Palsu

Skrin hijau boleh direka menggunakan tangkapan layar. Sebelum memberi doorgift:

1. **Lihat jam MASA SEMASA** — ia berdetik setiap saat. Tangkapan layar kaku.
2. Skrol atau sentuh skrin — halaman web sebenar boleh bergerak, gambar tidak.

---

## 4. Rujukan Teknikal (Setiausaha)

### 4.1 Helaian Data — `GEMA 2026 - Check-in Data`

| Tab | Kandungan |
|---|---|
| `Sheet1` | Data pendaftar (auto-selari `IMPORTRANGE` dengan borang pendaftaran PUSMA). Lajur H: `STATUS_KEHADIRAN`, I: `MASA_MASUK`, J: `KAUNTER_NOTES` — **jangan ubah lajur H–J secara manual** |
| `WALKIN` | Peserta yang didaftarkan di tempat oleh Urus Setia — **jangan padam tab ini**; rekod walk-in mesti diasingkan daripada `Sheet1` supaya `IMPORTRANGE` tidak pecah |
| `CONFIG` | Tetapan waktu buka/tutup + had walk-in |
| `LOG` | Rekod semua percubaan daftar masuk (IC disembunyikan) — untuk audit & pertikaian |

### 4.2 Menukar Tetapan (CONFIG)

Dalam tab `CONFIG`:

| Kunci | Nilai asal | Fungsi |
|---|---|---|
| `CHECKIN_OPEN` | `2026-12-17 07:00` | Masa pendaftaran dibuka (`yyyy-MM-dd HH:mm`, masa Malaysia) |
| `CHECKIN_CLOSE` | `2026-12-17 13:00` | Masa pendaftaran ditutup |
| `WALKIN_MAX` | `94` | Had maksimum pendaftaran walk-in di tempat |
| `EVENT_MAX` | `440` | Kapasiti dewan keseluruhan — semua peserta (pra-daftar + walk-in). Sistem menolak walk-in apabila jumlah mencecah had ini. |

Kosongkan OPEN/CLOSE untuk membuka pendaftaran tanpa had masa (ujian).
Naikkan `WALKIN_MAX` jika lebih ramai walk-in dijangka — `EVENT_MAX` kekal sebagai siling kapasiti dewan.

### 4.3 Semakan Akhir Sebelum Hari Program

- [ ] `CHECKIN_OPEN` / `CHECKIN_CLOSE` disahkan dalam tab CONFIG
- [ ] `WALKIN_MAX` disahkan (asal: 94)
- [ ] **PIN Urus Setia ditukar** daripada `admin` kepada PIN sulit
      (Script Properties — minta setiausaha teknikal)
- [ ] Kod QR kepada `https://dpmmjohor.github.io/gema-checkin/` dijana dan
      dicetak (A3)
- [ ] Satu salinan cetak senarai peserta penuh sebagai sandaran jika internet
      terputus — tanda nama dengan pen, kemas kini helaian selepas program
- [ ] Petugas pintu diberi taklimat jadual warna skrin (seksyen 3.7) dan cara
      mengesan skrin palsu (seksyen 3.8)

### 4.4 Jika Sistem Tergendala Sepenuhnya

1. Semak konsol Urus Setia — jika ia masih berfungsi, daftarkan semua tetamu
   melalui carian nama di `staff.html`.
2. Jika API turut terputus: guna **senarai cetakan**, tandakan kehadiran
   dengan pen, dan kemas kini `STATUS_KEHADIRAN` dalam `Sheet1`/`WALKIN`
   selepas program.

### 4.5 Selepas Program (PDPA)

1. Jana **LAPORAN** → muat turun CSV sebagai rekod kehadiran rasmi.
2. Tukar link-sharing helaian kepada **Restricted** semula.
3. Data IC/telefon dalam `LOG` dan senarai adalah maklumat peribadi —
   hadkan akses dan hapuskan perkongsian yang tidak perlu.

---

*Manual ini disediakan oleh Jawatankuasa Teknikal GEMA 2026 — MARA dengan kerjasama DPMM Negeri Johor.*
