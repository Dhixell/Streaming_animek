<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Requests\UploadThumbnailRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class CreatorStudioController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MediaResource::collection(
            Media::with('creator')->latest()->get()
        );
    }

    public function show(Media $medium): MediaResource
    {
        return new MediaResource($medium->load('creator'));
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');
        $data['creator_id'] = auth('api')->id();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $media = Media::create($data);

        return (new MediaResource($media->load('creator')))
            ->additional([
                'success' => true,
                'message' => 'Konten berhasil dibuat di Creator Studio',
            ])
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $medium): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            $this->deleteOldThumbnail($medium);
            $data['thumbnail_path'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $medium->update($data);

        return (new MediaResource($medium->load('creator')))
            ->additional([
                'success' => true,
                'message' => 'Konten berhasil diperbarui',
            ])
            ->response();
    }

    public function destroy(Media $medium): JsonResponse
    {
        $this->deleteOldThumbnail($medium);
        $medium->delete();

        return response()->json([
            'success' => true,
            'message' => 'Konten berhasil dihapus dari Creator Studio',
        ]);
    }

    public function uploadThumbnail(UploadThumbnailRequest $request, Media $medium): JsonResponse
    {
        $this->deleteOldThumbnail($medium);
        $path = $this->storeThumbnail($request->file('thumbnail'));

        $medium->update([
            'thumbnail_path' => $path,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thumbnail berhasil diunggah',
            'thumbnail_path' => $path,
            'thumbnail_url' => Storage::disk('public')->url($path),
            'data' => new MediaResource($medium->load('creator')),
        ]);
    }

    private function storeThumbnail(UploadedFile $file): string
    {
        return $file->store('thumbnails', 'public');
    }

    private function deleteOldThumbnail(Media $medium): void
    {
        if ($medium->thumbnail_path && Storage::disk('public')->exists($medium->thumbnail_path)) {
            Storage::disk('public')->delete($medium->thumbnail_path);
        }
    }
}
