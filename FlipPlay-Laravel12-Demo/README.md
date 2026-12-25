# FlipPlay REST API — Laravel 12

Paket implementasi DEMO Modul 4 berdasarkan proyek OOP FlipPlay Modul 3.
Paket ini berisi file aplikasi yang perlu ditempatkan ke dalam project Laravel 12 baru. Folder `vendor/` tidak disertakan; instalasi dependency dilakukan melalui Composer.

## Fitur
- CRUD Media: index, show, store, update, destroy
- User dan relasi many-to-many `belongsToMany`
- Migration `media` dan `media_user`
- Form Request untuk POST/PATCH (validasi judul wajib dan unik)
- API Resource dengan `whenLoaded`
- Pencarian media melalui query `?search=`
- Custom action attach/detach koleksi pengguna
- Penanganan duplikasi koleksi dengan HTTP 409
- Contoh pengujian Postman di `postman/FlipPlay.postman_collection.json`

## A. Persiapan
Pastikan PHP >= 8.2, Composer, dan MySQL tersedia. Buat project Laravel 12:

```bash
composer create-project laravel/laravel:^12.0 FlipPlay-API
cd FlipPlay-API
php artisan install:api
```

Salin isi folder `app/`, `database/`, dan `routes/` dari paket ini ke folder project Laravel yang baru. Jika Windows bertanya apakah file akan diganti, untuk file yang disebutkan pada paket ini pilih **Replace**. Jangan menimpa `.env` milikmu.

## B. Database
Buat database MySQL bernama `flipplay_api`, lalu atur `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_api
DB_USERNAME=root
DB_PASSWORD=
```

Jalankan:

```bash
php artisan config:clear
php artisan migrate
php artisan db:seed
```

Seeder membuat dua pengguna contoh agar endpoint koleksi dapat langsung diuji:
- ID 1: Alex
- ID 2: Bima

Jika database masih kosong dan ingin mengulang dari awal:
```bash
php artisan migrate:fresh --seed
```
Perintah ini menghapus seluruh tabel dan data dalam database tersebut.

## C. Jalankan API

```bash
php artisan serve
```

Base URL: `http://127.0.0.1:8000/api`

Periksa route:
```bash
php artisan route:list --path=api
```

## D. Endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/media` | Daftar media |
| GET | `/media?search=naruto` | Cari judul |
| GET | `/media/{id}` | Detail media dan pengguna yang mengoleksi |
| POST | `/media` | Tambah media |
| PATCH | `/media/{id}` | Ubah media |
| DELETE | `/media/{id}` | Hapus media |
| GET | `/users` | Daftar pengguna |
| GET | `/users/{id}` | Detail pengguna dan koleksi |
| GET | `/users/{id}/collection` | Koleksi pengguna |
| POST | `/users/{user}/collection/{media}` | Tambahkan media ke koleksi (attach) |
| DELETE | `/users/{user}/collection/{media}` | Hapus media dari koleksi (detach) |

Semua request yang mengirim body gunakan `Content-Type: application/json` dan `Accept: application/json`.

### Contoh POST /api/media
```json
{
  "title": "Interstellar",
  "type": "movie",
  "genre": "Sci-Fi",
  "duration_minutes": 169,
  "release_year": 2014
}
```

`type` hanya boleh `movie` atau `music`. `duration_minutes` dan `release_year` harus berupa bilangan positif.

### Contoh PATCH /api/media/1
```json
{
  "title": "Interstellar (Remastered)"
}
```

### Contoh attach
`POST /api/users/1/collection/1`

Tidak memerlukan body. Jika media sudah ada di koleksi pengguna tersebut, API mengembalikan HTTP 409.

### Contoh detach
`DELETE /api/users/1/collection/1`

## E. Pengujian happy path dan failure path

Urutan yang disarankan di Postman:
1. POST `/media` dengan data valid → 201.
2. GET `/media` → 200.
3. GET `/media/1` → 200.
4. PATCH `/media/1` → 200.
5. POST `/users/1/collection/1` → 200.
6. GET `/users/1/collection` → 200.
7. POST attach yang sama sekali lagi → 409.
8. POST `/media` tanpa `title` → 422.
9. POST `/media` dengan judul yang sudah ada → 422.
10. DELETE `/users/1/collection/1` → 200.
11. DELETE `/media/1` → 200.

Lalu uji juga ID yang tidak tersedia untuk memastikan Laravel mengembalikan 404.

## F. Catatan desain
- Proyek Modul 3 menggunakan class `Media`, `Movie`, `Music`, `User`, dan `Library`. Pada implementasi Laravel, `Media` dan `User` menjadi model Eloquent; `Movie` dan `Music` direpresentasikan sebagai nilai kolom `type` agar satu endpoint CRUD media dapat mengelola semua jenis media.
- Koleksi pengguna disimpan pada tabel pivot `media_user` dengan unique gabungan `user_id` dan `media_id`.
- Laravel 12 tidak selalu menyediakan `routes/api.php` pada instalasi baru. Karena itu jalankan `php artisan install:api` sebelum menyalin file route paket ini.
