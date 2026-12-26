<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Creates the first Super Admin from environment variables. No default password
 * is ever stored in code. Set these in .env before running the seeder:
 *   ADMIN_EMAIL, ADMIN_PASSWORD (min 12 characters)
 */
class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (! $email || ! $password || strlen($password) < 12) {
            $this->command?->warn('Skipped: set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) in .env first.');

            return;
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Super Admin',
                'password' => Hash::make($password),
                'account_type' => 'staff',
                'status' => 'active',
            ],
        );

        $user->syncRoles(['super-admin']);
    }
}
