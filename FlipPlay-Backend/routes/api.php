<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CreatorStudioController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserMediaController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (Tanpa Autentikasi)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{medium}', [MediaController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Wajib JWT Token - auth:api)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:api'])->group(function () {
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Relasi User dan Media (Koleksi User)
    Route::post('/users/{user}/media/{medium}', [UserMediaController::class, 'attach']);
    Route::get('/users/{user}/media', [UserMediaController::class, 'index']);
    Route::delete('/users/{user}/media/{medium}', [UserMediaController::class, 'detach']);

    /*
    |--------------------------------------------------------------------------
    | Creator Studio Routes (Wajib JWT Token + Role Creator)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:creator'])->prefix('creator')->group(function () {
        Route::apiResource('media', CreatorStudioController::class);
        Route::post('/media/{medium}/thumbnail', [CreatorStudioController::class, 'uploadThumbnail']);
    });
});
