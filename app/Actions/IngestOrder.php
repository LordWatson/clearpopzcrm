<?php

namespace App\Actions;

use App\Models\Company;
use App\Models\Contact;
use App\Models\Order;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Turns one validated order payload from the website into an Order, its items and its customer.
 * Idempotent on (source, external_id): posting the same order again updates it in place, so the
 * website can safely retry, and can re-post an order when its status changes.
 */
class IngestOrder
{
    public const SOURCE = 'website';

    /** @param  array<string, mixed>  $data  validated by StoreOrderRequest */
    public function __invoke(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            $contact = $this->contact($data['customer']);

            $items = array_map(fn (array $item) => [
                'sku' => $item['sku'] ?? null,
                'name' => $item['name'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'total' => round($item['quantity'] * $item['unit_price'], 2),
            ], $data['items']);

            $key = ['source' => self::SOURCE, 'external_id' => $data['external_id']];
            $isNew = ! Order::where($key)->exists();

            $order = Order::updateOrCreate($key, [
                'contact_id' => $contact->id,
                'subtotal' => $data['subtotal'] ?? array_sum(array_column($items, 'total')),
                'discount' => $data['discount'] ?? 0,
                'tax' => $data['tax'] ?? 0,
                'shipping' => $data['shipping'] ?? 0,
                'total' => $data['total'],
                // Only what the website actually sent: a re-post without a status must not reset it.
                ...Arr::only($data, ['number', 'status', 'billing_address', 'shipping_address', 'customer_note']),
                ...(isset($data['currency']) ? ['currency' => strtoupper($data['currency'])] : []),
                ...(isset($data['placed_at']) ? ['placed_at' => $data['placed_at']] : []),
                ...($isNew ? [
                    'currency' => strtoupper($data['currency'] ?? config('crm.currency')),
                    'placed_at' => $data['placed_at'] ?? now(),
                ] : []),
            ]);

            $order->items()->delete();
            $order->items()->createMany($items);

            if ($order->wasRecentlyCreated) {
                $contact->activities()->create([
                    'type' => 'note',
                    'body' => 'Placed order '.($order->number ?? $order->external_id)." on the website ({$order->currency} {$order->total}).",
                ]);
            }

            Log::info('Order ingested', ['order_id' => $order->id, 'external_id' => $order->external_id, 'created' => $order->wasRecentlyCreated]);

            return $order;
        });
    }

    /** @param  array<string, mixed>  $customer */
    private function contact(array $customer): Contact
    {
        $email = strtolower(trim($customer['email']));

        $contact = Contact::firstOrCreate(['email' => $email], [
            'first_name' => $customer['first_name'] ?? str($email)->before('@')->toString(),
            'last_name' => $customer['last_name'] ?? null,
            'phone' => $customer['phone'] ?? null,
            'source' => self::SOURCE,
            'status' => 'customer',
        ]);

        // A returning contact: someone who orders is a customer; fill blanks, never overwrite.
        $contact->status = 'customer';
        $contact->phone ??= $customer['phone'] ?? null;
        $contact->last_name ??= $customer['last_name'] ?? null;

        if (! $contact->company_id && filled($customer['company'] ?? null)) {
            $contact->company_id = Company::firstOrCreate(['name' => trim($customer['company'])])->id;
        }

        $contact->save();

        return $contact;
    }
}
