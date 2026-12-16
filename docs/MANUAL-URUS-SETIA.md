# MANUAL URUS SETIA — Pintu Masuk GEMA 2026

*Halaman ini untuk petugas di pintu masuk dewan, 17 Disember 2026.*

## Peranan

| Petugas | Tempat | Tugas |
|---|---|---|
| 2 usher | Pintu utama dewan | Lihat skrin telefon tetamu — benarkan masuk |
| 2 Urus Setia | Kaunter Semakan (tepi pintu) | Selesaikan skrin merah, daftar walk-in, guna `staff.html` |

## Apa yang tetamu buat

Imbas QR → masuk no. telefon **atau** IC → tekan **HADIR** → tunjuk skrin kepada petugas.

## Maksud warna skrin

| Warna | Maksud | Tindakan usher |
|---|---|---|
| 🟢 **HIJAU** — "SELAMAT DATANG" | Baru sahaja mendaftar masuk | **Cek jam berdetik** (`MASA SEMASA` bergerak). Sah → benar masuk + beri doorgift |
| 🟢 **HIJAU** — "HADIR" | Sudah check-in awal tadi | Masih sah berdaftar — semak masa tertera; benar masuk + doorgift (setiap tetamu **satu** sahaja) |
| 🔴 **MERAH** — "TIADA REKOD PENDAFTARAN" | IC/telefon tiada dalam senarai | **Jangan benar masuk** — hantar ke Kaunter Semakan (boleh daftar walk-in) |
| 🟠 **BELUM DIBUKA / DITUTUP** | Di luar waktu check-in | Rujuk Urus Setia |

## Tipuan skrin (penting!)

Skrin hijau boleh direka. Sebelum beri doorgift, pastikan:
1. **Jam `MASA SEMASA` berdetik** — masa berubah setiap saat (screenshot akan kaku).
2. Tap/skrol skrin — ia halaman web sebenar, bukan gambar.

## Kaunter Semakan — `staff.html`

Bila: IC tersalah taip dalam borang · tetamu tiada telefon/data · pertikaian "saya memang daftar".

1. Buka `staff.html` pada telefon/tablet → masukkan **PIN Urus Setia** (diberi oleh setiausaha).
2. Taip nama / IC / telefon / perniagaan dalam kotak carian.
3. Tekan **SAHKAN MASUK** pada baris peserta → status bertukar HADIR.
4. Tetamu tunjuk skrin hijau kepada usher seperti biasa.

**Butang lain di konsol:**

| Butang | Fungsi |
|---|---|
| **+ WALK-IN** | Daftar tetamu yang tidak berdaftar (had 94 — lihat `WALKIN_MAX` dalam CONFIG). Nama + telefon atau IC wajib. |
| **EDIT** | Betulkan nama/IC/telefon/perniagaan yang tersalah taip |
| **LAPORAN** | Jana laporan kehadiran penuh — muat turun CSV atau cetak PDF |

## Kes-kes biasa

- **"Saya daftar guna telefon suami"** — cari nombor telefon atau nama dalam `staff.html`, SAHKAN MASUK secara manual.
- **Dua nama keluar untuk satu nombor** — sistem akan minta tetamu pilih nama sendiri.
- **"Skrin saya hijau HADIR tapi saya baru sampai"** — mungkin telah check-in dari rumah;
  semak masa tertera. Jika masa itu sebelum ketibaan mereka, Urus Setia sahkan manual sahaja.
- **"Nama saya takde dalam senarai"** — cari dulu dalam `staff.html`; jika benar tiada,
  gunakan **+ WALK-IN** (had 94 orang).
- **Internet terputus / API rosak** — guna **senarai cetakan**; tandakan nama dengan pen,
  kemaskini sheet selepas program.

## Jawatankuasa teknikal

- Sheet rujukan: `GEMA 2026 - Check-in Data` — `Sheet1` (pendaftar, lajur H–J),
  `WALKIN` (peserta di tempat), `LOG` (audit), `CONFIG` (tetapan)
- Tab `LOG`: rekod semua cubaan check-in (untuk pertikaian)
- PIN staff: dalam Script Properties — minta setiausaha jika lupa
