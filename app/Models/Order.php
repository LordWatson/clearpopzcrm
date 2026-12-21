<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Order extends Model
{
    public const STATUSES = ['pending', 'paid', 'fulfilled', 'cancelled', 'refunded'];

    /** Statuses that count as revenue. */
    public const REVENUE_STATUSES = ['paid', 'fulfilled'];

    // Mirrors the column defaults so a freshly created model reads right without a refresh.
    protected $attributes = ['source' => 'website', 'status' => 'pending'];

    protected $fillable = [
        'source', 'external_id', 'number', 'contact_id', 'status', 'currency',
        'subtotal', 'discount', 'tax', 'shipping', 'total',
        'billing_address', 'shipping_address', 'customer_note', 'placed_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'tax' => 'decimal:2',
            'shipping' => 'decimal:2',
            'total' => 'decimal:2',
            'billing_address' => 'array',
            'shipping_address' => 'array',
            'placed_at' => 'datetime',
        ];
    }

    /** Only an order still awaiting payment can have its contents changed. */
    public function isEditable(): bool
    {
        return $this->status === 'pending';
    }

    protected function editable(): Attribute
    {
        return Attribute::get(fn () => $this->isEditable());
    }

    public function scopeRevenue(Builder $query): void
    {
        $query->whereIn('status', self::REVENUE_STATUSES);
    }

    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function activities(): MorphMany
    {
        return $this->morphMany(Activity::class, 'subject')->latest();
    }
}
