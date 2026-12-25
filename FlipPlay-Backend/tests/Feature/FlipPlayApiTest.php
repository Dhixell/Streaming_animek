<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    private function createCreator(): User
    {
        return User::create([
            'name' => 'Creator Test',
            'email' => 'creator@test.com',
            'password' => 'password123',
            'role' => User::ROLE_CREATOR,
        ]);
    }

    private function createRegularUser(): User
    {
        return User::create([
            'name' => 'User Test',
            'email' => 'user@test.com',
            'password' => 'password123',
            'role' => User::ROLE_USER,
        ]);
    }

    public function test_register_always_assigns_default_user_role_even_if_creator_is_sent(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Hacker User',
            'email' => 'hacker@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'creator',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.role', 'user');

        $this->assertDatabaseHas('users', [
            'email' => 'hacker@test.com',
            'role' => 'user',
        ]);
    }

    public function test_me_without_token_returns_401(): void
    {
        $this->getJson('/api/auth/me')->assertStatus(401);
    }

    public function test_login_me_and_logout_invalidate_token(): void
    {
        $user = $this->createRegularUser();

        // Wrong password
        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertStatus(401);

        // Valid login
        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['access_token', 'token_type', 'expires_in', 'user']);

        $token = $loginResponse->json('access_token');

        // /me with token -> 200
        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('data.email', $user->email);

        // Logout
        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/auth/logout')
            ->assertStatus(200);

        // Reusing logged-out token -> 401
        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    public function test_public_media_routes_are_accessible_without_token(): void
    {
        $media = Media::create([
            'title' => 'Public Movie',
            'type' => 'movie',
            'genre' => 'Action',
            'duration_minutes' => 120,
            'release_year' => 2024,
        ]);

        $this->getJson('/api/media')->assertStatus(200);
        $this->getJson("/api/media/{$media->id}")->assertStatus(200);
    }

    public function test_creator_studio_rejects_unauthenticated_and_user_role(): void
    {
        $user = $this->createRegularUser();
        $media = Media::create([
            'title' => 'Existing Media',
            'type' => 'movie',
            'genre' => 'Drama',
            'duration_minutes' => 90,
            'release_year' => 2023,
        ]);

        // Without token -> 401
        $this->getJson('/api/creator/media')->assertStatus(401);
        $this->postJson('/api/creator/media', [])->assertStatus(401);

        // With 'user' role -> 403
        $token = auth('api')->login($user);
        $headers = ['Authorization' => "Bearer {$token}"];

        $this->withHeaders($headers)->getJson('/api/creator/media')->assertStatus(403);
        $this->withHeaders($headers)->postJson('/api/creator/media', [
            'title' => 'Blocked Media',
            'type' => 'movie',
            'genre' => 'Action',
            'duration_minutes' => 100,
            'release_year' => 2024,
        ])->assertStatus(403);
        $this->withHeaders($headers)->putJson("/api/creator/media/{$media->id}", [
            'title' => 'Updated',
        ])->assertStatus(403);
        $this->withHeaders($headers)->deleteJson("/api/creator/media/{$media->id}")->assertStatus(403);
        $this->withHeaders($headers)->postJson("/api/creator/media/{$media->id}/thumbnail", [])->assertStatus(403);
    }

    public function test_creator_studio_crud_and_thumbnail_upload(): void
    {
        Storage::fake('public');

        $creator = $this->createCreator();
        $token = auth('api')->login($creator);
        $headers = ['Authorization' => "Bearer {$token}"];

        // Create with valid thumbnail (1x1 PNG binary, works without ext-gd)
        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $file = UploadedFile::fake()->createWithContent('poster.png', $pngBytes);
        $createResponse = $this->withHeaders($headers)->post('/api/creator/media', [
            'title' => 'Creator Film',
            'type' => 'movie',
            'genre' => 'Sci-Fi',
            'duration_minutes' => 135,
            'release_year' => 2025,
            'thumbnail' => $file,
        ], ['Accept' => 'application/json']);

        $createResponse->assertStatus(201)
            ->assertJsonPath('data.title', 'Creator Film');

        $mediaId = $createResponse->json('data.id');
        $thumbnailPath = $createResponse->json('data.thumbnail_path');
        $this->assertNotNull($thumbnailPath);
        Storage::disk('public')->assertExists($thumbnailPath);

        // Read list & detail
        $this->withHeaders($headers)->getJson('/api/creator/media')->assertStatus(200);
        $this->withHeaders($headers)->getJson("/api/creator/media/{$mediaId}")->assertStatus(200);

        // Update metadata
        $this->withHeaders($headers)->putJson("/api/creator/media/{$mediaId}", [
            'title' => 'Creator Film Revised',
        ])->assertStatus(200)
            ->assertJsonPath('data.title', 'Creator Film Revised');

        // Upload invalid file type -> 422
        $invalidFile = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');
        $this->withHeaders($headers)->post("/api/creator/media/{$mediaId}/thumbnail", [
            'thumbnail' => $invalidFile,
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Upload oversized file (> 2048 KB) -> 422
        $oversizedFile = UploadedFile::fake()->create('huge.png', 3000, 'image/png');
        $this->withHeaders($headers)->post("/api/creator/media/{$mediaId}/thumbnail", [
            'thumbnail' => $oversizedFile,
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Upload new valid thumbnail -> replaces old one
        $newFile = UploadedFile::fake()->createWithContent('new_poster.png', $pngBytes);
        $uploadResponse = $this->withHeaders($headers)->post("/api/creator/media/{$mediaId}/thumbnail", [
            'thumbnail' => $newFile,
        ], ['Accept' => 'application/json']);

        $uploadResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        $newPath = $uploadResponse->json('thumbnail_path');
        Storage::disk('public')->assertMissing($thumbnailPath);
        Storage::disk('public')->assertExists($newPath);

        // Delete media -> deletes thumbnail too
        $this->withHeaders($headers)->deleteJson("/api/creator/media/{$mediaId}")->assertStatus(200);
        Storage::disk('public')->assertMissing($newPath);
        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
    }
}
