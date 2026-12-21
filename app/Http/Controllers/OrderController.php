<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Contact;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(Order::STATUSES)],
            'sort' => ['nullable', Rule::in(['placed_at', 'total', 'status'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);

        return Inertia::render('orders/index', [
            'orders' => Order::query()
                ->with('contact:id,first_name,last_name,email')
                ->withCount('items')
                ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
                ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(fn ($q) => $q
                    ->whereAny(['number', 'external_id'], 'like', "%{$search}%")
                    ->orWhereHas('contact', fn ($q) => $q
                        ->whereAny(['first_name', 'last_name', 'email'], 'like', "%{$search}%"))))
                ->orderBy($filters['sort'] ?? 'placed_at', $filters['direction'] ?? 'desc')
                ->paginate(25)
                ->withQueryString(),
            'filters' => $filters + ['search' => null, 'status' => null, 'sort' => null, 'direction' => null],
            'summary' => [
                'revenue_this_month' => (float) Order::revenue()->where('placed_at', '>=', now()->startOfMonth())->sum('total'),
                'orders_this_month' => Order::where('placed_at', '>=', now()->startOfMonth())->count(),
                'pending' => Order::where('status', 'pending')->count(),
                'total' => Order::count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('orders/create', [
            'statuses' => Order::STATUSES,
            'contacts' => Contact::orderBy('first_name')->get(['id', 'first_name', 'last_name']),
        ]);
    }

    /** An order a member of staff keys in by hand (phone, email, in person) rather than the website. */
    public function store(Request $request): RedirectResponse
    {
        $order = $this->save($request);
        $this->toast("Order {$order->number} created.");

        return to_route('orders.show', $order);
    }

    public function edit(Order $order): Response|RedirectResponse
    {
        if (! $order->isEditable()) {
            return $this->locked($order);
        }

        return Inertia::render('orders/create', [
            'order' => $order->load('items'),
            'statuses' => Order::STATUSES,
            'contacts' => Contact::orderBy('first_name')->get(['id', 'first_name', 'last_name']),
        ]);
    }

    /** A PUT with only `status` is the quick status change; with `items` it is a full edit of a pending order. */
    public function update(Request $request, Order $order): RedirectResponse
    {
        if (! $request->has('items')) {
            $order->update($request->validate(['status' => ['required', Rule::in(Order::STATUSES)]]));
            $this->toast('Order marked '.$order->status.'.');

            return back();
        }

        if (! $order->isEditable()) {
            return $this->locked($order);
        }

        $this->save($request, $order);
        $this->toast('Order '.($order->number ?? $order->external_id).' updated.');

        return to_route('orders.show', $order);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('orders/show', [
            'order' => $order->load(['items', 'contact.company:id,name'])->append('editable'),
            'activities' => $order->activities()->with('user:id,name')->limit(100)->get(),
            'statuses' => Order::STATUSES,
        ]);
    }

    private function locked(Order $order): RedirectResponse
    {
        $this->toast('Only pending orders can be edited.', 'error');

        return to_route('orders.show', $order);
    }

    /** Validates the order form and creates the order, or rewrites `$order` when one is given. */
    private function save(Request $request, ?Order $order = null): Order
    {
        // Contact emails are stored lower-cased, so compare like with like for the unique check.
        if (is_string($request->input('customer.email'))) {
            $request->merge(['customer' => ['email' => strtolower(trim($request->input('customer.email')))] + $request->input('customer')]);
        }

        $data = $request->validate([
            // Either an existing contact, or the details of a new customer to create with the order.
            'contact_id' => ['nullable', 'required_without:customer', 'exists:contacts,id'],
            'customer' => ['nullable', 'array'],
            'customer.first_name' => ['required_with:customer', 'string', 'max:255'],
            'customer.last_name' => ['nullable', 'string', 'max:255'],
            'customer.email' => ['nullable', 'email', 'max:255', 'unique:contacts,email'],
            'customer.phone' => ['nullable', 'string', 'max:50'],
            'customer.company' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(Order::STATUSES)],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.sku' => ['nullable', 'string', 'max:100'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'discount' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'tax' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'shipping' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'customer_note' => ['nullable', 'string', 'max:5000'],
        ], [
            'contact_id.required_without' => 'Choose a customer.',
            'customer.first_name.required_with' => 'Enter the customer\'s first name.',
            'customer.email.unique' => 'A contact with this email already exists. Choose them under Existing customer.',
        ]);

        $items = array_map(fn (array $item) => [
            'sku' => $item['sku'] ?? null,
            'name' => $item['name'],
            'quantity' => $item['quantity'],
            'unit_price' => $item['unit_price'],
            'total' => round($item['quantity'] * $item['unit_price'], 2),
        ], $data['items']);

        $subtotal = array_sum(array_column($items, 'total'));
        $discount = (float) ($data['discount'] ?? 0);

        if ($discount > $subtotal) {
            throw ValidationException::withMessages(['discount' => 'The discount cannot be more than the items total.']);
        }

        return DB::transaction(function () use ($data, $items, $subtotal, $discount, $request, $order) {
            $contact = isset($data['customer'])
                ? Contact::create([
                    ...Arr::only($data['customer'], ['first_name', 'last_name', 'email', 'phone']),
                    'company_id' => filled($data['customer']['company'] ?? null)
                        ? Company::firstOrCreate(['name' => trim($data['customer']['company'])])->id
                        : null,
                    'source' => 'manual',
                    'status' => 'customer',
                ])
                : Contact::findOrFail($data['contact_id']);

            $attributes = [
                'contact_id' => $contact->id,
                'status' => $data['status'],
                'subtotal' => $subtotal,
                'discount' => $discount,
                'tax' => $data['tax'] ?? 0,
                'shipping' => $data['shipping'] ?? 0,
                'total' => $subtotal - $discount + ($data['tax'] ?? 0) + ($data['shipping'] ?? 0),
                'customer_note' => $data['customer_note'] ?? null,
            ];

            if ($order) {
                $before = $order->total;
                $order->update($attributes);
                $order->items()->delete();
                $order->items()->createMany($items);
                // The order's own timeline keeps a record of who changed it.
                $order->activities()->create([
                    'type' => 'note',
                    'user_id' => $request->user()->id,
                    'body' => "Order edited. Total was {$order->currency} {$before}, now {$order->currency} {$order->total}.",
                ]);

                return $order;
            }

            $order = Order::create($attributes + [
                'source' => 'manual',
                // The API's idempotency key must be unique per source; manual orders have no outside id.
                'external_id' => (string) Str::uuid(),
                'currency' => config('crm.currency'),
                'placed_at' => now(),
            ]);
            $order->update(['number' => 'M-'.str_pad((string) $order->id, 4, '0', STR_PAD_LEFT)]);
            $order->items()->createMany($items);

            $contact->update(['status' => 'customer']);
            $contact->activities()->create([
                'type' => 'note',
                'user_id' => $request->user()->id,
                'body' => "Order {$order->number} entered by hand ({$order->currency} {$order->total}).",
            ]);

            return $order;
        });
    }
}
