<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'alex@flipplay.test'],
            ['name' => 'Alex', 'password' => Hash::make('password')]
        );

        User::updateOrCreate(
            ['email' => 'bima@flipplay.test'],
            ['name' => 'Bima', 'password' => Hash::make('password')]
        );
    }
}
