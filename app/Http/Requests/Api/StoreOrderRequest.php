<?php

namespace App\Http\Requests\Api;

use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->tokenCan('orders:write');
    }

    public function rules(): array
    {
        $money = ['nullable', 'numeric', 'min:0', 'max:9999999999.99'];
        $address = ['nullable', 'array', 'max:12'];

        return [
            'external_id' => ['required', 'string', 'max:191'],
            'number' => ['nullable', 'string', 'max:191'],
            'status' => ['sometimes', Rule::in(Order::STATUSES)],
            'currency' => ['sometimes', 'string', 'size:3', 'alpha'],
            'placed_at' => ['sometimes', 'date'],

            'customer' => ['required', 'array'],
            'customer.email' => ['required', 'email', 'max:255'],
            'customer.first_name' => ['nullable', 'string', 'max:255'],
            'customer.last_name' => ['nullable', 'string', 'max:255'],
            'customer.phone' => ['nullable', 'string', 'max:50'],
            'customer.company' => ['nullable', 'string', 'max:255'],

            'items' => ['required', 'array', 'min:1', 'max:500'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.sku' => ['nullable', 'string', 'max:191'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],

            'subtotal' => $money,
            'discount' => $money,
            'tax' => $money,
            'shipping' => $money,
            'total' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],

            'billing_address' => $address,
            'billing_address.*' => ['nullable', 'string', 'max:255'],
            'shipping_address' => $address,
            'shipping_address.*' => ['nullable', 'string', 'max:255'],
            'customer_note' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
