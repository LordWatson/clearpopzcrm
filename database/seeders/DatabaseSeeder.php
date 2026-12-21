<?php

namespace Database\Seeders;

use App\Actions\IngestOrder;
use App\Models\Activity;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Local demo data only — never run this against production. The demo login is
 * test@example.com with the UserFactory's default password.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create(['name' => 'Test User', 'email' => 'test@example.com']);

        $acme = Company::create(['name' => 'Acme Ltd', 'website' => 'https://acme.example', 'email' => 'hello@acme.example']);
        $globex = Company::create(['name' => 'Globex', 'website' => 'https://globex.example']);

        $lead = Contact::create(['first_name' => 'Sam', 'last_name' => 'Rivera', 'email' => 'sam@globex.example', 'company_id' => $globex->id, 'job_title' => 'Buyer', 'status' => 'lead']);
        Contact::create(['first_name' => 'Priya', 'last_name' => 'Shah', 'email' => 'priya@example.com', 'status' => 'lead']);

        Deal::create(['title' => 'Globex wholesale account', 'contact_id' => $lead->id, 'company_id' => $globex->id, 'owner_id' => $user->id, 'stage' => 'proposal', 'value' => 4800, 'expected_close_date' => now()->addWeeks(3)]);
        Deal::create(['title' => 'Acme office subscription', 'company_id' => $acme->id, 'owner_id' => $user->id, 'stage' => 'qualified', 'value' => 1200]);
        Deal::create(['title' => 'Trade show bundle', 'owner_id' => $user->id, 'stage' => 'won', 'value' => 950]);

        // Orders go through the same code path the website's API calls use.
        $ingest = app(IngestOrder::class);
        $products = [['POP-01', 'Popz Classic', 12.50], ['POP-02', 'Popz Sour Mix', 14.00], ['POP-10', 'Variety Box', 39.00]];
        $customers = [
            ['email' => 'jane@acme.example', 'first_name' => 'Jane', 'last_name' => 'Doe', 'company' => 'Acme Ltd'],
            ['email' => 'omar@example.com', 'first_name' => 'Omar', 'last_name' => 'Haddad'],
            ['email' => 'lucy@example.com', 'first_name' => 'Lucy', 'last_name' => 'Chen', 'phone' => '+1 555 0142'],
        ];

        foreach (range(1, 14) as $i) {
            [$sku, $name, $price] = $products[$i % 3];
            $quantity = 1 + $i % 4;

            $ingest([
                'external_id' => (string) (1000 + $i),
                'number' => '#'.(1000 + $i),
                'status' => ['paid', 'fulfilled', 'fulfilled', 'pending', 'paid', 'refunded'][$i % 6],
                'placed_at' => now()->subDays($i * 11),
                'customer' => $customers[$i % 3],
                'items' => [['sku' => $sku, 'name' => $name, 'quantity' => $quantity, 'unit_price' => $price]],
                'shipping' => 4.99,
                'total' => $quantity * $price + 4.99,
                'shipping_address' => ['line1' => $i.' High Street', 'city' => 'Springfield', 'postal_code' => '12345', 'country' => 'US'],
            ]);
        }

        Activity::create(['type' => 'task', 'body' => 'Send Globex the wholesale price list', 'due_at' => now()->addDays(2)->endOfDay(), 'user_id' => $user->id, 'subject_type' => 'contact', 'subject_id' => $lead->id]);
        Activity::create(['type' => 'task', 'body' => 'Chase Acme for a decision', 'due_at' => now()->subDay()->endOfDay(), 'user_id' => $user->id, 'subject_type' => 'company', 'subject_id' => $acme->id]);
        Activity::create(['type' => 'call', 'body' => 'Intro call — interested in a monthly standing order.', 'user_id' => $user->id, 'subject_type' => 'contact', 'subject_id' => $lead->id]);
    }
}
