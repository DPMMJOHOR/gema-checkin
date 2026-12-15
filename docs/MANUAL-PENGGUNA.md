---
title: MANUAL PENGGUNA — Sistem Daftar Masuk QR GEMA 2026
date: 2026-12-15
version: 1.0
audience: Jawatankuasa & Petugas Pintu, PROGRAM GERAKAN EKONIAGA MADANI 2026
---

# MANUAL PENGGUNA
## Sistem Daftar Masuk QR — PROGRAM GERAKAN EKONIAGA MADANI 2026

**Program:** PROGRAM GERAKAN EKONIAGA MADANI 2026 (GEMA)
**Tarikh:** 17 Disember 2026
**Tempat:** KSL Resort & Hotel, Johor Bahru
**Anjuran:** Dewan Perniagaan Melayu Malaysia (DPMM) Cawangan Johor

---

## 1. Pengenalan

Sistem ini membolehkan tetamu **mendaftar masuk sendiri** menggunakan telefon
masing-masing — tanpa aplikasi, tanpa log masuk, tanpa barisan panjang di kaunter.

**Aliran ringkas:**

1. Tetamu mengimbas **kod QR** yang dipamerkan di pintu masuk.
2. Pelayar telefon terbuka ke halaman daftar masuk.
3. Tetamu menaip **No. Telefon** ATAU **No. Kad Pengenalan** yang didaftarkan.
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

### Langkah 2 — Masukkan No. Telefon atau No. IC

Taip **salah satu** nombor yang anda gunakan semasa mendaftar:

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

### Skrin Merah: TIADA DALAM REKOD

![Tiada dalam rekod](screenshots/06-tiada-rekod.png)

Maksudnya nombor yang ditaip **tidak sepadan** dengan mana-mana rekod
pendaftaran. Kemungkinan:

- Anda mendaftar menggunakan nombor telefon lain
- Berlaku kesilapan taip semasa mengisi borang pendaftaran
- Pendaftaran belum diterima

**Tindakan:** Sila ke **Kaunter Semakan / Urus Setia** di sebelah pintu masuk.
Petugas akan mengesahkan dan mendaftarkan anda secara manual.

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

- **Ringkasan** — jumlah pendaftar dan jumlah yang telah HADIR (kemas kini
  automatik setiap 30 saat)
- **Kotak carian** — cari mengikut nama, IC, telefon, atau perniagaan
- **Senarai peserta** — status setiap peserta (HADIR / BELUM)

### 3.3 Mendaftarkan Tetamu Secara Manual

Gunakan apabila: IC tersalah taip dalam borang · tetamu tiada telefon/data ·
tetamu mendapat skrin merah tetapi memang berdaftar.

1. Taip nama / IC / telefon tetamu dalam kotak carian.
2. Tekan **SAHKAN MASUK** pada baris peserta.
3. Status bertukar **HADIR** dengan catatan masa.
4. Tetamu boleh imbas semula QR — skrin hijau "HADIR" akan muncul
   sebagai pas masuk.

### 3.3b Pendaftaran Walk-in (Tetamu Tidak Berdaftar)

Tetamu yang **tidak ada dalam senarai** (skrin merah "TIADA REKOD PENDAFTARAN")
boleh didaftarkan di tempat — **hanya oleh Urus Setia**:

1. Tekan butang hijau **+ WALK-IN** di konsol.
2. Isi **Nama Penuh** dan **No. Telefon** (wajib); IC dan Perniagaan opsyenal.
3. Tekan **DAFTAR** — rekod baharu ditambah ke senarai dengan penanda
   kuning `WALK-IN`.
4. Terus tekan **SAHKAN MASUK** pada baris tersebut, atau minta tetamu
   melalui proses QR biasa.

**Had:** maksimum **30 peserta walk-in** (ditetapkan dalam CONFIG `WALKIN_MAX`).
Apabila had dicapai, sistem memaparkan "Had walk-in telah dicapai" — ubah
nilai CONFIG untuk menambah had.

**Perlindungan duplikat:** jika no. telefon telah berdaftar, sistem menolak
dan memaparkan nama pemilik nombor — cari nama tersebut dan SAHKAN MASUK.

### 3.4 Jadual Warna Skrin (Rujukan Petugas Pintu)

| Warna skrin | Maksud | Tindakan petugas |
|---|---|---|
| **HIJAU** — SELAMAT DATANG | Baru sahaja daftar masuk | Pastikan jam bergerak → benarkan masuk + beri doorgift |
| **HIJAU** — HADIR | Sudah daftar masuk awal tadi | Semak masa tertera → masih sah, benarkan masuk + doorgift (satu sahaja) |
| **MERAH** — TIADA DALAM REKOD | Nombor tiada dalam senarai | Jangan benarkan masuk — hantar ke Kaunter Semakan |
| **BELUM DIBUKA / DITUTUP** | Di luar waktu pendaftaran | Rujuk Urus Setia |

### 3.5 Mengesan Skrin Palsu

Skrin hijau boleh direka menggunakan tangkapan layar. Sebelum memberi doorgift:

1. **Lihat jam MASA SEMASA** — ia berdetik setiap saat. Tangkapan layar kaku.
2. Skrol atau sentuh skrin — halaman web sebenar boleh bergerak, gambar tidak.

---

## 4. Rujukan Teknikal (Setiausaha)

### 4.1 Helaian Data — `GEMA 2026 - Check-in Data`

| Tab | Kandungan |
|---|---|
| `Sheet1` | Data pendaftar (auto-selari dengan borang pendaftaran). Lajur H: `STATUS_KEHADIRAN`, I: `MASA_MASUK`, J: `KAUNTER_NOTES` — **jangan ubah lajur H–J secara manual** |
| `CONFIG` | Tetapan waktu buka/tutup pendaftaran masuk |
| `LOG` | Rekod semua percubaan daftar masuk (IC disembunyikan) — untuk audit & pertikaian |

### 4.2 Menukar Waktu Pendaftaran (CONFIG)

Dalam tab `CONFIG`:

| Sel | Nilai | Format |
|---|---|---|
| B1 (`CHECKIN_OPEN`) | `2026-12-17 07:00` | `yyyy-MM-dd HH:mm` masa Malaysia |
| B2 (`CHECKIN_CLOSE`) | `2026-12-17 13:00` | Sama |
| `WALKIN_MAX` | `30` | Bilangan maksimum pendaftaran walk-in di tempat |

Kosongkan kedua-dua nilai untuk membuka pendaftaran tanpa had masa
(contoh: semasa latihan/ujian).

### 4.3 Semakan Akhir Sebelum Hari Program

- [ ] `CHECKIN_OPEN` / `CHECKIN_CLOSE` disahkan dalam tab CONFIG
- [ ] PIN Urus Setia diketahui petugas kaunter (disimpan dalam Script Properties,
      bukan dalam repo)
- [ ] Kod QR kepada `https://dpmmjohor.github.io/gema-checkin/` dijana dan dicetak (A3)
- [ ] Satu salinan cetak senarai peserta penuh sebagai sandaran jika internet
      terputus — tanda nama dengan pen, kemas kini helaian selepas program
- [ ] Petugas pintu diberi taklimat jadual warna skrin (seksyen 3.4) dan cara
      mengesan skrin palsu (seksyen 3.5)

### 4.4 Jika Sistem Tergendala Sepenuhnya

1. Semak konsol Urus Setia — jika ia masih berfungsi, daftarkan semua tetamu
   melalui carian nama di `staff.html`.
2. Jika API turut terputus: guna **senarai cetakan**, tandakan kehadiran
   dengan pen, dan kemas kini `STATUS_KEHADIRAN` dalam Sheet1 selepas program.

---

*Manual ini disediakan oleh Jawatankuasa Teknikal GEMA 2026 — DPMM Cawangan Johor.*
