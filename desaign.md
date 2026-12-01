# DESIGN.md — Sistem Desain Website Branding Surya Snack

## 1. Filosofi & Arah Visual
- **Nama Brand:** Surya Snack (Oleh-Oleh & Kuliner Khas Banyuwangi)
- **Arah Gaya:** *Artisan Heritage Culinary House* — menggabungkan kehangatan UMKM kuliner legendaris dengan ketenangan dan kerapian visual layaknya rumah makan/toko oleh-oleh kelas atas.
- **Tujuan Halaman:** Etalase (*branding*) elegan untuk memperkenalkan cerita usaha, kualitas bahan, detail kemasan (seperti **Mika** pada Bagiak 500g), dan katalog produk, lalu mengarahkan pengunjung untuk bertanya atau memesan langsung via **WhatsApp**.
- **Aturan Ruang Lingkup Fitur:**
  - **HANYA** menampilkan profil brand, keunggulan produk, katalog produk, detail kemasan, serta tautan/tombol aksi ke WhatsApp.
  - **DILARANG** membuat keranjang belanja (*cart*), alur *checkout*, pemilihan metode pembayaran, kalkulator ongkir, maupun fitur pelacakan pesanan di dalam website.
- **Stack Frontend:** React dengan ekstensi file **`.jsx`** (hindari `.tsx` / TypeScript pada komponen branding).

---

## 2. Palet Warna Mewah (Layered Ivory, Deep Maroon & Warm Gold)
Hindari warna putih datar di seluruh halaman. Gunakan lapisan warna hangat dan aksen logam/kuliner yang berwibawa:

| Token | Nama Warna | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | *Warm Alabaster / Ivory* | `#FAF7F2` | Latar belakang utama halaman agar terasa hangat dan tidak silau |
| `--bg-surface` | *Porcelain White* | `#FFFFFF` | Latar belakang *card* produk, panel, dan elemen menonjol |
| `--bg-tint` | *Champagne Cream* | `#F3ECE0` | Latar *section* selang-seling, *badge* lembut, dan area filter |
| `--brand-primary` | *Heritage Maroon* | `#4A0810` | Warna identitas utama, *headline* berwibawa, tombol utama |
| `--brand-primary-hover` | *Deep Burgundy* | `#32040A` | Kondisi *hover* pada tombol utama |
| `--brand-accent` | *Aged Gold / Amber* | `#B45309` | Aksen garis halus, label kurasi, harga referensi, sorotan aktif |
| `--border-hairline` | *Soft Gold Sand* | `#E6D7BE` | Garis tepi tipis (`1px`) untuk *card* dan pembatas bagian |
| `--text-ink` | *Espresso Charcoal* | `#231914` | Teks utama dan paragraf agar kontras tinggi dan nyaman dibaca |
| `--text-muted` | *Warm Taupe* | `#6E5E53` | Deskripsi pendukung, berat bersih, dan keterangan kemasan |
| `--cta-whatsapp` | *Botanical Emerald* | `#15803D` | Tombol aksi khusus WhatsApp (*hover* `#166534`) |

---

## 3. Tipografi Editorial
Kesan mewah dan mahal sangat terasa dari kontras karakter huruf serta jarak antarbaris yang lega:

- **Font Judul (*Display / Heading*):** `'Cormorant Garamond'` atau `'Playfair Display'` / `'Plus Jakarta Sans'`, *serif/editorial* dengan *tracking* rapat (`-0.02em`) untuk judul utama agar terasa seperti menu/etalase rumah kuliner berkelas.
- **Font Teks Isi & UI (*Body & Labels*):** `'Plus Jakarta Sans'` atau `'Inter'`, bersih dan jelas pada ukuran kecil maupun tombol.
- **Hierarki Ukuran:**
  - `Hero Title`: `36px–52px` (`text-4xl sm:text-5xl lg:text-[52px]`), *line-height* `1.12`, *font-weight* `700/800`.
  - `Section Title`: `24px–32px` (`text-2xl sm:text-[32px]`), *line-height* `1.2`, *font-weight* `700`.
  - `Card Title`: `18px` (`text-lg`), *line-height* `1.35`, *font-weight* `700`.
  - `Body Copy`: `15px` (`text-[15px]`), *line-height* `1.65`.
  - `Eyebrow / Badge`: `11px–12px`, *font-weight* `700`, *letter-spacing* `0.16em` (untuk label kecil di atas judul).

---

## 4. Tata Letak, Spasi & Responsivitas
- **Lebar Kontainer:** Maksimal `1160px` (`max-w-[1160px]`), rata tengah, dengan *padding* horizontal `16px` (`px-4`) di HP dan `24px–32px` (`sm:px-6 lg:px-8`) di layar lebar.
- **Jarak Antar Section:** Longgar (`py-14 sm:py-20`) agar setiap bagian punya "ruang bernapas" layaknya etalase butik/restoran.
- **Grid & Scroll Katalog:**
  - Grid katalog penuh: `1 kolom` di HP (`< 640px`), `2 kolom` di tablet (`640px–1023px`), `3 kolom` di desktop (`>= 1024px`), dengan jarak `24px` (`gap-6`).
  - *Carousel / Horizontal Scroll* di beranda: *card* proporsional dengan `scroll-snap-type: x mandatory`, lebar nyaman di HP (`w-[272px] sm:w-[320px] lg:w-[350px]`), dan jarak `20px–24px`.
- **Radius Sudut:**
  - *Card* & panel besar: `20px` (`rounded-[20px]`) dengan bayangan sangat lembut (`shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]`).
  - Tombol & tab kategori: `12px` (`rounded-xl`) dengan tinggi minimal `44px` (`min-h-[44px]`).
  - *Badge* kategori & kemasan: `9999px` (`rounded-full`).

---

## 5. Kategori Produk & Kartu Produk (`ProductCard.jsx`)
- **Kategori Utama:** Hanya **`makanan`** dan **`minuman`** (dengan tab filter `Semua`, `Makanan`, `Minuman`). Tab aktif memakai `#4A0810` atau `#B45309` dengan teks putih; tab non-aktif memakai `#FFFFFF` dengan garis `#E6D7BE`.
- **Urutan Isi Kartu Produk:**
  1. **Foto Produk:** Rasio `4:3`, `object-cover`, sudut atas membulat, dengan efek *zoom* halus saat di-*hover*.
  2. **Badge Kategori & Kemasan:** Tampilkan kategori (`Makanan` / `Minuman`) serta kemasan & berat secara jelas (contoh: **`Kemasan Mika • 500g`** untuk Bagiak 500g).
  3. **Nama Produk:** Tegas dengan warna `#4A0810`.
  4. **Deskripsi Singkat:** Maksimal 2–3 baris, jelas dan menggugah selera.
  5. **Harga Referensi:** Ditampilkan rapi dengan warna `#B45309`.
  6. **Tombol Aksi WhatsApp:** Mengarah ke `https://wa.me/...` dengan pesan otomatis berisi nama produk & kemasan/varian yang dipilih.

---

## 6. Animasi & Transisi
- Gunakan animasi halus (`duration-500`–`duration-700`, `ease-out`) saat muncul pertama kali dan saat masuk layar (*scroll reveal*).
- Berikan transisi lembut pada *hover* tombol, *card*, dan gambar, serta hormati `prefers-reduced-motion`.