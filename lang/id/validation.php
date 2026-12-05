<?php

// Hanya rule yang dipakai aplikasi ini; rule lain jatuh ke bahasa Inggris (APP_FALLBACK_LOCALE=en).
return [
    'after_or_equal' => ':Attribute harus tanggal setelah atau sama dengan :date.',
    'confirmed' => 'Konfirmasi :attribute tidak cocok.',
    'date' => ':Attribute bukan tanggal yang valid.',
    'email' => ':Attribute harus berupa alamat email yang valid.',
    'exists' => ':Attribute yang dipilih tidak ditemukan.',
    'file' => ':Attribute harus berupa file.',
    'in' => ':Attribute yang dipilih tidak valid.',
    'max' => [
        'file' => ':Attribute maksimal :max kilobyte.',
        'numeric' => ':Attribute maksimal :max.',
        'string' => ':Attribute maksimal :max karakter.',
    ],
    'mimes' => ':Attribute harus berupa file dengan tipe: :values.',
    'min' => [
        'file' => ':Attribute minimal :min kilobyte.',
        'numeric' => ':Attribute minimal :min.',
        'string' => ':Attribute minimal :min karakter.',
    ],
    'numeric' => ':Attribute harus berupa angka.',
    'required' => ':Attribute wajib diisi.',
    'required_unless' => ':Attribute wajib diisi kecuali :other adalah :values.',
    'string' => ':Attribute harus berupa teks.',
    'unique' => ':Attribute sudah dipakai.',

    'attributes' => [
        'user_id' => 'ID user',
        'nama_lengkap' => 'nama lengkap',
        'username' => 'username',
        'email' => 'email',
        'password' => 'password',
        'role' => 'role',
        'status' => 'status',
        'file' => 'file',
        'periode' => 'periode',
        'keterangan' => 'keterangan',
        'invoice_id' => 'invoice',
        'status_progress' => 'status progress',
        'catatan' => 'catatan',
        'target_cash_in' => 'target cash-in',
        'tipe_surat' => 'jenis surat',
        'periode_mulai' => 'periode mulai',
        'periode_akhir' => 'periode akhir',
        'jatuh_tempo_surat' => 'jatuh tempo',
    ],
];
