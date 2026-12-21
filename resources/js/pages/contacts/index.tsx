import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus, UsersRound } from 'lucide-react';
import { ContactDialog } from '@/components/crm/entity-dialogs';
import {
    FilterTabs,
    SearchBox,
    useListFilters,
    useMoney,
} from '@/components/crm/list-controls';
import { DataTable } from '@/components/data-table';
import { ChapterHero, EmptyState, HeroStat, Page } from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/dates';
import type { Contact, Option, Paginated } from '@/types';

type Filters = {
    search: string | null;
    status: string | null;
    sort: string | null;
    direction: 'asc' | 'desc' | null;
};

export default function ContactsIndex({
    contacts,
    filters,
    companies,
    counts,
}: {
    contacts: Paginated<Contact>;
    filters: Filters;
    companies: Option[];
    counts: Record<string, number>;
}) {
    const apply = useListFilters('/contacts', filters);
    const money = useMoney();
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    const filtered = Boolean(filters.search || filters.status);

    const columns: ColumnDef<Contact, unknown>[] = [
        {
            id: 'first_name',
            header: 'Name',
            enableSorting: true,
            enableHiding: false,
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <Link
                        href={`/contacts/${row.original.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                    >
                        {row.original.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                        {row.original.email ?? 'No email'}
                    </span>
                </div>
            ),
        },
        {
            id: 'company',
            header: 'Company',
            meta: { hideBelow: 'md' },
            cell: ({ row }) => row.original.company?.name ?? '—',
        },
        {
            id: 'status',
            header: 'Status',
            enableSorting: true,
            cell: ({ row }) => (
                <StatusPill kind="contact" value={row.original.status} />
            ),
        },
        {
            id: 'orders_count',
            header: 'Orders',
            enableSorting: true,
            meta: { align: 'right', hideBelow: 'sm' },
            cell: ({ row }) => row.original.orders_count ?? 0,
        },
        {
            id: 'lifetime_value',
            header: 'Lifetime value',
            meta: { align: 'right', hideBelow: 'md', label: 'Lifetime value' },
            cell: ({ row }) => money(row.original.lifetime_value),
        },
        {
            id: 'created_at',
            header: 'Added',
            enableSorting: true,
            meta: { hideBelow: 'lg' },
            cell: ({ row }) => formatDate(row.original.created_at),
        },
    ];

    const newContact = (
        <ContactDialog
            companies={companies}
            trigger={
                <Button variant="spark" size="lg">
                    <Plus />
                    New contact
                </Button>
            }
        />
    );

    return (
        <>
            <Head title="Contacts" />
            <Page>
                <ChapterHero
                    eyebrow={`People — ${counts.customer ?? 0} customers`}
                    title={
                        <>
                            Your <em>contacts</em>.
                        </>
                    }
                    description="Everyone you sell to — leads you're chasing and customers who've ordered."
                    actions={newContact}
                    aside={
                        <HeroStat
                            icon={UsersRound}
                            eyebrow="Contacts"
                            value={String(total).padStart(2, '0')}
                            caption={`${counts.lead ?? 0} open leads`}
                        />
                    }
                />

                <section className="flex animate-rise flex-col gap-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <FilterTabs
                            label="Filter by status"
                            value={filters.status}
                            onChange={(status) => apply({ status })}
                            tabs={[
                                { value: null, label: 'All', count: total },
                                {
                                    value: 'lead',
                                    label: 'Leads',
                                    count: counts.lead ?? 0,
                                },
                                {
                                    value: 'customer',
                                    label: 'Customers',
                                    count: counts.customer ?? 0,
                                },
                                {
                                    value: 'inactive',
                                    label: 'Inactive',
                                    count: counts.inactive ?? 0,
                                },
                            ]}
                        />
                        <SearchBox
                            key={filters.search}
                            initial={filters.search}
                            onSearch={(search) => apply({ search })}
                            label="Search contacts"
                            placeholder="Name, email or phone…"
                        />
                    </div>

                    <DataTable
                        caption="Contacts"
                        columns={columns}
                        data={contacts.data}
                        getRowId={(row) => String(row.id)}
                        rowHref={(row) => `/contacts/${row.id}`}
                        storageKey="contacts"
                        pagination={contacts}
                        paginationLabel="contacts"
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
                                icon={UsersRound}
                                title={
                                    filtered
                                        ? 'Nothing matches.'
                                        : 'No contacts yet.'
                                }
                                description={
                                    filtered
                                        ? 'Try a different status or search.'
                                        : 'Add one by hand, or let the website create them as orders come in.'
                                }
                                action={!filtered && newContact}
                            />
                        }
                    />
                </section>
            </Page>
        </>
    );
}

ContactsIndex.layout = {
    breadcrumbs: [{ title: 'Contacts', href: '/contacts' }],
};
