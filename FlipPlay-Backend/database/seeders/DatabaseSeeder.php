<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $creator = User::updateOrCreate(
            ['email' => 'creator@flipplay.com'],
            [
                'name' => 'Creator FlipPlay',
                'password' => 'password',
                'role' => User::ROLE_CREATOR,
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@flipplay.com'],
            [
                'name' => 'User FlipPlay',
                'password' => 'password',
                'role' => User::ROLE_USER,
            ]
        );

        Media::updateOrCreate(
            ['title' => 'Inception'],
            [
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'duration_minutes' => 148,
                'release_year' => 2010,
                'creator_id' => $creator->id,
            ]
        );

        Media::updateOrCreate(
            ['title' => 'Bohemian Rhapsody'],
            [
                'type' => 'music',
                'genre' => 'Rock',
                'duration_minutes' => 6,
                'release_year' => 1975,
                'creator_id' => $creator->id,
            ]
        );
    }
}
