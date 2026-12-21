import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Handshake, Pencil, Plus, Trash2, Trophy, Wallet } from 'lucide-react';
import { confirmDelete } from '@/components/crm/detail';
import { DealDialog } from '@/components/crm/entity-dialogs';
import { OptionSelect } from '@/components/crm/form';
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
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/dates';
import { resolveStatus } from '@/lib/status';
import type { Deal, Option, Paginated } from '@/types';

type Filters = {
    search: string | null;
    stage: string | null;
    owner: number | null;
    sort: string | null;
    direction: 'asc' | 'desc' | null;
};

type Summary = {
    open_count: number;
    open_value: number;
    won_value: number;
    won_this_month: number;
};

export default function DealsIndex({
    deals,
    filters,
    counts,
    summary,
    stages,
    contacts,
    companies,
    users,
}: {
    deals: Paginated<Deal>;
    filters: Filters;
    counts: Record<string, number>;
    summary: Summary;
    stages: string[];
    contacts: Option[];
    companies: Option[];
    users: Option[];
}) {
    const apply = useListFilters('/deals', filters);
    const money = useMoney();
    const dialogProps = { stages, contacts, companies, users };
    const filtered = Boolean(filters.search || filters.stage || filters.owner);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    const stageOptions = stages.map((stage) => ({
        value: stage,
        label: resolveStatus('deal', stage).label,
    }));

    const columns: ColumnDef<Deal, unknown>[] = [
        {
            id: 'title',
            header: 'Deal',
            enableSorting: true,
            enableHiding: false,
            cell: ({ row }) => (
                <span className="font-medium">{row.original.title}</span>
            ),
        },
        {
            id: 'contact',
            header: 'Contact',
            meta: { hideBelow: 'md' },
            cell: ({ row }) =>
                [row.original.contact?.name, row.original.company?.name]
                    .filter(Boolean)
                    .join(' · ') || '—',
        },
        {
            id: 'stage',
            header: 'Stage',
            enableSorting: true,
            cell: ({ row }) => (
                <OptionSelect
                    aria-label={`Stage of ${row.original.title}`}
                    className="h-8 w-36 text-xs"
                    value={row.original.stage}
                    onChange={(stage) =>
                        stage &&
                        router.patch(
                            `/deals/${row.original.id}`,
                            { stage },
                            { preserveScroll: true },
                        )
                    }
                    options={stageOptions}
                />
            ),
        },
        {
            id: 'value',
            header: 'Value',
            enableSorting: true,
            meta: { align: 'right' },
            cell: ({ row }) => money(row.original.value),
        },
        {
            id: 'expected_close_date',
            header: 'Expected close',
            enableSorting: true,
            meta: { hideBelow: 'sm' },
            cell: ({ row }) =>
                row.original.expected_close_date
                    ? formatDate(row.original.expected_close_date)
                    : '—',
        },
        {
            id: 'owner',
            header: 'Owner',
            meta: { hideBelow: 'lg' },
            cell: ({ row }) => row.original.owner?.name ?? '—',
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">Actions</span>,
            enableHiding: false,
            meta: { align: 'right' },
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    <DealDialog
                        // Re-mount after a save so the form starts from the saved values.
                        key={JSON.stringify(row.original)}
                        {...dialogProps}
                        deal={row.original}
                        trigger={
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label={`Edit ${row.original.title}`}
                            >
                                <Pencil />
                            </Button>
                        }
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Delete ${row.original.title}`}
                        onClick={() =>
                            confirmDelete(`/deals/${row.original.id}`, 'deal')
                        }
                    >
                        <Trash2 />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Deals" />
            <Page>
                <ChapterHero
                    eyebrow={`Pipeline — ${summary.open_count} open`}
                    title={
                        <>
                            The <em>pipeline</em>.
                        </>
                    }
                    description="Every deal in one list. Filter by stage or owner, and change a deal's stage right from its row."
                    actions={
                        <DealDialog
                            {...dialogProps}
                            trigger={
                                <Button variant="spark" size="lg">
                                    <Plus />
                                    New deal
                                </Button>
                            }
                        />
                    }
                    aside={
                        <HeroStat
                            icon={Handshake}
                            eyebrow="Open pipeline"
                            value={money(summary.open_value).replace(
                                /\.00$/,
                                '',
                            )}
                            caption={`${summary.open_count} deal${summary.open_count === 1 ? '' : 's'} in play`}
                        />
                    }
                />

                <div className="grid animate-rise grid-cols-1 gap-3 sm:grid-cols-3">
                    <Stat
                        tone="ink"
                        label="Open pipeline"
                        icon={Wallet}
                        value={money(summary.open_value)}
                        hint={`${summary.open_count} open deal${summary.open_count === 1 ? '' : 's'}`}
                    />
                    <Stat
                        label="Won this month"
                        icon={Trophy}
                        value={money(summary.won_this_month)}
                        hint={`${money(summary.won_value)} won all time`}
                    />
                    <Stat
                        label="All deals"
                        icon={Handshake}
                        value={total}
                        hint={`${counts.won ?? 0} won · ${counts.lost ?? 0} lost`}
                    />
                </div>

                <section className="flex animate-rise flex-col gap-4">
                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                        <FilterTabs
                            label="Filter by stage"
                            value={filters.stage}
                            onChange={(stage) => apply({ stage })}
                            tabs={[
                                { value: null, label: 'All', count: total },
                                {
                                    value: 'open',
                                    label: 'Open',
                                    count: summary.open_count,
                                },
                                ...stageOptions.map(({ value, label }) => ({
                                    value,
                                    label,
                                    count: counts[value] ?? 0,
                                })),
                            ]}
                        />
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <OptionSelect
                                aria-label="Filter by owner"
                                className="sm:w-44"
                                nullable
                                placeholder="Any owner"
                                value={filters.owner}
                                onChange={(owner) =>
                                    apply({
                                        owner: owner ? Number(owner) : null,
                                    })
                                }
                                options={users.map((user) => ({
                                    value: user.id,
                                    label: user.name,
                                }))}
                            />
                            <SearchBox
                                key={filters.search}
                                initial={filters.search}
                                onSearch={(search) => apply({ search })}
                                label="Search deals"
                                placeholder="Deal, contact or company…"
                            />
                        </div>
                    </div>

                    <DataTable
                        caption="Deals"
                        columns={columns}
                        data={deals.data}
                        getRowId={(row) => String(row.id)}
                        storageKey="deals"
                        pagination={deals}
                        paginationLabel="deals"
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
                                icon={Handshake}
                                title={
                                    filtered
                                        ? 'Nothing matches.'
                                        : 'No deals yet.'
                                }
                                description={
                                    filtered
                                        ? 'Try a different stage, owner or search.'
                                        : 'Add your first deal to start tracking the pipeline.'
                                }
                            />
                        }
                    />
                </section>
            </Page>
        </>
    );
}

DealsIndex.layout = {
    breadcrumbs: [{ title: 'Deals', href: '/deals' }],
};
