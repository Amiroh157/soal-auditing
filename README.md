# Berkas belajar · Laboratorium auditing

Situs belajar mandiri berbahasa Indonesia untuk konteks EACC4417: **9 bab**, **2 paket × 40 soal**,
**100 menit per paket**, pembahasan dan hasil per bab.

**Situs:** https://amiroh157.github.io/soal-auditing/

Tidak berafiliasi dengan Universitas Terbuka, IAPI, atau Kemenkeu. Bukan bank soal resmi UT.
Sembilan bab adalah susunan editorial, bukan klaim sembilan modul resmi EACC4417.
Delapan slide pengguna diringkas, tidak dipublikasikan ulang. Tambahan riset dan koreksi konsep
dijelaskan di halaman `/sumber/`, dengan rujukan tiap bab dan tiap pembahasan soal.
Semua perusahaan dan angka pada kasus merupakan ilustrasi pembelajaran.

## Revisi soal versi 2

Seluruh 80 soal awal diganti kasus orisinal untuk latihan persiapan UAS Akuntansi tingkat lanjut,
bukan sekadar ditambah beberapa soal sulit. Rancangan mengikuti lingkup daftar isi EACC4417 UT,
delapan bahan pengguna, dan prinsip Standar Audit yang dirujuk di pembahasan.

- **Paket A:** prosedur, bukti, pengujian siklus, dan rekonsiliasi.
- **Paket B:** temuan, jurnal koreksi, evaluasi materialitas, dan pelaporan.
- **Tiap paket:** 7 penerapan, 14 analisis, 14 perhitungan, 5 keputusan opini/pelaporan.
  Klasifikasi menunjukkan kompetensi dominan; satu kasus dapat menguji beberapa kompetensi.
- Sembilan bab tetap mendapat 4 atau 5 soal per paket. Semua soal berdiri sendiri untuk randomisasi.
- Pengecoh menggunakan prosedur yang salah sasaran, beda periode, kekeliruan perhitungan atau jurnal,
  serta perbedaan salah saji dan keterbatasan bukti. Tidak ada soal definisi langsung.
- Rancangan dan batasan juga tersedia di `/sumber/#rancangan-soal`.

Tidak ada naskah atau kisi-kisi UAS resmi yang digunakan sebagai dasar pencocokan. Kemiripan dengan
ujian aktual tidak dapat dijamin, dan kesulitan belum divalidasi UT atau diuji secara psikometrik.
Kasus going concern yang secara eksplisit menyebut SA 570 (Revisi 2021) mengikuti pendekatan versi itu.
Perhitungan menyebut asumsi akuntansi yang diperlukan; persentase materialitas/kerugian bukan tarif wajib.

`EXAM_VERSION = 2` mencegah penggunaan kunci baru pada percobaan versi 1. Percobaan dan hasil lama
tidak ditampilkan sebagai hasil paket baru; mulai ujian mengganti data lama paket tersebut.
Penanda bab selesai tidak dihapus. Timer tetap 100 menit.

## Menjalankan

Node.js 24 LTS atau lebih baru.

```sh
npm ci
npm run dev
```

## Build dan pemeriksaan

```sh
npm test
npm run build
npm run preview
```

Buka `http://localhost:4400/soal-auditing/`. Untuk browser tests:

```sh
npx playwright install chromium
npm run test:browser
```

Astro menghasilkan HTML statis di `dist/`. Tidak ada backend, akun, analytics, atau API berbayar.
Font Manrope dan Newsreader di-host sendiri, diunduh dari Google Fonts (SIL Open Font License).

## Publikasi

Workflow `.github/workflows/pages.yml` menguji, membangun, dan mengirim `dist/` ke GitHub Pages
pada push ke `main`. Aktifkan Settings → Pages → Source: GitHub Actions.
Jika nama repo berubah, perbarui `base` di `astro.config.mjs`, URL di `src/data/site.ts`,
path font di CSS, serta `public/robots.txt`.

## Isi yang bisa diedit

- `src/data/site.ts`: seluruh materi, metadata, sumber.
- `src/data/questions.mjs`: 80 soal orisinal, kunci, pembahasan, rujukan.
- `src/scripts/exam-core.mjs`: aturan timer dan skor.
- `src/styles/site.css`: sistem visual.
- `DESIGN.md`: konsep, keputusan, batasan.

Saat struktur soal berubah, naikkan `EXAM_VERSION` agar percobaan lama tidak dibaca sebagai format baru.

## Perilaku ujian

- Urutan soal diacak, opsi tetap A–D.
- Timer menggunakan deadline waktu perangkat, bukan jumlah tick. Refresh, pindah tab,
  atau menutup halaman tidak menjeda waktu.
- Jawaban kosong dan salah bernilai 0; benar 1; nilai = benar / 40 × 100.
- Jawaban disimpan setelah perubahan dan dinavigasi dengan ID soal.
- Kedaluwarsa otomatis selesai saat tab kembali aktif atau halaman dibuka lagi.
- Hanya hasil terakhir tiap paket disimpan. Mengulang mengganti hasil setelah konfirmasi.
- Penyimpanan rusak/versi berbeda ditolak. Tab lain mendapat pembaruan lewat storage event.
- Hasil menampilkan seluruh 40 pembahasan, filter salah/kosong dan ragu, serta diagnosis per bab.

Progres dan hasil berada di localStorage browser, tidak lintas perangkat. Halaman Sumber menyediakan
penghapusan data situs ini tanpa menghapus data situs lain. Bila storage diblokir, peringatan tampil.
Situs statis bukan platform ujian berpengawasan: kunci tersedia pada kode, waktu dan penyimpanan lokal
dapat diubah. Gunakan untuk belajar, bukan penilaian resmi.

## Asumsi dan batasan

Durasi 100 menit ditetapkan pengguna, bukan klaim durasi universal ujian UT. Instruksi PRATON, template,
versi ATLAS, jadwal, dan pengumpulan tetap mengikuti LMS resmi. Materi merupakan ringkasan prinsip;
pilih versi dan tanggal efektif Standar Audit sesuai periode perikatan untuk penggunaan profesional.
Tidak ada placeholder identitas, nilai akademik, kredensial, atau gambar klien. Hal yang perlu
diperbarui berkala: sumber dan revisi standar, instruksi PRATON resmi bila diberikan pengguna.
