# Catatan optimasi beranda SambasKu

Audit 2 Januari 2027 WIB · Lighthouse 13.9.1 · /id · [Build 37a395f](https://github.com/Han-ooman/web/commit/37a395f56de053147133d9bd900c17135fe6e520)

Pengukuran awal dilakukan sekali per perangkat dengan simulasi Lighthouse. Build lokal menggunakan SSR dan gzip. Perbedaan jaringan, cache, API dan versi aplikasi membatasi perbandingan langsung antarlingkungan.

| Lingkungan | Perangkat | Performa | Aksesibilitas | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Redesign lokal | Mobile | 68 | 100 | 92 | 100 |
| Redesign lokal | Desktop | 75 | 100 | 92 | 100 |
| Staging | Mobile | 62 | 100 | 100 | 66 |
| Staging | Desktop | 90 | 100 | 100 | 66 |
| Produksi | Mobile | 64 | 93 | 92 | 100 |
| Produksi | Desktop | 86 | 93 | 92 | 100 |

Staging sengaja memakai noindex. Pertahankan pengaturan ini. Semua estimasi optimasi berikut mengacu pada redesign lokal.

## 1. P1 · Kurangi beban animasi splash dan orbit pada perangkat mobile

Lighthouse mengatribusikan sekitar 9,98 detik waktu CPU simulasi ke lottie_light. Ini waktu CPU kumulatif, bukan durasi splash. Periksa apakah animasi orbit sudah berjalan ketika splash masih menutupi beranda.

- [ ] Bandingkan trace awal dengan orbit yang baru aktif setelah splash ditutup.
- [ ] Uji splash sekali per sesi dan alternatif SVG/CSS untuk orbit jika masih berat.
- [ ] Pertahankan transisi logo, opsi lewati, preferensi kurangi gerakan, dan jeda saat tab atau maskot tidak terlihat.
- [ ] Laporkan perubahan waktu CPU, TBT dan Speed Index mobile (Speed Index awal 6,4 detik).

## 2. P1 · Kurangi JavaScript awal dan waktu pemblokiran beranda

Total Blocking Time (TBT) mobile 1.577 ms dan desktop 467 ms. Estimasi JS yang tidak digunakan pada pemuatan awal sekitar 149 KiB, termasuk Google Analytics 76 KiB, entry client 26 KiB, komponen 23 KiB, dan Lottie 23 KiB. Angka ini bukan jaminan penghematan.

- [ ] Identifikasi tugas panjang pada hidrasi dan pisahkan fitur nonkritis dari bundle awal.
- [ ] Evaluasi waktu muat analytics. Pastikan page view dan event tetap tercatat sekali.
- [ ] Uji pencarian, saran kata, pergantian bahasa dan tema, menu aksesibilitas serta navigasi keyboard sejak awal halaman tampil.
- [ ] Bandingkan median TBT, ukuran JS dan skor performa. Target bersama TBT <200 ms dan performa ≥90 tanpa regresi LCP atau CLS.

## 3. P2 · Sajikan gambar maskot dan badge toko sesuai ukuran layar

Estimasi potensi penghematan mobile 167 KiB pada samku-reading.webp (95 KiB), app_store.png (48 KiB) dan samku-wave.webp (24 KiB).

- [ ] Siapkan varian responsif dan gunakan srcset serta sizes sesuai lebar tampilan dan kepadatan layar.
- [ ] Pertahankan dimensi intrinsik, transparansi, ketajaman dan proporsi badge. Terapkan lazy loading hanya pada gambar di luar layar awal.
- [ ] Periksa aset yang benar-benar diunduh pada ponsel dan desktop. Bandingkan ukuran transfer serta tangkapan layar kedua tema.
- [ ] Pertahankan prioritas gambar utama, LCP dan CLS. Jangan ubah aset Open Graph.

## 4. P2 · Perbaiki registrasi Service Worker yang diblokir CSP

Di produksi dan build lokal, konsol mencatat bahwa worker-src blob: memblokir registrasi /sw.js. Best Practices mendapat 92. Periksa app/edge/security-headers.ts dan app/root.tsx.

- [ ] Selaraskan registrasi dan kebijakan worker dengan kebutuhan aplikasi. Batasi izin ke sumber yang benar-benar diperlukan, tanpa wildcard atau pelonggaran direktif lain.
- [ ] Uji registrasi pada sesi baru dan setelah reload, pembaruan worker serta perilaku cache.
- [ ] Pastikan pelanggaran CSP untuk /sw.js hilang dari konsol dan Lighthouse. Pertahankan pengujian header keamanan.

## 5. P3 · Kurangi CSS yang menghambat render awal beranda

Lighthouse memperkirakan 16 KiB CSS tidak terpakai saat muat awal dan potensi penghematan 270 ms dari resource yang menghambat render. Verifikasi kontribusi CSS dengan trace.

- [ ] Periksa CSS bersama dan pisahkan gaya khusus rute yang tidak diperlukan di beranda.
- [ ] Profilkan biaya blur navbar ketika menggulir di ponsel. Ubah hanya bila hasil pengukuran mendukungnya.
- [ ] Pastikan tidak ada kilatan tanpa gaya, pergeseran layout atau regresi kontras pada kedua tema, termasuk mode aksesibilitas.
- [ ] Catat perubahan ukuran CSS, FCP dan LCP sebelum serta sesudah optimasi.

## QC sebelum rilis

- [ ] Jalankan typecheck, lint, tes dan build produksi.
- [ ] Ulangi audit minimal tiga kali sebelum dan sesudah perubahan dalam kondisi setara. Catat median per perangkat. Target performa ≥90, aksesibilitas 100, Best Practices 100 dan SEO produksi 100.
- [ ] Bandingkan HTML SSR /id dan /id-SBS. Pertahankan metadata, canonical, hreflang, JSON-LD, heading, tautan, URL, sitemap dan robots.
- [ ] Cek ulang kontras, label aksesibel dan tautan di produksi setelah rilis. Verifikasi permintaan API kata hari ini dan sampul profil yang tidak selesai selama pengujian staging.
- [ ] Lampirkan hasil pengukuran pada PR dan tandai pekerjaan yang sudah diverifikasi.
