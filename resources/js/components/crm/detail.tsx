import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { confirmDialog } from '@/components/confirm-dialog';
import { useMoney } from '@/components/crm/list-controls';
import { StatusPill } from '@/components/status-pill';
import { formatDate } from '@/lib/dates';
import type { Deal, Order } from '@/types';

/** A label/value list for record details; rows with no value are left out. */
export function DetailList({
    items,
}: {
    items: { label: string; value: ReactNode }[];
}) {
    const shown = items.filter(
        (item) =>
            item.value !== null &&
            item.value !== undefined &&
            item.value !== '',
    );

    if (shown.length === 0) {
        return <p className="text-sm text-muted-foreground">No details yet.</p>;
    }

    return (
        <dl className="grid gap-4">
            {shown.map((item) => (
                <div key={item.label} className="flex flex-col gap-1">
                    <dt className="eyebrow text-muted-foreground">
                        {item.label}
                    </dt>
                    <dd className="text-sm break-words whitespace-pre-wrap">
                        {item.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/** Asks first, then deletes the record and lets the server redirect. */
export async function confirmDelete(url: string, what: string) {
    const ok = await confirmDialog({
        title: `Delete this ${what}?`,
        description: 'This cannot be undone.',
        confirmLabel: 'Delete',
        tone: 'destructive',
    });

    if (ok) {
        router.delete(url);
    }
}

const rowClass =
    'border-border flex items-center justify-between gap-3 border-b py-3 text-sm last:border-b-0';

export function OrderRows({ orders }: { orders: Order[] }) {
    const money = useMoney();

    if (orders.length === 0) {
        return <p className="text-sm text-muted-foreground">No orders yet.</p>;
    }

    return (
        <ul>
            {orders.map((order) => (
                <li key={order.id} className={rowClass}>
                    <div className="flex min-w-0 flex-col">
                        <Link
                            href={`/orders/${order.id}`}
                            className="font-medium underline-offset-4 hover:underline"
                        >
                            {order.number ?? order.external_id}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                            {formatDate(order.placed_at)}
                        </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                        <StatusPill kind="order" value={order.status} />
                        <span className="tabular-nums">
                            {money(order.total, order.currency)}
                        </span>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function DealRows({ deals }: { deals: Deal[] }) {
    const money = useMoney();

    if (deals.length === 0) {
        return <p className="text-sm text-muted-foreground">No deals yet.</p>;
    }

    return (
        <ul>
            {deals.map((deal) => (
                <li key={deal.id} className={rowClass}>
                    <span className="min-w-0 truncate font-medium">
                        {deal.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-3">
                        <StatusPill kind="deal" value={deal.stage} />
                        <span className="tabular-nums">
                            {money(deal.value)}
                        </span>
                    </div>
                </li>
            ))}
        </ul>
    );
}
