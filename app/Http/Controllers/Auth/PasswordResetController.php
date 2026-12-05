<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PasswordResetController extends Controller
{
    public function create()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function store(Request $request)
    {
        $request->validate(['email' => ['required', 'email']]);

        // Akun nonaktif diperlakukan seperti email tidak terdaftar.
        $status = Password::sendResetLink([...$request->only('email'), 'status' => 'aktif']);

        if ($status === Password::RESET_THROTTLED) {
            throw ValidationException::withMessages([
                'email' => 'Terlalu sering meminta link reset. Coba lagi beberapa saat lagi.',
            ]);
        }

        // Pesan sama untuk email terdaftar maupun tidak, supaya daftar email user tidak bisa ditebak.
        return back()->with('success', 'Jika email terdaftar, link reset password sudah dikirim.');
    }

    public function edit(Request $request, string $token)
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => $request->query('email', ''),
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'token' => ['required'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $status = Password::reset(
            [...$request->only('email', 'password', 'password_confirmation', 'token'), 'status' => 'aktif'],
            function (User $user, string $password) {
                // Cast 'hashed' di model User yang meng-hash password.
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => 'Link reset tidak valid atau sudah kedaluwarsa. Minta link baru.',
            ]);
        }

        return redirect()->route('login')->with('success', 'Password berhasil diubah. Silakan login.');
    }
}
