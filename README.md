# Portfolio Potato

Portfolio interaktif 3D milik Ridho: desa di malam hari, sebuah greenhouse, dan maskot kentang yang membuka laptopnya untuk memperlihatkan proyek.

Alurnya: **desa dari atas → halaman greenhouse → masuk greenhouse → pilih kentang → proyek tampil di laptop.**

## Website online

Alamatnya: **https://ridhoapr07.github.io/Portfolio-Potato.uiux/**

Setiap perubahan yang masuk ke `main` dipublikasikan otomatis, biasanya dalam beberapa menit. Prosesnya bisa dilihat di tab **Actions**.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 22.12 atau lebih baru. Buka folder ini di VS Code, buka Terminal, lalu:

```bash
npm install     # cukup sekali
npm run dev     # buka alamat yang muncul di browser
```

`npm run build` membuat versi siap online di folder `dist/`, dan `npm run preview` untuk mencobanya.

## Mengganti isi

Semua nama dan proyek ada di satu file: [`src/content.js`](src/content.js). Isinya sekarang **masih contoh**.
Gambar proyek ditaruh di folder `public/projects/`. Greenhouse-nya muat paling banyak 6 proyek.

## Susunan kode

| Folder / file        | Isinya                                                         |
| -------------------- | -------------------------------------------------------------- |
| `src/content.js`     | Nama dan daftar proyek                                         |
| `src/style.css`      | Tampilan tombol dan teks                                       |
| `src/experience.js`  | Merakit dunia 3D dan menjalankannya setiap frame               |
| `src/app/`           | Alur pengunjung, kamera, tombol                                |
| `src/scene/`         | Cahaya, langit, maskot, layar laptop, kunang-kunang, asap      |
| `src/world/kit.js`   | Alat bersama: tekstur, material, penggabung bentuk             |
| `src/world/village/` | Desa: jalan, rumah, lampu jalan, pohon, sawah                  |
| `src/world/yard/`    | Halaman: greenhouse, kentang, bunga, rumah utama, kandang ayam |
| `src/assets/`        | Model 3D maskot                                                |

Dibuat dengan [three.js](https://threejs.org) dan [Vite](https://vite.dev).
