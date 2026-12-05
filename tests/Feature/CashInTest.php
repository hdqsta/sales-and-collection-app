<?php

namespace Tests\Feature;

use App\Models\CashIn;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CashInTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function unpaidInvoice(): Invoice
    {
        return Invoice::where('status_pembayaran', 'unpaid')->firstOrFail();
    }

    public function test_admin_confirms_payment_and_records_cash_in(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $invoice = $this->unpaidInvoice();

        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/confirm")
            ->assertRedirect()->assertSessionHas('success');

        $this->assertSame('paid', $invoice->fresh()->status_pembayaran);
        $this->assertDatabaseHas('cash_ins', [
            'invoice_id' => $invoice->invoice_id,
            'jumlah_pembayaran' => $invoice->total_tagihan,
            'status' => 'confirmed',
            'input_by' => $admin->user_id,
        ]);
    }

    public function test_confirming_twice_does_not_duplicate_cash_in(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $invoice = $this->unpaidInvoice();

        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/confirm");
        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/confirm")
            ->assertSessionHas('error');

        $this->assertSame(1, CashIn::where('invoice_id', $invoice->invoice_id)->count());
    }

    public function test_admin_rejects_unpaid_payment(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $invoice = $this->unpaidInvoice();

        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/reject")
            ->assertSessionHas('success');

        $this->assertSame('rejected', $invoice->fresh()->status_pembayaran);
        $this->assertDatabaseMissing('cash_ins', ['invoice_id' => $invoice->invoice_id]);
    }

    public function test_paid_invoice_cannot_be_rejected(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $invoice = $this->unpaidInvoice();

        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/confirm");
        $this->actingAs($admin)->post("/cash-in/{$invoice->invoice_id}/reject")
            ->assertSessionHas('error');

        $this->assertSame('paid', $invoice->fresh()->status_pembayaran);
    }

    public function test_non_admin_cannot_confirm_or_reject(): void
    {
        $invoice = $this->unpaidInvoice();

        foreach (['sales', 'collection'] as $username) {
            $user = User::where('username', $username)->firstOrFail();
            $this->actingAs($user)->post("/cash-in/{$invoice->invoice_id}/confirm")->assertForbidden();
            $this->actingAs($user)->post("/cash-in/{$invoice->invoice_id}/reject")->assertForbidden();
        }

        $this->assertSame('unpaid', $invoice->fresh()->status_pembayaran);
        $this->assertDatabaseMissing('cash_ins', ['invoice_id' => $invoice->invoice_id]);
    }

    public function test_unknown_invoice_returns_404(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();

        $this->actingAs($admin)->post('/cash-in/TIDAK-ADA/confirm')->assertNotFound();
    }
}
