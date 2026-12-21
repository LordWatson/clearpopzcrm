import { Head, Link } from '@inertiajs/react';
import {
    CheckSquare,
    Handshake,
    ShoppingBag,
    UsersRound,
    Wallet,
} from 'lucide-react';
import { OrderRows } from '@/components/crm/detail';
import { useMoney } from '@/components/crm/list-controls';
import { TaskRow } from '@/components/crm/task-row';
import { ChapterHero, HeroStat, Page, Panel, Stat } from '@/components/page';
import { Button } from '@/components/ui/button';
import { resolveStatus, toneBgClass } from '@/lib/status';
import type { Activity, Order } from '@/types';

type Stats = {
    revenue_this_month: number;
    orders_this_month: number;
    pending_orders: number;
    new_contacts: number;
    contacts: number;
    pipeline_value: number;
    open_deals: number;
    open_tasks: number;
    overdue_tasks: number;
};

/** A labelled horizontal bar; `share` is 0–1 of the row with the largest value. */
function Bar({
    label,
    value,
    share,
    tone = 'bg-primary',
}: {
    label: string;
    value: string;
    share: number;
    tone?: string;
}) {
    return (
        <li className="grid grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
            <span className="truncate text-muted-foreground">{label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-muted">
                <span
                    className={`block h-full rounded-full ${tone}`}
                    style={{
                        width: `${Math.max(share * 100, share > 0 ? 3 : 0)}%`,
                    }}
                />
            </span>
            <span className="font-medium tabular-nums">{value}</span>
        </li>
    );
}

export default function Dashboard({
    stats,
    revenue,
    pipeline,
    recentOrders,
    tasks,
}: {
    stats: Stats;
    revenue: { month: string; total: number }[];
    pipeline: { stage: string; deals: number; value: number }[];
    recentOrders: Order[];
    tasks: Activity[];
}) {
    const money = useMoney();
    const whole = (amount: number) => money(amount).replace(/\.00$/, '');
    const maxRevenue = Math.max(...revenue.map((row) => row.total), 1);
    const maxPipeline = Math.max(...pipeline.map((row) => row.value), 1);
    const attention = stats.pending_orders + stats.overdue_tasks;

    return (
        <>
            <Head title="Overview" />
            <Page>
                <ChapterHero
                    eyebrow={new Intl.DateTimeFormat(undefined, {
                        month: 'long',
                        year: 'numeric',
                    }).format(new Date())}
                    title={
                        <>
                            Today at a <em>glance</em>.
                        </>
                    }
                    description="Orders coming in from the website, the deals in play, and what needs following up."
                    actions={
                        <>
                            <Button variant="spark" size="lg" asChild>
                                <Link href="/orders">View orders</Link>
                            </Button>
                            <Button variant="on-ink" size="lg" asChild>
                                <Link href="/deals">Open pipeline</Link>
                            </Button>
                        </>
                    }
                    aside={
                        <HeroStat
                            eyebrow="Needs attention"
                            value={String(attention).padStart(2, '0')}
                            caption={`${stats.pending_orders} pending orders · ${stats.overdue_tasks} overdue tasks`}
                            href="/tasks"
                        />
                    }
                />

                <div className="grid animate-rise grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <Stat
                        tone="ink"
                        label="Revenue this month"
                        icon={Wallet}
                        value={whole(stats.revenue_this_month)}
                        hint={`${stats.orders_this_month} order${stats.orders_this_month === 1 ? '' : 's'} placed`}
                    />
                    <Stat
                        label="Open pipeline"
                        icon={Handshake}
                        value={whole(stats.pipeline_value)}
                        hint={`${stats.open_deals} open deal${stats.open_deals === 1 ? '' : 's'}`}
                    />
                    <Stat
                        label="Contacts"
                        icon={UsersRound}
                        value={stats.contacts}
                        hint={`${stats.new_contacts} new this month`}
                    />
                    <Stat
                        label="Open tasks"
                        icon={CheckSquare}
                        value={stats.open_tasks}
                        hint={
                            stats.overdue_tasks > 0
                                ? `${stats.overdue_tasks} past due`
                                : 'Nothing late. Lovely.'
                        }
                    />
                </div>

                <div className="grid animate-rise items-start gap-6 lg:grid-cols-2">
                    <Panel title="Revenue" eyebrow="Last six months">
                        <ul className="grid gap-3">
                            {revenue.map((row) => (
                                <Bar
                                    key={row.month}
                                    label={row.month}
                                    value={whole(row.total)}
                                    share={row.total / maxRevenue}
                                />
                            ))}
                        </ul>
                    </Panel>
                    <Panel title="Pipeline by stage" eyebrow="Open deals">
                        <ul className="grid gap-3">
                            {pipeline.map((row) => {
                                const status = resolveStatus('deal', row.stage);

                                return (
                                    <Bar
                                        key={row.stage}
                                        label={`${status.label} (${row.deals})`}
                                        value={whole(row.value)}
                                        share={row.value / maxPipeline}
                                        tone={toneBgClass[status.tone]}
                                    />
                                );
                            })}
                        </ul>
                    </Panel>
                    <Panel
                        title="Latest orders"
                        icon={ShoppingBag}
                        actions={
                            <Button variant="link" size="sm" asChild>
                                <Link href="/orders">All orders</Link>
                            </Button>
                        }
                    >
                        <OrderRows orders={recentOrders} />
                    </Panel>
                    <Panel
                        title="Up next"
                        icon={CheckSquare}
                        actions={
                            <Button variant="link" size="sm" asChild>
                                <Link href="/tasks">All tasks</Link>
                            </Button>
                        }
                    >
                        {tasks.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No open tasks.
                            </p>
                        ) : (
                            <ul>
                                {tasks.map((task) => (
                                    <TaskRow key={task.id} task={task} />
                                ))}
                            </ul>
                        )}
                    </Panel>
                </div>
            </Page>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Overview', href: '/dashboard' }],
};
