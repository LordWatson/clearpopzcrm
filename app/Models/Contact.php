<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Contact extends Model
{
    public const STATUSES = ['lead', 'customer', 'inactive'];

    protected $fillable = [
        'company_id', 'first_name', 'last_name', 'email', 'phone',
        'job_title', 'status', 'source', 'notes',
    ];

    protected $appends = ['name'];

    protected function name(): Attribute
    {
        return Attribute::get(fn () => trim($this->first_name.' '.$this->last_name));
    }

    // Stored lower-case so the unique index matches the order API's lookup.
    protected function email(): Attribute
    {
        return Attribute::set(fn (?string $value) => $value ? strtolower(trim($value)) : null);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class);
    }

    public function activities(): MorphMany
    {
        return $this->morphMany(Activity::class, 'subject')->latest();
    }
}
