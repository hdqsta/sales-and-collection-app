<?php

namespace Tests\Feature;

use App\Models\CollectionLetter;
use App\Models\FollowUp;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardQueueTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function queueFor(string $username): array
    {
        $user = User::where('username', $username)->firstOrFail();
        $queue = null;

        $this->actingAs($user)->get('/dashboard')->assertOk()
            ->assertInertia(function (Assert $page) use (&$queue) {
                $page->component('Dashboard')->has('queue.items')->has('queue.total');
                $queue = $page->toArray()['props']['queue'];
            });

        return $queue;
    }

    public function test_sales_queue_lists_unpaid_invoices_without_follow_up_most_overdue_first(): void
    {
        $queue = $this->queueFor('sales');
        $expected = Invoice::where('status_pembayaran', 'unpaid')->doesntHave('followUps')->count();

        $this->assertSame($expected, $queue['total']);
        $this->assertNotEmpty($queue['items']);
        foreach ($queue['items'] as $item) {
            $this->assertSame('unpaid', $item['status_pembayaran']);
            $this->assertFalse(FollowUp::where('invoice_id', $item['invoice_id'])->exists());
        }
        $dates = array_column($queue['items'], 'tanggal_jatuh_tempo');
        $sorted = $dates;
        sort($sorted);
        $this->assertSame($sorted, $dates);
    }

    public function test_collection_queue_lists_overdue_invoices_without_a_letter(): void
    {
        $queue = $this->queueFor('collection');

        foreach ($queue['items'] as $item) {
            $this->assertSame('unpaid', $item['status_pembayaran']);
            $this->assertLessThan(now()->startOfDay(), \Carbon\Carbon::parse($item['tanggal_jatuh_tempo']));
            $this->assertFalse(CollectionLetter::where('invoice_id', $item['invoice_id'])->exists());
        }
        $this->assertSame(
            Invoice::where('status_pembayaran', 'unpaid')->whereDate('tanggal_jatuh_tempo', '<', today())->doesntHave('collectionLetters')->count(),
            $queue['total']
        );
    }

    public function test_admin_queue_lists_unpaid_invoices_whose_target_cash_in_has_arrived(): void
    {
        $invoice = Invoice::where('status_pembayaran', 'unpaid')->firstOrFail();
        FollowUp::create([
            'follow_up_id' => 'FU-TEST-DUE',
            'invoice_id' => $invoice->invoice_id,
            'customer_id' => $invoice->customer_id,
            'sales_staff_id' => 'SAL001',
            'status_progress' => 'verifikasi_pembayaran',
            'catatan' => 'Pelanggan bilang sudah transfer.',
            'target_cash_in' => today()->toDateString(),
            'status_follow_up' => 'sudah',
        ]);

        $queue = $this->queueFor('admin');

        $this->assertContains($invoice->invoice_id, array_column($queue['items'], 'invoice_id'));
        foreach ($queue['items'] as $item) {
            $this->assertSame('unpaid', $item['status_pembayaran']);
            $this->assertNotNull($item['target_cash_in']);
            $this->assertLessThanOrEqual(today(), \Carbon\Carbon::parse($item['target_cash_in']));
        }
    }
}
