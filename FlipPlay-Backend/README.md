# FlipPlay API & Frontend

Aplikasi katalog film dan musik **FlipPlay** berbasis REST API (Laravel 12) dengan autentikasi JWT, otorisasi berbasis role (`user` & `creator`), fitur **Creator Studio** (CRUD + upload thumbnail ke disk `public`), serta integrasi frontend berbasis JavaScript murni (ES Modules).

## Teknologi yang Digunakan
- **Backend:** PHP 8.2, Laravel 12, `php-open-source-saver/jwt-auth`
- **Database:** MySQL (`flipplay_api`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API & `FormData`)
- **Testing:** PHPUnit & Postman Collection

## Akun Demo (Seeder)
| Role | Email | Password |
| :--- | :--- | :--- |
| `creator` | `creator@flipplay.com` | `password` |
| `user` | `user@flipplay.com` | `password` |

> Akun baru yang mendaftar melalui `/api/auth/register` otomatis mendapatkan role `user`.

## Cara Instalasi (Backend)
1. Clone repository lalu masuk ke folder proyek:
   ```bash
   git clone <url-repository>
   cd FlipPlay-API
   ```
2. Install dependency Composer:
   ```bash
   composer install
   ```
3. Salin file `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database MySQL (`DB_DATABASE=flipplay_api`, `DB_USERNAME=root`, `DB_PASSWORD=`):
   ```bash
   cp .env.example .env
   ```
4. Generate `APP_KEY` dan `JWT_SECRET`:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
5. Pastikan service **MySQL** (misal melalui XAMPP) sudah berjalan dan database `flipplay_api` sudah dibuat, lalu jalankan migrasi dan seeder:
   ```bash
   php artisan migrate --seed
   ```
6. Buat symbolic link storage agar file upload dapat diakses via URL publik:
   ```bash
   php artisan storage:link
   ```

## Cara Menjalankan
### 1. Menjalankan Backend
```bash
php artisan serve
```
Server API berjalan di `http://127.0.0.1:8000`.

### 2. Menjalankan Frontend
Pastikan `API_BASE_URL` pada `frontend/js/config.js` mengarah ke `http://127.0.0.1:8000/api`, lalu jalankan salah satu cara berikut:
- Menggunakan **VS Code Live Server**: klik kanan `frontend/index.html` → *Open with Live Server* (umumnya di `http://127.0.0.1:5500`).
- Atau menggunakan built-in server PHP dari terminal baru:
  ```bash
  php -S 127.0.0.1:5500 -t frontend
  ```
  Kemudian buka `http://127.0.0.1:5500` di browser.

## Struktur Folder Utama
```text
FlipPlay-API/
├── app/
│   ├── Http/
│   │   ├── Controllers/      # AuthController, MediaController, CreatorStudioController, UserMediaController
│   │   ├── Middleware/       # RoleMiddleware
│   │   ├── Requests/         # Validasi input & upload file
│   │   └── Resources/        # MediaResource, UserResource
│   └── Models/               # User, Media
├── config/                   # auth.php, cors.php, jwt.php, filesystems.php
├── database/
│   ├── migrations/           # Skema users, media, media_user, role, thumbnail_path
│   └── seeders/              # DatabaseSeeder (akun creator, user, dan data awal)
├── frontend/
│   ├── css/style.css         # Styling aplikasi frontend
│   ├── js/
│   │   ├── config.js         # Konfigurasi terpusat API_BASE_URL
│   │   ├── api.js            # Pembungkus apiFetch & helper error/loading
│   │   ├── auth.js           # Login, register, logout, dan navbar berbasis role
│   │   ├── main.js           # Katalog publik di index.html
│   │   └── creator.js        # Route guard & CRUD Creator Studio di creator.html
│   ├── index.html            # Halaman utama katalog FlipPlay
│   ├── login.html            # Halaman login
│   ├── register.html         # Halaman registrasi
│   └── creator.html          # Halaman Creator Studio (khusus creator)
├── routes/api.php            # Definisi public, protected, dan creator routes
├── .env.example              # Template environment variable (MySQL & JWT)
└── FlipPlay-API-Modul5.postman_collection.json
```

## Dokumentasi Endpoint API

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun baru (role dipaksa `user`). |
| `POST` | `/api/auth/login` | Tidak | Public | Login dan mengembalikan token JWT beserta data user. |
| `GET` | `/api/auth/me` | Ya (Bearer) | `user`, `creator` | Mengambil profil pengguna yang sedang login. |
| `POST` | `/api/auth/logout` | Ya (Bearer) | `user`, `creator` | Menonaktifkan (blacklist) token JWT aktif. |
| `GET` | `/api/media` | Tidak | Public | Menampilkan daftar seluruh konten FlipPlay. |
| `GET` | `/api/media/{medium}` | Tidak | Public | Menampilkan detail satu konten FlipPlay. |
| `GET` | `/api/users/{user}/media` | Ya (Bearer) | `user`, `creator` | Menampilkan daftar media dalam koleksi user. |
| `POST` | `/api/users/{user}/media/{medium}` | Ya (Bearer) | `user`, `creator` | Menambahkan media ke koleksi user. |
| `DELETE` | `/api/users/{user}/media/{medium}` | Ya (Bearer) | `user`, `creator` | Menghapus media dari koleksi user. |
| `GET` | `/api/creator/media` | Ya (Bearer) | `creator` | Menampilkan daftar konten pada Creator Studio. |
| `POST` | `/api/creator/media` | Ya (Bearer) | `creator` | Membuat konten baru (mendukung upload `thumbnail` via `form-data`). |
| `GET` | `/api/creator/media/{medium}` | Ya (Bearer) | `creator` | Menampilkan detail konten di Creator Studio. |
| `PUT` / `PATCH` | `/api/creator/media/{medium}` | Ya (Bearer) | `creator` | Memperbarui data konten (mendukung `_method=PATCH` + upload `thumbnail`). |
| `POST` | `/api/creator/media/{medium}/thumbnail` | Ya (Bearer) | `creator` | Mengunggah atau mengganti thumbnail konten pada disk `public`. |
| `DELETE` | `/api/creator/media/{medium}` | Ya (Bearer) | `creator` | Menghapus konten beserta file thumbnail-nya. |

## Pengujian
- **Postman:** Import file `FlipPlay-API-Modul5.postman_collection.json` ke Postman untuk menguji seluruh skenario sukses dan gagal.
- **PHPUnit:**
  ```bash
  php artisan test
  ```
