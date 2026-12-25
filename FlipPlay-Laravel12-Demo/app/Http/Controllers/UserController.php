<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection(User::query()->with('media')->paginate(10));
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    public function collection(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    public function attach(User $user, Media $media): JsonResponse
    {
        if ($user->media()->whereKey($media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna.',
            ], 409);
        }

        $user->media()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi.',
            'data' => new UserResource($user->load('media')),
        ], 200);
    }

    public function detach(User $user, Media $media): JsonResponse
    {
        $detached = $user->media()->detach($media->id);

        if ($detached === 0) {
            return response()->json([
                'message' => 'Media tersebut tidak ditemukan di koleksi pengguna.',
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi.',
            'data' => new UserResource($user->load('media')),
        ], 200);
    }
}
