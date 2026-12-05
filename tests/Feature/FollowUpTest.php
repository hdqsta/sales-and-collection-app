<?php

namespace Tests\Feature;

use App\Models\FollowUp;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FollowUpTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function sales(): User
    {
        return User::where('username', 'sales')->firstOrFail();
    }

    private function invoiceWithoutFollowUp(): Invoice
    {
        return Invoice::doesntHave('followUps')->firstOrFail();
    }

    public function test_follow_up_saves_target_and_invoice_appears_on_invoice_page(): void
    {
        $invoice = $this->invoiceWithoutFollowUp();
        $target = now()->addDays(7)->toDateString();

        $this->actingAs($this->sales())->get('/sales/invoice')
            ->assertDontSee($invoice->invoice_id);

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'verifikasi_user',
            'catatan' => 'Pelanggan janji bayar minggu depan',
            'target_cash_in' => $target,
        ])->assertSessionHasNoErrors();

        $followUp = FollowUp::where('invoice_id', $invoice->invoice_id)->firstOrFail();
        $this->assertSame($target, substr((string) $followUp->target_cash_in, 0, 10));
        $this->assertSame('SAL001', $followUp->sales_staff_id);

        $this->actingAs($this->sales())->get('/sales/invoice')
            ->assertSee($invoice->invoice_id);
    }

    public function test_paid_invoice_cannot_be_followed_up(): void
    {
        $invoice = Invoice::firstOrFail();
        $invoice->update(['status_pembayaran' => 'paid']);
        $before = FollowUp::where('invoice_id', $invoice->invoice_id)->count();

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'verifikasi_user',
            'target_cash_in' => now()->addWeek()->toDateString(),
        ])->assertSessionHas('error');

        $this->assertSame($before, FollowUp::where('invoice_id', $invoice->invoice_id)->count());
    }

    public function test_target_cash_in_is_required_and_cannot_be_in_the_past(): void
    {
        $invoice = $this->invoiceWithoutFollowUp();

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'verifikasi_user',
        ])->assertSessionHasErrors('target_cash_in');

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'verifikasi_user',
            'target_cash_in' => now()->subDay()->toDateString(),
        ])->assertSessionHasErrors('target_cash_in');

        $this->assertFalse(FollowUp::where('invoice_id', $invoice->invoice_id)->exists());
    }

    public function test_pullout_does_not_need_target_cash_in(): void
    {
        $invoice = $this->invoiceWithoutFollowUp();

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'pullout',
        ])->assertSessionHasNoErrors();

        $this->assertNull(FollowUp::where('invoice_id', $invoice->invoice_id)->value('target_cash_in'));
    }

    public function test_unknown_status_is_rejected(): void
    {
        $invoice = $this->invoiceWithoutFollowUp();

        $this->actingAs($this->sales())->post('/sales/follow-up', [
            'invoice_id' => $invoice->invoice_id,
            'status_progress' => 'bukan_status',
            'target_cash_in' => now()->addDay()->toDateString(),
        ])->assertSessionHasErrors('status_progress');
    }
}
