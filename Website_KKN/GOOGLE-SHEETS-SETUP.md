# Integrasi Produk Warga / UMKM

## 1. Buat Google Form

Buat pertanyaan dengan judul **persis** seperti berikut:

1. `Nama Produk` — Jawaban singkat
2. `Kategori` — Pilihan ganda atau dropdown
3. `Harga` — Jawaban singkat
4. `Deskripsi` — Paragraf
5. `Nama Penjual` — Jawaban singkat
6. `Nomor WhatsApp` — Jawaban singkat
7. `Alamat` — Paragraf
8. `Foto Produk` — Upload file

Hubungkan Google Form ke Google Sheets. File upload sebaiknya dibatasi ke gambar dan maksimal 5 MB.

## 2. Pasang Google Apps Script

1. Buka Google Sheets respons Form.
2. Pilih **Extensions > Apps Script**.
3. Buka file `google-apps-script/Code.gs` dari project ini, lalu salin seluruh isinya ke Apps Script.
4. Jalankan fungsi `setupProduk` satu kali dan berikan izin akses.
5. Pastikan kolom tambahan berikut muncul di Sheet: `ID Produk`, `Status`, `Catatan Admin`, `Diperbarui Pada`.

Jika sheet respons Form bernama `Form Responses 1`, script akan menemukannya otomatis berdasarkan nama kolom. Tidak perlu mengganti nama sheet.

## 3. Publikasikan Web App

Di Apps Script pilih **Deploy > New deployment > Web app**:

- **Execute as:** Me
- **Who has access:** Anyone

Salin URL Web App yang berakhiran `/exec`.

## 4. Isi satu file konfigurasi website

Buka [assets/js/config.js](./assets/js/config.js), lalu isi hanya dua URL berikut:

```js
window.KKN_CONFIG = {
  googleFormUrl: "URL_GOOGLE_FORM",
  googleAppsScriptUrl: "URL_WEB_APP_APPS_SCRIPT",
  requestTimeoutMs: 10000
};
```

Tidak perlu mengubah `data.js`, `main.js`, HTML, atau CSS lagi.

## 5. Alur persetujuan admin

- Respons baru otomatis diberi status `Menunggu`.
- Produk dengan status `Menunggu` tidak tampil di website.
- Ubah status menjadi `Disetujui` untuk menampilkan produk.
- Ubah status menjadi `Ditolak` untuk menyembunyikannya.
- Menambah, mengedit, atau menghapus baris di Google Sheets akan tercermin di website saat halaman dimuat ulang.

Apps Script mencoba membuat foto Google Drive bisa dilihat publik agar dapat dimuat oleh Firebase Hosting. Jika kebijakan Google Workspace melarang berbagi publik, ubah izin file foto secara manual menjadi **Anyone with the link / Viewer**.

## Catatan Firebase Hosting

Integrasi ini hanya menggunakan `fetch` dari website ke Google Apps Script dan tidak membutuhkan backend tambahan. Pastikan URL Web App sudah dipublikasikan sebagai `/exec`, bukan URL editor Apps Script.
