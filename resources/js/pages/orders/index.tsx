import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Clock, Plus, Receipt, ShoppingBag, Wallet } from 'lucide-react';
import {
    FilterTabs,
    SearchBox,
    useListFilters,
    useMoney,
} from '@/components/crm/list-controls';
import { DataTable } from '@/components/data-table';
import {
    ChapterHero,
    EmptyState,
    HeroStat,
    Page,
    Stat,
} from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/dates';
import { statusMap } from '@/lib/status';
import type { Order, Paginated } from '@/types';

type Filters = {
    search: string | null;
    status: string | null;
    sort: string | null;
    direction: 'asc' | 'desc' | null;
};

type Summary = {
    revenue_this_month: number;
    orders_this_month: number;
    pending: number;
    total: number;
};

export default function OrdersIndex({
    orders,
    filters,
    summary,
}: {
    orders: Paginated<Order>;
    filters: Filters;
    summary: Summary;
}) {
    const apply = useListFilters('/orders', filters);
    const money = useMoney();
    const filtered = Boolean(filters.search || filters.status);

    const columns: ColumnDef<Order, unknown>[] = [
        {
            id: 'number',
            header: 'Order',
            enableHiding: false,
            cell: ({ row }) => (
                <Link
                    href={`/orders/${row.original.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                >
                    {row.original.number ?? row.original.external_id}
                </Link>
            ),
        },
        {
            id: 'customer',
            header: 'Customer',
            cell: ({ row }) => row.original.contact?.name ?? '—',
        },
        {
            id: 'status',
            header: 'Status',
            enableSorting: true,
            cell: ({ row }) => (
                <StatusPill kind="order" value={row.original.status} />
            ),
        },
        {
            id: 'items_count',
            header: 'Items',
            meta: { align: 'right', hideBelow: 'md' },
            cell: ({ row }) => row.original.items_count ?? 0,
        },
        {
            id: 'total',
            header: 'Total',
            enableSorting: true,
            meta: { align: 'right' },
            cell: ({ row }) => money(row.original.total, row.original.currency),
        },
        {
            id: 'placed_at',
            header: 'Placed',
            enableSorting: true,
            meta: { hideBelow: 'sm' },
            cell: ({ row }) => formatDateTime(row.original.placed_at),
        },
    ];

    return (
        <>
            <Head title="Orders" />
            <Page>
                <ChapterHero
                    eyebrow={`Website — ${summary.pending} pending`}
                    title={
                        <>
                            The <em>orders</em>.
                        </>
                    }
                    description="Every order the website sends over, plus the ones you enter by hand, matched to the customer who placed it."
                    actions={
                        <Button variant="spark" size="lg" asChild>
                            <Link href="/orders/create">
                                <Plus />
                                New order
                            </Link>
                        </Button>
                    }
                    aside={
                        <HeroStat
                            icon={ShoppingBag}
                            eyebrow="Orders this month"
                            value={String(summary.orders_this_month).padStart(
                                2,
                                '0',
                            )}
                            caption={`${summary.total} all time`}
                        />
                    }
                />

                <div className="grid animate-rise grid-cols-1 gap-3 sm:grid-cols-3">
                    <Stat
                        tone="ink"
                        label="Revenue this month"
                        icon={Wallet}
                        value={money(summary.revenue_this_month)}
                        hint="Paid and fulfilled orders"
                    />
                    <Stat
                        label="Pending"
                        icon={Clock}
                        value={summary.pending}
                        hint={
                            summary.pending > 0
                                ? 'Awaiting payment'
                                : 'Nothing waiting.'
                        }
                    />
                    <Stat
                        label="All orders"
                        icon={Receipt}
                        value={summary.total}
                        hint="Since day one"
                    />
                </div>

                <section className="flex animate-rise flex-col gap-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <FilterTabs
                            label="Filter by status"
                            value={filters.status}
                            onChange={(status) => apply({ status })}
                            tabs={[
                                { value: null, label: 'All' },
                                ...Object.entries(statusMap.order).map(
                                    ([value, def]) => ({
                                        value,
                                        label: def.label,
                                    }),
                                ),
                            ]}
                        />
                        <SearchBox
                            key={filters.search}
                            initial={filters.search}
                            onSearch={(search) => apply({ search })}
                            label="Search orders"
                            placeholder="Order number or customer…"
                        />
                    </div>

                    <DataTable
                        caption="Orders"
                        columns={columns}
                        data={orders.data}
                        getRowId={(row) => String(row.id)}
                        rowHref={(row) => `/orders/${row.id}`}
                        storageKey="orders"
                        pagination={orders}
                        paginationLabel="orders"
                        onPageChange={(page) => apply({ page })}
                        sort={{
                            sort: filters.sort,
                            direction: filters.direction ?? 'desc',
                        }}
                        onSortChange={({ sort, direction }) =>
                            apply({ sort, direction: sort ? direction : null })
                        }
                        empty={
                            <EmptyState
                                compact={filtered}
                                icon={ShoppingBag}
                                title={
                                    filtered
                                        ? 'Nothing matches.'
                                        : 'No orders yet.'
                                }
                                description={
                                    filtered ? (
                                        'Try a different status or search.'
                                    ) : (
                                        <>
                                            Add one with New order, or have
                                            the website post them: create an
                                            API key under{' '}
                                            <Link
                                                href="/settings/api-keys"
                                                className="text-primary underline underline-offset-4"
                                            >
                                                Settings → API keys
                                            </Link>
                                            .
                                        </>
                                    )
                                }
                            />
                        }
                    />
                </section>
            </Page>
        </>
    );
}

OrdersIndex.layout = {
    breadcrumbs: [{ title: 'Orders', href: '/orders' }],
};
