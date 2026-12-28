<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// Orders saved while the CRM still defaulted to USD were always AED amounts: fix the label only.
return new class extends Migration
{
    public function up(): void
    {
        DB::table('orders')->where('currency', 'USD')->update(['currency' => 'AED']);
    }

    public function down(): void
    {
        // Not reversible: the original label is not kept.
    }
};
