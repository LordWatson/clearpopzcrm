<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Deal extends Model
{
    public const STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

    public const CLOSED_STAGES = ['won', 'lost'];

    protected $fillable = [
        'title', 'contact_id', 'company_id', 'owner_id', 'stage',
        'value', 'expected_close_date', 'notes',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'decimal:2',
            'expected_close_date' => 'date:Y-m-d',
            'closed_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        // closed_at follows the stage, wherever the stage is changed from.
        static::saving(function (Deal $deal) {
            if ($deal->isDirty('stage')) {
                $deal->closed_at = in_array($deal->stage, self::CLOSED_STAGES, true) ? now() : null;
            }
        });
    }

    public function scopeOpen(Builder $query): void
    {
        $query->whereNotIn('stage', self::CLOSED_STAGES);
    }

    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }
}
