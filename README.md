# Kas Rumah

[![Make the best household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Zicloed/kas-rumah/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Zicloed/kas-rumah/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga untuk satu keluarga: anggaran bulanan per kategori,
buku kas transaksi, jadwal tagihan rutin, tujuan tabungan, dan laporan tiga bulan —
semuanya berjalan dari berkas statis, tanpa jaringan, di desktop maupun telepon.

Keluarga contoh (fiktif): Keluarga Mahesa, Bandung, 4 anggota. Pemasukan
Rp 12.500.000/bulan (gaji + usaha sampingan), ditambah lembur Rp 750.000 pada
November 2026. Data tiga bulan — September sampai November 2026 — sudah terisi
sehingga setiap halaman menampilkan angka nyata, bukan placeholder.

## Yang ada di dalam

- **Beranda** — ringkasan bulan (pemasukan, pengeluaran, sisa, tingkat tabungan),
  donat belanja per kategori, anggaran paling ketat, tagihan bulan ini, dan
  transaksi terbaru.
- **Anggaran** — batas tiap kategori dengan bilah realisasi, bisa diubah langsung
  (tersimpan di peramban), plus panduan alokasi 50/30/20.
- **Transaksi** — buku kas lengkap dengan filter kategori, formulir tambah
  transaksi, dan hapus transaksi.
- **Tagihan** — jadwal tagihan rutin dengan status lunas/belum lunas yang bisa
  ditandai, plus perkiraan tagihan bulan depan.
- **Tabungan** — empat tujuan keluarga dengan progres dan formulir tambah dana.
- **Laporan** — grafik batang pengeluaran dan pemasukan tiga bulan, tabel
  ringkasan, lima kategori terbesar, dan kesimpulan bulan berjalan.

Semua perubahan (transaksi baru, ubah anggaran, tandai lunas, tambah dana)
tersimpan di `localStorage` peramban — tidak ada data yang dikirim ke mana pun.
Tombol **Reset contoh** di kepala halaman mengembalikan data awal.

## Menjalankan

```sh
node serve.ts
```

lalu buka http://localhost:8080. Pemilih bulan di kepala halaman beralih antara
September, Oktober, dan November 2026.

## Menyerahkan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `app/` dan `screenshots/` ke direktori keluaran dan menulis
`dossier.json` dengan `buildDossier` dari `vendor/makefun-frontend.ts`.

## Struktur

- `app/index.html` — kerangka halaman dan navigasi
- `app/style.css` — seluruh gaya, termasuk tata letak telepon
- `app/data.js` — data contoh: transaksi, tagihan, tujuan tabungan
- `app/format.js` — format rupiah, tanggal, dan persen
- `app/store.js` — keadaan, penyimpanan lokal, dan ringkasan bulan
- `app/charts.js` — grafik donat dan batang SVG tanpa pustaka
- `app/views.js` — tampilan Beranda
- `app/budget.js` — tampilan Anggaran
- `app/transactions.js` — tampilan Transaksi
- `app/bills.js` — tampilan Tagihan
- `app/goals.js` — tampilan Tabungan
- `app/reports.js` — tampilan Laporan
- `app/main.js` — router hash dan pemilih bulan
- `main.ts` — program penyerahan
- `screenshots/` — tangkapan layar situs yang sedang berjalan
