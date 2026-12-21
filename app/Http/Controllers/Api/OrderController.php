<?php

namespace App\Http\Controllers\Api;

use App\Actions\IngestOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreOrderRequest;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    /** POST /api/v1/orders — 201 for a new order, 200 when an existing one was updated. */
    public function store(StoreOrderRequest $request, IngestOrder $ingest): JsonResponse
    {
        $order = $ingest($request->validated());

        return response()->json([
            'id' => $order->id,
            'external_id' => $order->external_id,
            'status' => $order->status,
            'contact_id' => $order->contact_id,
            'created' => $order->wasRecentlyCreated,
        ], $order->wasRecentlyCreated ? 201 : 200);
    }
}
