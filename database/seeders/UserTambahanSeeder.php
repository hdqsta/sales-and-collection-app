<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserTambahanSeeder extends Seeder
{
    public function run(): void
    {
        $newUsers = [
            // --- Administrator Tambahan ---
            [
                'user_id' => 'ADM002',
                'username' => 'admin2',
                'password' => Hash::make('password123'),
                'nama_lengkap' => 'Demo Administrator 2',
                'email' => 'admin2@example.com',
                'role' => 'administrator',
                'status' => 'aktif'
            ],

            // --- Collection Staff Tambahan ---
            [
                'user_id' => 'COL002',
                'username' => 'collection2',
                'password' => Hash::make('password123'),
                'nama_lengkap' => 'Demo Collection 2',
                'email' => 'collection2@example.com',
                'role' => 'collection_staff',
                'status' => 'aktif'
            ],
            [
                'user_id' => 'COL003',
                'username' => 'collection3',
                'password' => Hash::make('password123'),
                'nama_lengkap' => 'Demo Collection 3',
                'email' => 'collection3@example.com',
                'role' => 'collection_staff',
                'status' => 'aktif'
            ],

            // --- Sales Staff Tambahan ---
            [
                'user_id' => 'SAL002',
                'username' => 'sales2',
                'password' => Hash::make('password123'),
                'nama_lengkap' => 'Demo Sales 2',
                'email' => 'sales2@example.com',
                'role' => 'sales_staff',
                'status' => 'aktif'
            ],
            [
                'user_id' => 'SAL003',
                'username' => 'sales3',
                'password' => Hash::make('password123'),
                'nama_lengkap' => 'Demo Sales 3',
                'email' => 'sales3@example.com',
                'role' => 'sales_staff',
                'status' => 'aktif'
            ],
        ];

        foreach ($newUsers as $user) {
            // Gunakan firstOrCreate untuk mencegah error jika tidak sengaja dijalankan 2x
            User::firstOrCreate(
                ['user_id' => $user['user_id']], // Cek berdasarkan ID
                $user // Data yang dimasukkan jika ID belum ada
            );
        }
    }
}