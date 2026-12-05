# ChocoStore

Website katalog dan pemesanan cokelat berbasis HTML, CSS, dan Vanilla JavaScript.

## Menjalankan secara lokal

1. Ekstrak folder project.
2. Buka folder di VS Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server, atau buka langsung melalui browser.
4. Pastikan struktur folder `assets` tidak berubah.

Project ini tidak membutuhkan PHP atau database.

## Sebelum dipublikasikan

Periksa dan ubah hal berikut:

1. `assets/js/config.js`
   - Ganti nomor WhatsApp contoh dengan nomor admin toko.
   - Gunakan format internasional tanpa tanda `+`.

2. `assets/js/products.js`
   - Ganti data produk, kategori, harga, dan nama gambar.
   - Harga yang tersedia sekarang hanya contoh untuk pengembangan.

3. `assets/images/`
   - Masukkan `hero-chocolate.jpg`.
   - Masukkan `qris.png` milik toko.
   - Masukkan foto produk dengan nama file yang sesuai dengan `products.js`.

4. `index.html`
   - Sesuaikan deskripsi toko dan informasi yang tampil di halaman.

## Deploy ke GitHub Pages

1. Buat repository GitHub baru.
2. Upload seluruh isi folder project ke root repository.
3. Buka Settings > Pages.
4. Pada bagian Build and deployment, pilih Deploy from a branch.
5. Pilih branch `main` dan folder `/ (root)`.
6. Simpan dan tunggu proses deployment.
7. Buka URL GitHub Pages yang diberikan.

Gunakan path relatif seperti `assets/css/style.css`, bukan path yang diawali `/`, agar website tetap berjalan di GitHub Pages project repository.

## Batasan sistem

- Keranjang disimpan di LocalStorage browser pembeli.
- Tidak ada database pesanan.
- Tidak ada dashboard admin.
- Tidak ada verifikasi pembayaran otomatis.
- QRIS bersifat statis; nominal harus dimasukkan oleh pembeli.
- Konfirmasi pesanan dilakukan manual melalui WhatsApp.
- Pembeli harus menekan tombol kirim di WhatsApp setelah halaman chat terbuka.

## Catatan keamanan dan operasional

Data harga dan total di frontend dapat diubah melalui browser. Karena tidak ada backend, website ini cocok untuk katalog dan penerimaan pesanan sederhana dengan konfirmasi manual, bukan sistem pembayaran otomatis atau transaksi yang memerlukan validasi server.
