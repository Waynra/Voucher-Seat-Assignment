# Panduan Belajar Pembuatan Proyek (Step-by-Step & Konsep Kunci)

Dokumen ini menjelaskan alur kerja terstruktur yang kita gunakan untuk membangun aplikasi **SkyVoucher** dan daftar konsep penting yang wajib dikuasai untuk menjadi developer full-stack profesional (React + Laravel).

---

## 1. Alur Kerja Langkah-demi-Langkah (Step-by-Step)

Dalam membangun proyek ini, kita menerapkan pendekatan **Backend-First (Tulis API & Tes terlebih dahulu)** baru kemudian **Frontend-Last (Desain UI & Integrasi)**.

### Langkah 1: Setup Workspace & Git
- **Aktivitas**: Menginisialisasi repositori Git dan membuat `.gitignore`.
- **Alasan**: `.gitignore` wajib disiapkan di awal agar folder dependencies raksasa (`node_modules/`, `vendor/`) serta file lokal sensitif (`.env`, `vouchers.db`) tidak ikut terunggah ke Git.
- **Konsep penting**: Dasar Git (`init`, `add`, `commit`) dan integrasi repositori remote.

### Langkah 2: Inisialisasi Backend (Laravel 11)
- **Aktivitas**: Membuat proyek Laravel baru, mengonfigurasi `.env` ke SQLite dengan quotes (`"C:/absolute/path/..."`) untuk menangani spasi/karakter Windows.
- **Alasan**: Laravel 11 secara default menggunakan SQLite yang sangat praktis untuk proyek skala kecil karena tidak membutuhkan server database eksternal (seperti MySQL/PostgreSQL).
- **Konsep penting**: Struktur direktori Laravel dan manajemen environment variables (`.env`).

### Langkah 3: Model & Migrasi Database
- **Aktivitas**: Membuat model `Voucher` beserta file migrasi tabel `vouchers`.
- **Alasan**: Kita menambahkan composite unique key `$table->unique(['flight_number', 'flight_date'])`. Ini adalah perlindungan level terendah (database-level) untuk mencegah entri duplikat secara mutlak meskipun ada request konkuren yang masuk bersamaan.
- **Konsep penting**: Skema database relasional, tipe data migrasi, indexing (`unique`), dan mass assignment protection (`$fillable` di Model).

### Langkah 4: Pembuatan Service Layer (SeatGeneratorService)
- **Aktivitas**: Membuat class khusus `SeatGeneratorService` untuk menampung data seat map pesawat (ATR, Airbus, Boeing) dan logika pengacakan kursi.
- **Alasan**: Menerapkan prinsip **Separation of Concerns** (Pemisahan Tanggung Jawab). Kode pengacakan kursi tidak diletakkan di Controller agar Controller tetap bersih dan logika tersebut mudah diuji secara terpisah.
- **Konsep penting**: OOP (Object-Oriented Programming), Service Pattern, algoritma manipulasi array PHP (`shuffle`, `array_slice`, `usort`).

### Langkah 5: Form Request & API Resource
- **Aktivitas**: Membuat `CheckVoucherRequest` & `GenerateVoucherRequest` untuk validasi input, serta `VoucherResource` untuk format JSON output.
- **Alasan**: 
  - Form Request memisahkan logika validasi sebelum controller dijalankan. Jika validasi gagal, Laravel otomatis mengembalikan respons `422 Unprocessable Entity`.
  - API Resource memastikan struktur data yang dikembalikan ke React konsisten. Kita juga mematikan pembungkus bawaan (`JsonResource::withoutWrapping()`) agar responsnya bersih (tidak bersarang di bawah kunci `"data"`).
- **Konsep penting**: Validasi request HTTP, kustomisasi pesan kesalahan, transformator data (API Resource).

### Langkah 6: Controller, Routing & Exception Handling
- **Aktivitas**: Membuat `VoucherController`, mendaftarkan rute di `routes/api.php`, dan mengaitkannya di `bootstrap/app.php`.
- **Alasan**: Controller bertindak sebagai "polisi lalu lintas" yang memanggil service dan mengembalikan respons. Kita menyertakan blok `try-catch` untuk menangkap `QueryException` (bila terjadi kegagalan unique constraint) dan meresponsnya dengan status code `422` secara anggun.
- **Konsep penting**: RESTful API design, routing, try-catch exception handling, HTTP status codes (`200 OK`, `201 Created`, `422 Unprocessable Entity`).

### Langkah 7: Otomatisasi Uji Coba (Feature Testing)
- **Aktivitas**: Menulis `VoucherTest.php` untuk memvalidasi endpoint `/api/check` and `/api/generate` menggunakan SQLite in-memory (`RefreshDatabase`).
- **Alasan**: Tes otomatis menjamin bahwa perubahan di masa depan tidak merusak logika yang sudah berjalan (mencegah regresi).
- **Konsep penting**: Automated Testing, PHPUnit/Pest di Laravel, mock database transactions.

### Langkah 8: Setup Frontend (React + Vite + Tailwind CSS v4)
- **Aktivitas**: Membuat aplikasi React dengan Vite dan menginstal Tailwind CSS v4 menggunakan `@tailwindcss/vite`.
- **Alasan**: Vite memberikan proses kompilasi instan sewaktu development. Tailwind v4 memindahkan konfigurasi kustom (seperti keyframes/animasi) ke dalam CSS via direktif `@theme`, membuat build lebih cepat dan konfigurasi tersentralisasi di CSS.
- **Konsep penting**: Module Bundler (Vite), CSS Utility-First, Tailwind v4 compiler directives.

### Langkah 9: Komponen & State Management di React
- **Aktivitas**: Membuat komponen `SeatingChart.jsx` dan mengintegrasikannya dengan halaman utama `App.jsx`.
- **Alasan**: 
  - Menggunakan React state (`useState`) untuk melacak data form, loading spinner, pesan eror, dan kursi terisi.
  - Memakai Fetch API (`async/await`) untuk memanggil API backend.
  - Memanfaatkan `useRef` dan `useEffect` untuk melakukan auto-scroll secara mulus menuju kursi yang berhasil didapatkan pemenang voucher.
- **Konsep penting**: React Hooks (`useState`, `useEffect`, `useRef`), Asynchronous JavaScript, conditional rendering, CSS Grid & Flexbox untuk rendering kursi pesawat.

### Langkah 10: Dockerization
- **Aktivitas**: Membuat `Dockerfile` dan `docker-compose.yml` untuk membungkus backend dan frontend ke dalam container Docker.
- **Alasan**: Docker menjamin proyek dapat dijalankan di komputer mana pun tanpa perlu menginstal PHP, Composer, Node, atau database secara manual. Cukup dengan perintah `docker-compose up --build`.
- **Konsep penting**: Containerization, port-mapping, volume mounting, multi-container orchestration.

---

## 2. Konsep Kunci yang Harus Anda Kuasai

Jika Anda ingin mahir membangun proyek sejenis dari nol, fokuslah untuk mempelajari topik-topik berikut:

### A. Sektor Backend (PHP Laravel)
1. **Eloquent ORM**: Pahami relasi database, query builder, properti `$fillable` vs `$guarded`, dan database migrations.
2. **Validasi Request**: Kuasai cara membuat Form Request kustom dan cara menulis rule validasi (`required`, `date_format`, `in:a,b,c`, dll).
3. **Dependency Injection & Service Container**: Pahami bagaimana Laravel otomatis menyuntikkan (inject) class `SeatGeneratorService` ke method controller.
4. **Exception Handling**: Pelajari cara memotong (intercept) error sistem dan mengubahnya menjadi pesan JSON yang ramah pengguna.
5. **REST API Standards**: Pahami kegunaan metode HTTP (`GET`, `POST`, `PUT`, `DELETE`) dan status code yang tepat untuk setiap jenis respons.

### B. Sektor Frontend (React & CSS)
1. **Hooks Dasar**: 
   - `useState`: Untuk menyimpan data yang memicu render ulang UI saat nilainya berubah.
   - `useEffect`: Untuk melakukan side-effects seperti memanggil API backend saat komponen dimuat atau data berubah.
   - `useRef`: Untuk mengakses elemen DOM secara langsung (misalnya memicu fungsi scroll).
2. **Asynchronous JS**: Kuasai penggunaan `fetch()` atau `axios`, serta teknik penanganan error menggunakan `try-catch` di dalam fungsi `async`.
3. **Tailwind CSS & Responsive Design**: Pahami cara menyusun grid responsif (`grid-cols-1 md:grid-cols-3`) dan menggunakan transisi/animasi transparan (`transition-all`, `animate-fade-in`).
4. **State Uplifting & Props**: Pelajari cara mengirimkan data dari komponen induk (`App.jsx`) ke komponen anak (`SeatingChart.jsx`) melalui `props`.

### C. Sektor DevOps & Tools
1. **Dasar Docker**: Mengerti perbedaan `Dockerfile` (instruksi membangun image satu layanan) dengan `docker-compose.yml` (orkestrasi jalannya banyak layanan).
2. **Konsep Volume di Docker**: Pahami bagaimana volume digunakan untuk menyinkronkan file lokal komputer Anda ke dalam container secara real-time saat development.
3. **Manajemen Git**: Biasakan menulis pesan commit yang deskriptif dan logis (mengikuti standar *Semantic Commits* seperti `feat(...)`, `fix(...)`, `chore(...)`, `test(...)`).
