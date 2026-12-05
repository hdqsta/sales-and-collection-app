<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_forgot_password_page_renders(): void
    {
        $this->get('/forgot-password')->assertOk();
    }

    public function test_user_can_reset_password_via_emailed_link(): void
    {
        Notification::fake();
        $user = User::where('username', 'sales')->firstOrFail();

        $this->post('/forgot-password', ['email' => $user->email])->assertSessionHas('success');

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function ($n) use (&$token, $user) {
            $token = $n->token;
            $mail = $n->toMail($user);
            $this->assertSame('Reset Password', $mail->subject);
            $this->assertSame('Buat Password Baru', $mail->actionText);
            return true;
        });

        $this->get("/reset-password/{$token}?email={$user->email}")->assertOk();

        $this->post('/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'passwordbaru',
            'password_confirmation' => 'passwordbaru',
        ])->assertRedirect('/')->assertSessionHas('success');

        $this->assertTrue(Hash::check('passwordbaru', $user->fresh()->password));

        $this->post('/login', ['username' => 'sales', 'password' => 'passwordbaru'])
            ->assertRedirect('/dashboard');
    }

    public function test_unknown_email_gets_same_response_and_no_mail(): void
    {
        Notification::fake();

        $this->post('/forgot-password', ['email' => 'tidak-ada@example.com'])
            ->assertSessionHas('success')
            ->assertSessionHasNoErrors();

        Notification::assertNothingSent();
    }

    public function test_inactive_user_can_neither_login_nor_reset_password(): void
    {
        Notification::fake();
        $user = User::where('username', 'sales')->firstOrFail();
        $user->update(['status' => 'nonaktif']);

        $this->post('/login', ['username' => 'sales', 'password' => 'password123'])
            ->assertSessionHasErrors('username');
        $this->post('/login', ['username' => $user->email, 'password' => 'password123'])
            ->assertSessionHasErrors('username');
        $this->assertGuest();

        $this->post('/forgot-password', ['email' => $user->email])->assertSessionHas('success');
        Notification::assertNothingSent();
    }

    public function test_invalid_token_is_rejected(): void
    {
        $user = User::where('username', 'sales')->firstOrFail();
        $oldHash = $user->password;

        $this->post('/reset-password', [
            'token' => 'token-palsu',
            'email' => $user->email,
            'password' => 'passwordbaru',
            'password_confirmation' => 'passwordbaru',
        ])->assertSessionHasErrors('email');

        $this->assertSame($oldHash, $user->fresh()->password);
    }
}
