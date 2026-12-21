import { Head, Link, router } from '@inertiajs/react';
import { History, Package, Pencil } from 'lucide-react';
import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { DetailList } from '@/components/crm/detail';
import { OptionSelect } from '@/components/crm/form';
import { useMoney } from '@/components/crm/list-controls';
import { Page, PageHeader, Panel } from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/dates';
import { resolveStatus } from '@/lib/status';
import type { Activity, Address, Order } from '@/types';

const addressOrder = [
    'name',
    'line1',
    'line2',
    'city',
    'state',
    'postal_code',
    'country',
];

const formatAddress = (address: Address | null) =>
    address
        ? [
              // Postal order first, whatever order the website sent the keys in; extras follow.
              ...new Set([...addressOrder, ...Object.keys(address)]),
          ]
              .map((key) => address[key])
              .filter(Boolean)
              .join('\n')
        : null;

export default function OrderShow({
    order,
    activities,
    statuses,
}: {
    order: Order;
    activities: Activity[];
    statuses: string[];
}) {
    const money = useMoney();
    const price = (amount: string) => money(amount, order.currency);
    const label = order.number ?? order.external_id;

    const totals = [
        { label: 'Subtotal', value: order.subtotal, show: true },
        {
            label: 'Discount',
            value: order.discount,
            show: Number(order.discount) > 0,
            negative: true,
        },
        {
            label: 'Shipping',
            value: order.shipping,
            show: Number(order.shipping) > 0,
        },
        { label: 'Tax', value: order.tax, show: Number(order.tax) > 0 },
    ].filter((row) => row.show);

    return (
        <>
            <Head title={`Order ${label}`} />
            <Page>
                <PageHeader
                    eyebrow={`Placed ${formatDateTime(order.placed_at)}`}
                    title={`Order ${label}`}
                    meta={<StatusPill kind="order" value={order.status} />}
                    actions={
                        <>
                            {order.editable && (
                                <Button variant="outline" asChild>
                                    <Link href={`/orders/${order.id}/edit`}>
                                        <Pencil />
                                        Edit order
                                    </Link>
                                </Button>
                            )}
                            <OptionSelect
                                aria-label="Order status"
                                className="w-40"
                                value={order.status}
                                onChange={(status) =>
                                    status &&
                                    router.put(
                                        `/orders/${order.id}`,
                                        { status },
                                        { preserveScroll: true },
                                    )
                                }
                                options={statuses.map((status) => ({
                                    value: status,
                                    label: resolveStatus('order', status).label,
                                }))}
                            />
                        </>
                    }
                />

                <div className="grid animate-rise items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <div className="grid gap-6">
                        <Panel
                            title="Items"
                            icon={Package}
                            bodyClassName="p-0 sm:p-0"
                        >
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Item
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Qty
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Price
                                        </TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Total
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {order.items?.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="pl-6">
                                                <span className="font-medium">
                                                    {item.name}
                                                </span>
                                                {item.sku && (
                                                    <span className="block font-mono text-xs text-muted-foreground">
                                                        {item.sku}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {item.quantity}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {price(item.unit_price)}
                                            </TableCell>
                                            <TableCell className="pr-6 text-right tabular-nums">
                                                {price(item.total)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <dl className="ml-auto grid max-w-xs gap-2 border-t border-border p-6 text-sm">
                                {totals.map((row) => (
                                    <div
                                        key={row.label}
                                        className="flex justify-between gap-6"
                                    >
                                        <dt className="text-muted-foreground">
                                            {row.label}
                                        </dt>
                                        <dd className="tabular-nums">
                                            {row.negative && '−'}
                                            {price(row.value)}
                                        </dd>
                                    </div>
                                ))}
                                <div className="flex justify-between gap-6 text-base font-semibold">
                                    <dt>Total</dt>
                                    <dd className="tabular-nums">
                                        {price(order.total)}
                                    </dd>
                                </div>
                            </dl>
                        </Panel>
                        <Panel title="Activity" icon={History}>
                            <ActivityTimeline
                                activities={activities}
                                subjectType="order"
                                subjectId={order.id}
                            />
                        </Panel>
                    </div>

                    <div className="grid gap-6">
                        <Panel title="Customer">
                            {order.contact ? (
                                <DetailList
                                    items={[
                                        {
                                            label: 'Name',
                                            value: (
                                                <Link
                                                    href={`/contacts/${order.contact.id}`}
                                                    className="text-primary underline underline-offset-4"
                                                >
                                                    {order.contact.name}
                                                </Link>
                                            ),
                                        },
                                        {
                                            label: 'Email',
                                            value: order.contact.email,
                                        },
                                        {
                                            label: 'Phone',
                                            value: order.contact.phone,
                                        },
                                        {
                                            label: 'Company',
                                            value: order.contact.company?.name,
                                        },
                                    ]}
                                />
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    The customer record was deleted.
                                </p>
                            )}
                        </Panel>
                        <Panel title="Delivery">
                            <DetailList
                                items={[
                                    {
                                        label: 'Ship to',
                                        value: formatAddress(
                                            order.shipping_address,
                                        ),
                                    },
                                    {
                                        label: 'Bill to',
                                        value: formatAddress(
                                            order.billing_address,
                                        ),
                                    },
                                    {
                                        label: 'Customer note',
                                        value: order.customer_note,
                                    },
                                    order.source === 'manual'
                                        ? {
                                              label: 'Source',
                                              value: 'Entered by hand',
                                          }
                                        : {
                                              label: 'Website reference',
                                              value: order.external_id,
                                          },
                                ]}
                            />
                        </Panel>
                    </div>
                </div>
            </Page>
        </>
    );
}

OrderShow.layout = {
    breadcrumbs: [{ title: 'Orders', href: '/orders' }],
};
