# Sakuramachi Days (さくらまち デイズ)

> **Cozy Pixel Japanese Life-Sim RPG berbasis Website** — Belajar bahasa Jepang terpandu dari nol (**Hiragana & Katakana**) hingga **JLPT N1** sambil menjalani kehidupan pelajar, bekerja paruh waktu (*baito*), dan menjelajahi 8 zona kota Jepang dengan siklus waktu, cuaca, dan 4 musim yang hidup.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=16111E)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-4.5-FFB7C5?style=flat-square)
![Playwright](https://img.shields.io/badge/Playwright-E2E_%26_Capture-2EAD33?style=flat-square&logo=playwright&logoColor=white)

---

## Ringkasan Proyek

**Sakuramachi Days** menggabungkan pendekatan *life-simulation RPG* bergaya pixel-art 2D top-down dengan kurikulum pembelajaran bahasa Jepang yang terstruktur. Seluruh dunia, karakter, bangunan, dan antarmuka dirender langsung secara prosedural di atas **HTML5 Canvas 2D** (*pixel-perfect*, tanpa aset eksternal berat), sehingga game dapat dimainkan langsung di browser **Desktop maupun Mobile** tanpa perlu instalasi.

---

## Fitur Utama

### 1. Kurikulum Bahasa Jepang 6 Tingkat (`KANA` → `JLPT N1`)
* **Penyesuaian Teks Otomatis per Level**:
  * **KANA**: 100% bebas Kanji (Hiragana & Katakana saja) untuk pemula dari nol.
  * **JLPT N5 – N3**: Kanji otomatis dilengkapi **Furigana adaptif** di atas huruf dan **Romaji** yang bisa dinyalakan/dimatikan kapan saja.
  * **JLPT N2 – N1**: Bahasa alami & *Keigo* bisnis tanpa bantuan Romaji/Furigana.
* **Kamus Mini Interaktif di Setiap Kalimat**: Klik kata Jepang mana saja pada dialog atau kuis untuk melihat bacaan, jenis aksara (Hiragana/Katakana/Kanji), arti, memutar audio TTS normal/pelan, dan menyimpannya ke dek SRS.
* **Tes Penempatan & Ujian Kenaikan Level**: Tes awal saat registrasi karakter dan ujian promosi 5 soal (syarat lulus ≥ 80%) untuk naik tingkat bertahap.

### 2. Sistem Belajar Aktif Terpadu
* **Flashcard SRS (*Spaced Repetition System*)**: Menjadwalkan ulasan kosakata otomatis berdasarkan penguasaan (*new → learning → mastered*) dalam 3 variasi mode: *Jepang → Arti*, *Arti → Jepang / Ketik (N4+)*, dan *Audio Listening → Arti*.
* **Kanvas Latihan Tulis (*Kaki-Renshu*)**: Latihan menggambar goresan Hiragana, Katakana, dan Kanji langsung dengan mouse atau layar sentuh, lengkap dengan panduan bayangan huruf (*ghost overlay*), petunjuk urutan goresan, dan mode **Uji Ingatan**.
* **Kamus, Kursus Kana & Tata Bahasa**: Tabel interaktif Hiragana & Katakana lengkap (termasuk *Dakuten*, *Handakuten*, *Sokuon* `っ`, dan *Yoon*), daftar kosakata 6 level dengan pencarian, serta panduan tata bahasa disertai contoh bersuara.

### 3. Dunia Pixel-Art 8 Zona & Atmosfer Dinamis
Jelajahi peta terbuka **84 × 60 tile** yang hidup dengan 4 musim (**Semi, Panas, Gugur, Dingin**), 4 cuaca (**Cerah, Berawan, Hujan dengan genangan refleksi lampu, Salju**), dan 4 fase waktu (**Pagi, Siang, Senja / *Blue Hour*, Malam**):

| Zona | Nama Jepang | Aktivitas & Landmark |
| :--- | :--- | :--- |
| **Apato Sakurasou** | 桜荘アパート | Kamar tatami pribadi (Meja Belajar SRS, Lemari Pakaian, Dapur masak gratis, Futon tidur & rekap harian), Tanaka-san, Vending Machine 24H |
| **Jalan Shotengai** | 桜町商店街 | 4 toko yang bisa dimasuki untuk *Baito* (Sakura Mart, Kedai Ramen Hanabi, Kafe Kissaten Komorebi, Toko Buku Aozora) |
| **Stasiun Ekimae** | 桜町駅・中央線ホーム | Papan LED jadwal kereta Chuo Line (kuis membaca waktu bahasa Jepang tanpa angka Arab), kereta melintas, Misaki |
| **Kuil Sakurayama** | 桜山神社・滝 | Lonceng kuil interaktif, kotak ramalan *Omikuji* (7 tingkat keberuntungan), rak papan kayu *Ema* (tulis harapan sendiri), Miko-san, air terjun |
| **Bukit Miharashidai** | みはらしだい | Dek observasi kayu & **Teropong Panorama 12×** ke Gunung Fuji, pagoda, Sungai Sakuragawa, dan kereta viaduk yang mengikuti waktu/cuaca/musim |
| **Tanggul Sungai** | 桜川河川敷・太鼓橋 | Jembatan lengkung merah *Taikobashi*, bangku santai, dan **Radio FM Sakuramachi** (kuis listening) |
| **Taman Nishikigoi** | 錦鯉公園・蓮池 | Kolam ikan koi organik berenang, teratai, dermaga kayu, jalur batu pijakan |
| **Pemandian Sento & Pos Kurir** | さくら湯・宅配便 | Pemandian tradisional & Pos Kurir pengantar paket lintas zona dengan petunjuk arah bahasa Jepang |

### 4. Kehidupan Pelajar, Baito & Kustomisasi
* **5 Kerja Sambilan (*Baito*)**: Melayani pelanggan di belakang kasir Konbini, Ramen, Kafe, dan Toko Buku, atau menjadi Kurir jalan kaki untuk mengumpulkan **Yen (¥)** dan **XP**.
* **Dialog NPC Berkonteks Kesopanan**: Latih perbedaan gaya bahasa **Santai (*Tameguchi*)**, **Sopan (*Teineigo*)**, dan **Keigo Bisnis** bersama Tanaka-san, Misaki, dan Miko-san.
* **Kustomisasi Karakter & Lemari Pakaian**: 2 gender, **8 model rambut** (tampak 4 arah), warna rambut & mata bebas, serta **10 kostum** (dari Seragam Musim Panas hingga Yukata Festival, Hakama, dan Haori Modern) dengan **preview 4 arah** sebelum membeli.
* **Ponsel Lipat Jepang (*Keitai / Garakei*)**: Dilengkapi Peta *Fast Travel* 8 zona, aplikasi Chat NPC, kontrol Cuaca/Waktu/Musim, Ensiklopedia budaya *Zukan*, serta Export/Import save JSON.
* **Audio Web Audio API & TTS Jepang**: Musik latar (BGM) prosedural adaptif per lokasi/waktu, efek suara (*footstep*, lonceng kuil, vending machine, hujan), serta pelafalan suara Jepang (*Web Speech API*) dengan mode kecepatan normal dan pelan (`0.65×`).

---

## Kontrol Permainan

| Input | Fungsi |
| :--- | :--- |
| `W A S D` / `Tombol Panah` | Bergerak 4 arah |
| `Shift` (tahan) | Lari cepat (*sprint*) |
| `E` / Klik tombol **Buka** | Berinteraksi dengan NPC, pintu toko, perabot, papan, teropong |
| `Klik / Ketuk Tanah` | *Tap-to-Walk* menuju titik yang diklik |
| `F` | Toggle **Furigana** (On/Off) |
| `R` | Toggle **Romaji** (On/Off) |
| `Tab` | Buka/tutup **Kamus, Kursus Kana & Tata Bahasa** |
| `M` | Buka/tutup **Ponsel Lipat Keitai** |
| `Esc` | Tutup panel modal / berdiri dari bangku |

> Di perangkat **Mobile / Layar Sentuh**, tersedia **Virtual Joystick**, tombol **Lari**, tombol aksi konteks, serta dukungan *Tap-to-Walk*.

---

## Tech Stack

* **Frontend**: React 18, TypeScript, Vite 5
* **Styling**: Tailwind CSS 3.4, Lucide React Icons, Google Fonts (`DotGothic16`, `Noto Sans JP`, `Inter`)
* **Rendering Engine**: Custom HTML5 Canvas 2D Pixel-Art Engine (`imageSmoothingEnabled = false`, Y-sorted depth rendering, multi-pass ambient lighting & post-multiply emissives)
* **State & Persistence**: Zustand 4.5 (`persist` middleware ke `localStorage` + auto-heal posisi interior & backup JSON)
* **Audio**: Native Web Audio API synthesizer + Web Speech API (`ja-JP` TTS)
* **Testing & Automation**: Playwright (`@playwright/test`)

---

## Instalasi & Menjalankan Secara Lokal

Pastikan **Node.js (v18+)** dan **npm** sudah terpasang di komputermu.

```bash
# 1. Masuk ke folder proyek
cd sakuramachi-days-pixel

# 2. Pasang seluruh dependensi
npm install

# 3. Jalankan server pengembangan (default: http://localhost:5173)
npm run dev
```

### Script yang Tersedia

```bash
# Build produksi (cek TypeScript + bundle Vite ke folder dist/)
npm run build

# Pratinjau hasil build produksi secara lokal
npm run preview

# Jalankan pengujian E2E Playwright
npm run test:e2e

# Ambil tangkapan layar contact sheet
npm run snap
```

### Otomatisasi Rekaman Aset Promo (Video + Screenshot + ZIP)

Jika menggunakan script `capture-promo-assets.mjs` untuk merekam 4 musim, transisi cuaca, siklus pagi–malam, dan tangkapan layar Desktop & Mobile secara otomatis ke `sakuramachi-promo-assets.zip`:

```bash
# Pasang Chromium Playwright (cukup sekali)
npx playwright install chromium

# Jalankan script capture (otomatis menyalakan Vite & membuat ZIP)
node capture-promo-assets.mjs
```

---

## Struktur Proyek

```text
sakuramachi-days-pixel/
├── public/
│   ├── favicon.png               # Ikon tab browser & PWA (transparan)
│   └── favicon.ico               # Ikon ICO multi-resolusi
├── src/
│   ├── components/
│   │   ├── HUD.tsx               # HUD adaptif Desktop/Mobile, Joystick, Misi, Radio FM
│   │   ├── JapaneseText.tsx      # Renderer Furigana adaptif, Romaji & kamus klik per kata
│   │   ├── Modals.tsx            # Dialog NPC, Baito, SRS, Kaki-Renshu, Kamus, Lemari, Omikuji, Ema, Panorama
│   │   ├── StartScreen.tsx       # Layar awal, registrasi karakter & tes penempatan level
│   │   ├── SumahoPhone.tsx       # Ponsel lipat Garakei (Peta, Chat, Cuaca, Zukan, Save JSON)
│   │   └── Tooltip.tsx           # Tooltip ringan anti-overflow
│   ├── data/
│   │   ├── curriculum.ts         # Bank kosakata, Kana, Tata Bahasa, Dialog, Baito, Ujian, Radio & Jadwal JR
│   │   └── pixelWorldData.ts     # Peta 8 zona, bangunan, pohon, NPC, interactables & collision
│   ├── pixel/
│   │   ├── PixelCanvas.tsx       # Main game loop 60fps, kamera, partikel, refleksi hujan & pencahayaan
│   │   ├── pixelBuildings.ts     # Renderer bangunan luar & interior (Apato, Konbini, Ramen, Kafe, Toko Buku)
│   │   └── pixelSprites.ts       # Renderer karakter 4 arah (8 rambut, 10 outfit), potret ekspresi & properti
│   ├── store/
│   │   └── useGameStore.ts       # Zustand state store, SRS engine, progres misi & penyimpanan otomatis
│   ├── types/
│   │   └── game.ts               # Definisi tipe TypeScript inti
│   ├── utils/
│   │   └── audio.ts              # Web Audio BGM/SFX engine & Japanese TTS wrapper
│   ├── App.tsx                   # Root aplikasi, routing interaksi & debug hook
│   ├── index.css                 # Gaya global, kelas pixel-canvas & tema warna Dusk/Sakura
│   └── main.tsx                  # Entry point React
├── tests/
│   └── contact-sheet.spec.ts     # Pengujian visual Playwright
├── capture-promo-assets.mjs      # Automasi rekam video & screenshot promo Desktop + Mobile
├── index.html                    # Entry HTML + font & favicon
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Palet Warna Resmi

| Elemen | Hex |
| :--- | :--- |
| Deep Dark Plum (Latar Utama) | `#16111E` |
| Sakura Pink (Aksen Utama) | `#FFB7C5` |
| Soft Lavender (Sekunder) | `#E2D1F9` |
| Ice Cyan (Sorotan / Interaksi) | `#A2E4F5` |
| Warm Gold (Yen / XP / Lentera) | `#FFE28A` |
| Off-White Text | `#F8F6FA` |

---

## Lisensi

Proyek ini dibuat untuk tujuan pembelajaran dan pengembangan portofolio. Silakan sesuaikan atau kembangkan lebih lanjut sesuai kebutuhan.