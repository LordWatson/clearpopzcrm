<?php

namespace Tests\Feature\Api;

use App\Models\Contact;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_replace_recursive([
            'external_id' => '1001',
            'number' => '#1001',
            'customer' => ['email' => 'Jane@Example.com', 'first_name' => 'Jane', 'last_name' => 'Doe', 'company' => 'Acme Ltd'],
            'items' => [
                ['sku' => 'POP-01', 'name' => 'Popz Classic', 'quantity' => 2, 'unit_price' => 12.50],
                ['name' => 'Variety Box', 'quantity' => 1, 'unit_price' => 39],
            ],
            'shipping' => 4.99,
            'total' => 68.99,
        ], $overrides);
    }

    private function token(array $abilities = ['orders:write']): string
    {
        return User::factory()->create()->createToken('website', $abilities)->plainTextToken;
    }

    public function test_it_rejects_requests_without_a_valid_key(): void
    {
        $this->postJson('/api/v1/orders', $this->payload())->assertUnauthorized();
        $this->withToken('nope')->postJson('/api/v1/orders', $this->payload())->assertUnauthorized();
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_it_rejects_a_key_without_the_orders_ability(): void
    {
        $this->withToken($this->token(['something:else']))
            ->postJson('/api/v1/orders', $this->payload())
            ->assertForbidden();
    }

    public function test_it_creates_the_order_its_items_and_the_customer(): void
    {
        $this->withToken($this->token())
            ->postJson('/api/v1/orders', $this->payload())
            ->assertCreated()
            ->assertJson(['external_id' => '1001', 'status' => 'pending', 'created' => true]);

        $order = Order::with('items', 'contact.company')->sole();

        $this->assertSame('68.99', $order->total);
        $this->assertSame('64.00', $order->subtotal); // derived from the items when not sent
        $this->assertSame('USD', $order->currency);
        $this->assertSame(['25.00', '39.00'], $order->items->pluck('total')->all());
        $this->assertSame('jane@example.com', $order->contact->email);
        $this->assertSame('customer', $order->contact->status);
        $this->assertSame('website', $order->contact->source);
        $this->assertSame('Acme Ltd', $order->contact->company->name);
        $this->assertSame(1, $order->contact->activities()->count());
    }

    public function test_reposting_an_order_updates_it_instead_of_duplicating(): void
    {
        $token = $this->token();

        $this->withToken($token)->postJson('/api/v1/orders', $this->payload(['status' => 'paid']))->assertCreated();

        // A retry that carries no status must not knock the order back to pending.
        $this->withToken($token)
            ->postJson('/api/v1/orders', ['items' => [['name' => 'Only item', 'quantity' => 1, 'unit_price' => 5]], 'total' => 5] + $this->payload())
            ->assertOk()
            ->assertJson(['status' => 'paid', 'created' => false]);

        $this->withToken($token)->postJson('/api/v1/orders', $this->payload(['status' => 'refunded']))->assertOk();

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('contacts', 1);
        $this->assertSame('refunded', Order::sole()->status);
        $this->assertSame(2, Order::sole()->items()->count());
        $this->assertSame(1, Contact::sole()->activities()->count());
    }

    public function test_an_order_attaches_to_an_existing_contact_without_overwriting_them(): void
    {
        $contact = Contact::create(['first_name' => 'Janet', 'email' => 'jane@example.com', 'status' => 'lead', 'phone' => '111']);

        $this->withToken($this->token())
            ->postJson('/api/v1/orders', $this->payload(['customer' => ['phone' => '999']]))
            ->assertCreated()
            ->assertJson(['contact_id' => $contact->id]);

        $contact->refresh();
        $this->assertSame('Janet', $contact->first_name);
        $this->assertSame('111', $contact->phone);
        $this->assertSame('Doe', $contact->last_name);
        $this->assertSame('customer', $contact->status);
    }

    public function test_it_validates_the_payload(): void
    {
        $this->withToken($this->token())
            ->postJson('/api/v1/orders', ['external_id' => '1', 'customer' => ['email' => 'not-an-email'], 'items' => [['name' => 'x', 'quantity' => 0, 'unit_price' => -1]], 'status' => 'shipped'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer.email', 'items.0.quantity', 'items.0.unit_price', 'total', 'status']);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('contacts', 0);
    }
}
