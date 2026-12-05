<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PageAccessTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public static function pagesPerRole(): array
    {
        return [
            'admin' => ['admin', ['/dashboard', '/users', '/users/create', '/sales/monitoring', '/cash-in', '/customer-info']],
            'collection' => ['collection', ['/dashboard', '/sales/monitoring', '/collection/letters', '/cash-in', '/customer-info']],
            'sales' => ['sales', ['/dashboard', '/sales/monitoring', '/sales/telecollection', '/sales/invoice', '/cash-in', '/customer-info']],
        ];
    }

    #[DataProvider('pagesPerRole')]
    public function test_role_can_open_its_pages(string $username, array $pages): void
    {
        $user = User::where('username', $username)->firstOrFail();

        foreach ($pages as $page) {
            $this->actingAs($user)->get($page)->assertOk();
        }
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/');
    }

    public function test_non_admin_cannot_open_user_management(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();

        $this->actingAs($sales)->get('/users')->assertForbidden();
    }
}
