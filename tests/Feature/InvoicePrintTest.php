<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InvoicePrintTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_sales_can_print_invoice_with_consistent_totals(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();
        $invoice = Invoice::with('customer')->firstOrFail();
        $invoice->update(['total_tagihan' => 18_675_667]);

        $this->actingAs($sales)->get("/sales/invoice/{$invoice->invoice_id}/print")
            ->assertOk()
            ->assertSee($invoice->invoice_id)
            ->assertSee($invoice->customer->nama_pelanggan)
            ->assertSee('Rp 18.675.667')
            ->assertSee('16.815.916')  // harga jual
            ->assertSee('1.849.751')   // PPN
            ->assertSee('10.000')      // materai
            ->assertSee('Delapan Belas Juta Enam Ratus Tujuh Puluh Lima Ribu Enam Ratus Enam Puluh Tujuh Rupiah')
            ->assertSee('DOKUMEN DEMO');
    }

    public function test_only_sales_can_print_invoice(): void
    {
        $invoice = Invoice::firstOrFail();
        $collection = User::where('username', 'collection')->firstOrFail();

        $this->get("/sales/invoice/{$invoice->invoice_id}/print")->assertRedirect('/');
        $this->actingAs($collection)->get("/sales/invoice/{$invoice->invoice_id}/print")->assertForbidden();
    }

    public function test_unknown_invoice_returns_404(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();

        $this->actingAs($sales)->get('/sales/invoice/TIDAK-ADA/print')->assertNotFound();
    }
}
