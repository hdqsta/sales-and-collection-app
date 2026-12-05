<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function admin(): User
    {
        return User::where('username', 'admin')->firstOrFail();
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'user_id' => 'SAL099',
            'nama_lengkap' => 'Demo Sales Baru',
            'username' => 'salesbaru',
            'email' => 'salesbaru@example.test',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
            'role' => 'sales_staff',
            'status' => 'aktif',
        ], $overrides);
    }

    public function test_admin_can_create_user_with_hashed_password(): void
    {
        $this->actingAs($this->admin())->post('/users', $this->validPayload())
            ->assertRedirect('/users');

        $user = User::findOrFail('SAL099');
        $this->assertSame('sales_staff', $user->role);
        $this->assertTrue(Hash::check('rahasia123', $user->password));
    }

    public function test_create_rejects_duplicate_username_and_bad_role(): void
    {
        $this->actingAs($this->admin())
            ->post('/users', $this->validPayload(['username' => 'sales', 'role' => 'superadmin']))
            ->assertSessionHasErrors([
                'username' => 'Username sudah dipakai.',
                'role' => 'Role yang dipilih tidak valid.',
            ]);

        $this->assertNull(User::find('SAL099'));
    }

    public function test_admin_can_update_user_and_keep_password_when_blank(): void
    {
        $target = User::where('username', 'sales2')->firstOrFail();
        $oldHash = $target->password;

        $this->actingAs($this->admin())->put("/users/{$target->user_id}", [
            'nama_lengkap' => 'Nama Diubah',
            'username' => $target->username,
            'email' => $target->email,
            'role' => 'collection_staff',
            'status' => 'nonaktif',
            'password' => '',
        ])->assertRedirect('/users');

        $target->refresh();
        $this->assertSame('Nama Diubah', $target->nama_lengkap);
        $this->assertSame('collection_staff', $target->role);
        $this->assertSame('nonaktif', $target->status);
        $this->assertSame($oldHash, $target->password);
    }

    public function test_admin_can_delete_other_user_but_not_self(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post('/users', $this->validPayload());

        $this->actingAs($admin)->delete('/users/SAL099')->assertRedirect('/users');
        $this->assertNull(User::find('SAL099'));

        $this->actingAs($admin)->delete("/users/{$admin->user_id}")->assertSessionHasErrors('error');
        $this->assertNotNull(User::find($admin->user_id));
    }

    public function test_user_with_activity_history_cannot_be_deleted(): void
    {
        $collection = User::where('username', 'collection')->firstOrFail();
        $this->assertTrue(\App\Models\CollectionLetter::where('created_by', $collection->user_id)->exists());

        $this->actingAs($this->admin())->delete("/users/{$collection->user_id}")
            ->assertSessionHasErrors('error');

        $this->assertNotNull(User::find($collection->user_id));
    }

    public function test_non_admin_cannot_manage_users(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();
        $target = User::where('username', 'sales2')->firstOrFail();

        $this->actingAs($sales)->post('/users', $this->validPayload())->assertForbidden();
        $this->actingAs($sales)->delete("/users/{$target->user_id}")->assertForbidden();
        $this->assertNull(User::find('SAL099'));
        $this->assertNotNull(User::find($target->user_id));
    }
}
