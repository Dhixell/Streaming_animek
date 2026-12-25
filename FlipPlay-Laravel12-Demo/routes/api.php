<?php

use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::apiResource('media', MediaController::class);

Route::get('users', [UserController::class, 'index']);
Route::get('users/{user}', [UserController::class, 'show']);
Route::get('users/{user}/collection', [UserController::class, 'collection']);
Route::post('users/{user}/collection/{media}', [UserController::class, 'attach']);
Route::delete('users/{user}/collection/{media}', [UserController::class, 'detach']);
