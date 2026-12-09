# Coffee Shop Simulator 3D

Game simulasi kedai kopi 3D di browser. React + TypeScript + Vite + Three.js (React Three Fiber/Drei) + Zustand + Tailwind CSS v4 + Lucide.

## Menjalankan (Windows PowerShell)

Butuh Node.js 20.19+ (cek dengan `node -v`).

```powershell
cd coffee-shop-sim
npm install
npm run dev
```

Buka alamat yang tampil (biasanya http://localhost:5173).
Jika PowerShell menolak menjalankan npm: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

Cek TypeScript: `npm run typecheck`. Build produksi: `npm run build` (hasil di `dist/`).

## Cara bermain

1. Pelanggan datang terus-menerus dan antre di depan kasir.
2. Berdiri dekat kasir, tekan **E**: terima pesanan pelanggan terdepan.
3. Pergi ke mesin kopi, tekan **E**: pilih pesanan lalu "Buat minuman". Bahan langsung berkurang.
4. Saat minuman siap (bunyi bel), kembali ke kasir, tekan **E**: serahkan dan pilih Tunai atau Digital. Pelanggan lebih puas jika metode bayarnya sesuai pilihan mereka.
5. Stok menipis? Tekan **E** di toko pemasok (kios di kanan belakang) dan beli bahan.
6. Pakai keuntungan untuk upgrade (tombol **U**): mesin, meja, ruangan, kapasitas, dekorasi, menu baru, reputasi.

Kontrol: WASD/Panah gerak, Shift lari, E interaksi, Z/X atau seret mouse putar kamera, Scroll zoom, I inventaris, U upgrade, R laporan, H karyawan, N bisnis, C dekor, O buka/tutup, B belanja jarak jauh (saat tutup), Esc/P jeda.

## Ekspansi bisnis (tombol N)

- **Nama dan logo kedai:** ganti nama (2-24 karakter), pilih 8 logo dan 6 warna merek. Tampil di HUD dan papan di atas pintu kedai 3D.
- **Cabang (maks 3):** pilih lokasi strategis, beli properti, rekrut karyawan cabang, lalu naikkan level cabang. Syarat level kedai utama: cabang 1 = level 6, cabang 2 = level 10, cabang 3 = level 14.
- **Lokasi:** Perumahan, Dekat Kampus, Kawasan Wisata, Stasiun, Pusat Perbelanjaan. Tiap lokasi punya keramaian, harga properti, dan pengaruh hari libur/hujan yang berbeda.
- **Cara kerja cabang:** cabang dikelola lewat panel (tidak dimainkan langsung di 3D). Tiap akhir hari hasilnya dihitung: pendapatan dikurangi bahan, gaji karyawan cabang (Rp60.000/orang/hari), dan perawatan properti, lalu masuk ke saldo. Cabang tanpa karyawan tidak beroperasi. Hasil dipengaruhi hari libur, cuaca, dan rating kedai utama.
- Cabang bisa dijual (kembali 60% harga properti).

## Dekor dan perabot (tombol C)

- **Warna:** dinding (7 pilihan), lantai (5 pilihan), warna meja (4 pilihan). Berbayar kecil.
- **Meja:** beli meja bulat, kotak, atau panjang (4 kursi). Jenis meja bisa diganti belakangan.
- **Dekorasi:** tanaman, pohon dalam pot, lampu lantai, lampu gantung, karpet, lukisan dinding. Tiap dekorasi menambah kesabaran dan jumlah pelanggan (maks efek 6 dekorasi).
- **Tata letak bebas:** pilih meja/dekorasi, klik Pindahkan, lalu klik lantai (hijau = valid, merah = bertabrakan). Bisa diputar 90 derajat atau dijual (kembali 50%). Area antrean, kasir, mesin kopi, dan tempat karyawan tidak bisa ditempati. Waktu berhenti saat mengedit.
- Batas jumlah meja mengikuti ukuran kedai (4 / 6 / 8). Perbesar kedai lewat menu Upgrade.

## Siklus waktu dan cuaca

- **Pagi, siang, sore, malam:** warna langit, arah matahari, dan terang berubah mengikuti jam. Di HUD tampil fase hari.
- **Lampu menyala malam:** lampu dalam kedai, jendela, lampu jalan, dan lampu dekorasi menyala saat gelap atau hujan.
- **Cuaca cerah dan hujan:** ditentukan tiap hari, bisa berubah di tengah hari. Hujan menampilkan tetesan hujan dan langit mendung. Saat hujan pelanggan lebih sedikit tetapi lebih suka minuman panas dan lebih sering duduk; saat cerah minuman dingin lebih laku.
- **Hari libur:** Sabtu, Minggu, dan libur nasional tiap 12 hari. Pelanggan datang 1,6x lebih sering (badge LIBUR di HUD). Hari pertama adalah Senin.
- **Jam sibuk:** 07-09, 12-14, 17-19 tetap berlaku.

## Buka / tutup warung (tombol O)

- Tekan **O**, klik tombol di HUD, atau berdiri di dekat pintu depan dan tekan **E**. Papan di pintu berubah hijau (buka) atau merah (tutup).
- Saat **tutup**: pelanggan baru berhenti datang. Pelanggan yang pesanannya belum diterima pulang tanpa penalti rating. Pesanan yang sudah diterima tetap dilayani.
- Saat tutup kamu bebas **belanja stok dari mana saja** (tombol **B** atau tombol Belanja di HUD) tanpa jalan ke kios pemasok, dan bisa membeli **upgrade dan perabot** (tombol **U**, juga bisa kapan saja). Saat buka, belanja tetap lewat kios pemasok.
- Jam permainan tetap berjalan saat tutup, jadi gaji karyawan tetap dibayar di akhir hari. Staf gudang tetap bekerja saat tutup.
- Status buka/tutup ikut tersimpan.

## Ekspansi bisnis (tombol N)

- **Ganti nama, logo, dan warna merek** kedai. Tampil di HUD dan papan nama di atas pintu.
- **Cabang yang bisa dikunjungi dan dikelola langsung** (maks 3): beli properti di lokasi strategis (Perumahan, Dekat Kampus, Kawasan Wisata, Stasiun, Pusat Perbelanjaan) lewat menu Bisnis, tab Lokasi. Syarat level kedai 6, 10, dan 14.
- Tekan **Kunjungi dan kelola** untuk pindah ke cabang. Cabang adalah kedai penuh di dunia 3D: jalan di dalamnya, layani pelanggan, belanja stok, rekrut karyawan, upgrade mesin dan dapur, pasang drive-thru, atur dekorasi, buka/tutup, semuanya di sana. Cabang baru dimulai sebagai kedai kecil dengan stok awal.
- **Dipakai bersama:** saldo, level, XP, dan menu. Resep baru yang dibeli otomatis terbuka di semua lokasi (makanan tetap butuh dapur di lokasi itu).
- **Terpisah per lokasi:** stok, karyawan, upgrade, tata letak, dan kebersihan.
- **Tiap lokasi punya karakter:** keramaian, hari libur, dan hujan memengaruhi jumlah pelanggan (misalnya kawasan wisata sangat ramai saat libur, kampus sepi saat libur, mall ramai saat hujan). Gaya awal dan lingkungan sekitar tiap lokasi berbeda.
- **Saat kamu tidak di sebuah lokasi**, kedai itu tetap beroperasi lewat karyawannya (minimal 1 kasir dan 1 barista) dan hasilnya dihitung tiap akhir hari, hanya untuk bagian hari saat kamu tidak ada di sana. Gaji dan biaya properti lokasi itu ikut dihitung. Ini lebih kecil dari hasil kalau kamu mengelolanya langsung. Hasilnya tampil di laporan harian dan riwayat transaksi (diberi label lokasi).
- Pindah lokasi membatalkan pesanan yang sedang berjalan di lokasi lama (kamu akan ditanya dulu). Properti cabang bisa dijual (60% harga beli) saat kamu tidak sedang di sana.
- Klik nama kedai di HUD untuk membuka menu Bisnis dengan cepat.

## Dekor kedai (tombol C)

- **Warna:** dinding (7 pilihan), lantai (5 pilihan termasuk kayu), dan warna meja (Rp30.000 sampai Rp60.000 per ganti).
- **Meja:** bulat (2 kursi), kotak (2 kursi), panjang (4 kursi). Jenis bisa diganti kapan saja.
- **Dekorasi:** tanaman hias, pohon dalam pot, lampu lantai, lampu gantung, karpet, lukisan dinding. Tiap dekorasi menambah sabar pelanggan +4% dan kedatangan +5% (maks 6 dekorasi).
- **Tata letak bebas:** pilih perabot di tab Tata letak, tekan Pindahkan, lalu klik lantai. Kotak hijau = posisi valid, merah = bertabrakan atau menutupi lorong antrean. Ada tombol Putar 90 derajat dan Jual (50%). Lukisan hanya bisa digeser di dinding belakang. Waktu permainan berhenti saat mode dekor terbuka.

## Siklus waktu dan cuaca

- Hari berjalan 06:00 sampai 24:00 dengan fase Pagi, Siang, Sore, Malam. Langit, arah matahari, dan cahaya berubah halus.
- **Malam atau hujan:** lampu kedai, lampu lantai/gantung, jendela, dan lampu jalan menyala otomatis.
- **Cuaca** cerah atau hujan (hujan 3D). Hujan: pelanggan lebih suka minuman panas dan lebih sering duduk, tetapi kedatangan sedikit turun. Cerah: Iced Coffee lebih laris. Cuaca bisa berubah di tengah hari.
- **Hari libur:** Sabtu, Minggu, dan libur nasional tiap 12 hari. Pelanggan 1,6x lebih ramai. Hari dan penanda LIBUR tampil di HUD.
- **Jam sibuk** 07-09, 12-14, dan 17-19 tetap ada.

## Menu makanan dan dapur

- Upgrade **Etalase dan oven roti** (Rp400.000, level 2) membuka stasiun **Dapur** di dinding belakang (tekan **E** di dekatnya) dan 4 menu makanan: **Donat**, **Roti**, **Croissant**, **Sandwich**. Bahan baru: tepung, mentega, telur, isian, dan kotak kemasan (beli di toko pemasok).
- Pesanan makanan dibuat di dapur, pesanan minuman di mesin kopi, jadi bisa berjalan bersamaan. Jumlah **slot** menentukan berapa pesanan dibuat sekaligus: mesin kopi 1-4 slot (naik tiap upgrade mesin), oven 1-3 (upgrade Oven kedua dan ketiga).
- Pagi hari makanan lebih diminati.

## Drive-thru

- Upgrade **Drive-thru** (Rp1.200.000, level 4) membuka jendela layanan di dinding kiri dan jalur mobil di luar. Pelanggan bermobil antre di jalur, tidak masuk kedai.
- Tekan **E** di dekat jendela: terima pesanan, tunggu dibuat, lalu serahkan dan terima bayaran (tunai atau digital). Mobil yang sudah dipesan menunggu di area tunggu supaya mobil berikutnya bisa memesan.
- Saat hujan dan hari libur, mobil lebih sering datang. Mobil tetap datang tanpa henti saat warung buka.

## Kebersihan (tombol F)

- Tiap pelanggan membuat kedai kotor (duduk di meja paling kotor). Kotoran tampil di lantai dan bar Kebersihan di HUD.
- Kebersihan rendah menurunkan kepuasan, mengurangi kedatangan pelanggan, dan di bawah 25% pelanggan tidak mau duduk.
- Bersihkan sendiri dengan **F** (+15%, jeda 3 detik) atau rekrut **OB**.

## Karyawan dan gaji (tombol H)

Kamu bisa mempekerjakan **beberapa orang di tiap peran** supaya pekerjaan tidak dipegang satu orang. Maksimal total karyawan 6 (kedai awal), 10, dan 14 setelah kedai diperbesar.

| Peran | Maks | Syarat | Tugas otomatis |
|---|---|---|---|
| Kasir | 4 | Level 2 | Terima pesanan di antrean, serahkan dan terima bayaran |
| Barista | 4 | Level 2 | Membuat minuman (butuh slot mesin kopi) |
| Koki roti | 3 | Level 3 + dapur | Membuat makanan di dapur (butuh slot oven) |
| OB (kebersihan) | 3 | Level 2 | Berkeliling membersihkan kedai |
| Staf gudang | 3 | Level 4 | Restok bahan menipis (biaya +10%, sisakan saldo Rp50.000) |
| Petugas drive-thru | 3 | Level 4 + drive-thru | Melayani jendela drive-thru |

- **Gaji mulai Rp50.000/hari.** Tiap upgrade level (maks level 5) gaji naik **Rp30.000** saja. Biaya rekrut = 2x gaji harian.
- **Rating kerja (1-5 bintang)** menentukan kecepatan: bakat bawaan kandidat + 0,6 bintang per level pelatihan. Kandidat berlevel lebih tinggi lebih cepat tetapi gajinya lebih mahal. Tiap peran punya 3 kandidat yang diganti tiap hari baru; kamu juga bisa mencari kandidat baru (Rp20.000).
- Energi turun saat bekerja dan pulih tiap hari baru; karyawan kelelahan bekerja lebih lambat.
- Gaji dibayar otomatis di akhir hari. Jika saldo tidak cukup, karyawan yang tidak terbayar berhenti.
- Semua biaya karyawan tercatat di laporan keuangan dan riwayat transaksi.

## Aturan penting game

- Pelanggan tidak pernah berhenti datang. Jika kedai kosong, pelanggan baru muncul dalam sekitar 1 detik. Jam sibuk (07-09, 12-14, 17-19) lebih ramai.
- Pelanggan memesan menu yang bisa kamu buat (75% kemungkinan), jadi alur penjualan tetap jalan.
- Jika bahan habis dan uang menipis, game memberi bantuan modal darurat Rp150.000 agar tidak macet.
- Waktu berhenti saat menu Supplier/Inventaris/Upgrade/Laporan/Jeda terbuka. Panel Kasir dan Mesin Kopi tidak menghentikan waktu.
- Game otomatis tersimpan tiap 30 detik, saat pergantian hari, dan saat tab ditutup (LocalStorage).

## Struktur

```
src/
  store/            gameStore.ts (state Zustand), types.ts
  systems/
    Inventory/      daftar bahan, stok, belanja
    Recipe/         7 resep (bahan, waktu, harga, biaya)
    Economy/        transaksi, XP/level, upgrade, pencapaian
    Order/          simulasi pelanggan, antrean, kasir, seduh
    Audio/          efek suara dan musik (WebAudio)
    SaveSystem.ts   LocalStorage
  game/
    World/          Scene, Cafe (dunia 3D), layout + collision
    Player/         karakter, kontrol WASD
    Camera/         kamera third-person
    Customer/       render pelanggan 3D
    Interaction/    deteksi stasiun (E)
    Shop/           CoffeeMachine, ModelLoader (GLB/GLTF)
  components/UI/    HUD, modal, menu
```

## Memakai model 3D (GLB/GLTF)

Taruh file `.glb` di `public/models/`, lalu:

```tsx
import { Model } from './game/Shop/ModelLoader'
<Model url="/models/mesin.glb" fallback={<MesinPrimitif />} position={[0, 1, 0]} />
```

Jika file tidak ada, bentuk primitif (fallback) otomatis dipakai. Gunakan aset berlisensi jelas (misalnya CC0 dari Kenney atau Quaternius) dan simpan catatan sumbernya.

## Deploy

`npm run build`, lalu unggah folder `dist/` ke Netlify, Vercel, atau GitHub Pages.

## Catatan

Semua objek 3D dibuat dari primitif (tanpa aset eksternal), sehingga tidak ada masalah lisensi dan ukuran file kecil.
