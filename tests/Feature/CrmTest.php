<?php

namespace Tests\Feature;

use App\Models\Activity;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\Order;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CrmTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_reach_the_crm_and_cannot_register(): void
    {
        foreach (['/contacts', '/companies', '/deals', '/orders', '/tasks', '/settings/api-keys'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }

        $this->get('/register')->assertNotFound();
        $this->post('/contacts', ['first_name' => 'X', 'status' => 'lead'])->assertRedirect('/login');
    }

    public function test_every_page_renders_with_seeded_data(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->actingAs(User::first());

        $urls = [
            '/dashboard', '/contacts', '/contacts?search=jane&status=customer&sort=orders_count&direction=asc',
            '/contacts/'.Contact::first()->id, '/companies', '/companies/1', '/deals', '/deals?stage=open&search=acme&owner=1&sort=value&direction=asc', '/deals?stage=won',
            '/orders', '/orders/create', '/orders?search=jane&status=paid&sort=total', '/orders/'.Order::first()->id,
            '/tasks', '/tasks?status=done', '/settings/api-keys',
        ];

        foreach ($urls as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_contacts_can_be_created_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/contacts', ['first_name' => 'Ada', 'email' => 'ADA@example.com', 'status' => 'lead'])
            ->assertRedirect('/contacts/1');
        $this->assertSame('ada@example.com', Contact::sole()->email);

        $this->post('/contacts', ['first_name' => 'Dup', 'email' => 'ada@example.com', 'status' => 'lead'])
            ->assertSessionHasErrors('email');

        $this->put('/contacts/1', ['first_name' => 'Ada', 'last_name' => 'Lovelace', 'email' => 'ada@example.com', 'status' => 'customer']);
        $this->assertSame('Ada Lovelace', Contact::sole()->name);

        $this->delete('/contacts/1')->assertRedirect('/contacts');
        $this->assertDatabaseCount('contacts', 0);
    }

    public function test_moving_a_deal_between_stages_tracks_when_it_closed(): void
    {
        $this->actingAs($user = User::factory()->create());

        $this->post('/deals', ['title' => 'Big one', 'stage' => 'lead', 'value' => 500]);
        $deal = Deal::sole();
        $this->assertSame($user->id, $deal->owner_id);
        $this->assertNull($deal->closed_at);

        $this->patch("/deals/{$deal->id}", ['stage' => 'won']);
        $this->assertNotNull($deal->refresh()->closed_at);
        $this->assertSame('500.00', $deal->value);

        $this->patch("/deals/{$deal->id}", ['stage' => 'negotiation']);
        $this->assertNull($deal->refresh()->closed_at);

        $this->patch("/deals/{$deal->id}", ['stage' => 'nonsense'])->assertSessionHasErrors('stage');
    }

    public function test_tasks_can_be_logged_against_a_record_and_completed(): void
    {
        $this->actingAs(User::factory()->create());
        $contact = Contact::create(['first_name' => 'Ada', 'status' => 'lead']);

        $this->post('/activities', ['type' => 'task', 'body' => 'Call back', 'due_at' => '2030-01-15', 'subject_type' => 'contact', 'subject_id' => $contact->id]);
        $task = $contact->activities()->sole();
        $this->assertSame('2030-01-15 23:59:59', $task->due_at->toDateTimeString());

        $this->put("/activities/{$task->id}", ['completed' => true]);
        $this->assertNotNull($task->refresh()->completed_at);

        $this->post('/activities', ['type' => 'note', 'body' => 'Orphan', 'subject_type' => 'contact', 'subject_id' => 999])->assertStatus(422);
        $this->post('/activities', ['type' => 'note', 'body' => 'Bad type', 'subject_type' => 'user', 'subject_id' => 1])->assertSessionHasErrors('subject_type');
        $this->assertSame(1, Activity::count());
    }

    public function test_staff_can_enter_an_order_by_hand(): void
    {
        $this->actingAs(User::factory()->create());
        $contact = Contact::create(['first_name' => 'Ada', 'status' => 'lead']);

        $this->post('/orders', [
            'contact_id' => $contact->id, 'status' => 'paid', 'shipping' => 5, 'discount' => 2.50, 'tax' => '',
            'items' => [['name' => 'Popz', 'quantity' => 3, 'unit_price' => 10], ['name' => 'Lid', 'quantity' => 1, 'unit_price' => 1.25]],
        ])->assertRedirect();

        $order = Order::sole();
        $this->assertSame(['manual', 'M-0001', '31.25', '33.75'], [$order->source, $order->number, $order->subtotal, $order->total]);
        $this->assertSame(2, $order->items()->count());
        $this->assertSame('customer', $contact->refresh()->status);

        $this->post('/orders', ['contact_id' => $contact->id, 'status' => 'paid', 'items' => []])->assertSessionHasErrors('items');
        $this->post('/orders', ['contact_id' => $contact->id, 'status' => 'paid', 'discount' => 50, 'items' => [['name' => 'Popz', 'quantity' => 1, 'unit_price' => 10]]])
            ->assertSessionHasErrors('discount');
        $this->assertSame(1, Order::count());
    }

    public function test_only_pending_orders_can_be_edited(): void
    {
        $this->actingAs(User::factory()->create());
        $contact = Contact::create(['first_name' => 'Ada', 'status' => 'lead']);
        $this->post('/orders', ['contact_id' => $contact->id, 'status' => 'pending', 'items' => [['name' => 'Popz', 'quantity' => 1, 'unit_price' => 10]]]);
        $order = Order::sole();
        $edit = ['contact_id' => $contact->id, 'status' => 'paid', 'shipping' => 2, 'items' => [['name' => 'Popz', 'quantity' => 4, 'unit_price' => 10]]];

        $this->get("/orders/{$order->id}/edit")->assertOk();
        $this->put("/orders/{$order->id}", $edit)->assertRedirect("/orders/{$order->id}");

        $order->refresh();
        $this->assertSame(['paid', '42.00', 'M-0001', 'manual'], [$order->status, $order->total, $order->number, $order->source]);
        $this->assertSame([4], $order->items()->pluck('quantity')->all());
        $this->assertSame(1, $order->activities()->count());

        // Now paid, so it is locked: the page bounces and a second edit changes nothing.
        $this->get("/orders/{$order->id}/edit")->assertRedirect("/orders/{$order->id}");
        $this->put("/orders/{$order->id}", ['shipping' => 99] + $edit)->assertRedirect("/orders/{$order->id}");
        $this->assertSame('42.00', $order->refresh()->total);
    }

    public function test_an_order_can_be_entered_for_a_brand_new_customer(): void
    {
        $this->actingAs(User::factory()->create());
        $items = [['name' => 'Popz', 'quantity' => 1, 'unit_price' => 10]];

        $this->post('/orders', ['status' => 'pending', 'items' => $items, 'customer' => ['first_name' => 'Bo', 'email' => 'Bo@Example.com', 'company' => 'Fizz Co']])
            ->assertRedirect();

        $contact = Order::sole()->contact;
        $this->assertSame(['Bo', 'bo@example.com', 'customer', 'manual', 'Fizz Co'], [$contact->first_name, $contact->email, $contact->status, $contact->source, $contact->company->name]);

        // The same email again must not create a second contact, and no customer at all is refused.
        $this->post('/orders', ['status' => 'pending', 'items' => $items, 'customer' => ['first_name' => 'Bo', 'email' => 'BO@example.com']])
            ->assertSessionHasErrors('customer.email');
        $this->post('/orders', ['status' => 'pending', 'items' => $items])->assertSessionHasErrors('contact_id');
        $this->post('/orders', ['status' => 'pending', 'items' => $items, 'customer' => ['last_name' => 'Nameless']])
            ->assertSessionHasErrors('customer.first_name');
        $this->assertSame([1, 1], [Order::count(), Contact::count()]);
    }

    public function test_staff_can_change_an_order_status_and_manage_api_keys(): void
    {
        $this->actingAs($user = User::factory()->create());
        $order = Order::create(['external_id' => 'a1', 'currency' => 'USD', 'total' => 10, 'placed_at' => now()]);

        $this->put("/orders/{$order->id}", ['status' => 'fulfilled']);
        $this->assertSame('fulfilled', $order->refresh()->status);

        $this->post('/settings/api-keys', ['name' => 'Website']);
        $token = $user->tokens()->sole();
        $this->assertTrue($token->can('orders:write'));

        $this->delete("/settings/api-keys/{$token->id}");
        $this->assertSame(0, $user->tokens()->count());
    }
}
