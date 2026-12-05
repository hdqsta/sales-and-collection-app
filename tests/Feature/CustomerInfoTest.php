<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerInfoTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_search_finds_customer_by_name_id_or_contract(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();

        foreach (['Sinar', '100000000553', '024/P1'] as $term) {
            $this->actingAs($sales)->get('/customer-info?search='.urlencode($term))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Customer/Index')
                    ->has('customers.data', 1)
                    ->where('customers.data.0.customer_id', '100000000553'));
        }
    }
}
