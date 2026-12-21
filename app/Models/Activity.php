<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Activity extends Model
{
    public const TYPES = ['note', 'call', 'email', 'meeting', 'task'];

    /** Morph aliases a timeline entry may hang off (registered in AppServiceProvider). */
    public const SUBJECTS = [
        'contact' => Contact::class,
        'company' => Company::class,
        'order' => Order::class,
    ];

    protected $fillable = ['subject_type', 'subject_id', 'user_id', 'type', 'body', 'due_at', 'completed_at'];

    protected function casts(): array
    {
        return ['due_at' => 'datetime', 'completed_at' => 'datetime'];
    }

    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
