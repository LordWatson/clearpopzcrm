<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\Order;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $monthStart = now()->startOfMonth();
        $openTasks = Activity::where('type', 'task')->whereNull('completed_at');

        // shortcut: revenue is grouped by month in PHP to stay portable across SQLite/MySQL; move to SQL once there are tens of thousands of orders in six months.
        $byMonth = Order::revenue()
            ->where('placed_at', '>=', now()->subMonths(5)->startOfMonth())
            ->get(['placed_at', 'total'])
            ->groupBy(fn (Order $order) => $order->placed_at->format('Y-m'))
            ->map(fn ($orders) => (float) $orders->sum('total'));

        $pipeline = Deal::open()->selectRaw('stage, count(*) as deals, sum(value) as value')->groupBy('stage')->get()->keyBy('stage');

        return Inertia::render('dashboard', [
            'stats' => [
                'revenue_this_month' => (float) Order::revenue()->where('placed_at', '>=', $monthStart)->sum('total'),
                'orders_this_month' => Order::where('placed_at', '>=', $monthStart)->count(),
                'pending_orders' => Order::where('status', 'pending')->count(),
                'new_contacts' => Contact::where('created_at', '>=', $monthStart)->count(),
                'contacts' => Contact::count(),
                'pipeline_value' => (float) Deal::open()->sum('value'),
                'open_deals' => Deal::open()->count(),
                'open_tasks' => (clone $openTasks)->count(),
                'overdue_tasks' => (clone $openTasks)->where('due_at', '<', now())->count(),
            ],
            'revenue' => collect(range(5, 0))->map(fn (int $ago) => [
                'month' => Carbon::now()->subMonths($ago)->format('M'),
                'total' => $byMonth[Carbon::now()->subMonths($ago)->format('Y-m')] ?? 0,
            ])->values(),
            'pipeline' => collect(Deal::STAGES)->diff(Deal::CLOSED_STAGES)->map(fn (string $stage) => [
                'stage' => $stage,
                'deals' => (int) ($pipeline[$stage]->deals ?? 0),
                'value' => (float) ($pipeline[$stage]->value ?? 0),
            ])->values(),
            'recentOrders' => Order::with('contact:id,first_name,last_name')->latest('placed_at')->limit(6)->get(),
            'tasks' => $openTasks->with('subject')->orderByRaw('due_at is null')->orderBy('due_at')->limit(6)->get(),
        ]);
    }
}
