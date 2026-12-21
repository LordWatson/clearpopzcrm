import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2, Plus } from 'lucide-react';
import { CompanyDialog } from '@/components/crm/entity-dialogs';
import { SearchBox, useListFilters } from '@/components/crm/list-controls';
import { DataTable } from '@/components/data-table';
import { ChapterHero, EmptyState, HeroStat, Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import type { Company, Paginated } from '@/types';

type Filters = { search: string | null };

const columns: ColumnDef<Company, unknown>[] = [
    {
        id: 'name',
        header: 'Company',
        enableHiding: false,
        cell: ({ row }) => (
            <Link
                href={`/companies/${row.original.id}`}
                className="font-medium underline-offset-4 hover:underline"
            >
                {row.original.name}
            </Link>
        ),
    },
    {
        id: 'email',
        header: 'Email',
        meta: { hideBelow: 'md' },
        cell: ({ row }) => row.original.email ?? '—',
    },
    {
        id: 'phone',
        header: 'Phone',
        meta: { hideBelow: 'lg' },
        cell: ({ row }) => row.original.phone ?? '—',
    },
    {
        id: 'contacts_count',
        header: 'Contacts',
        meta: { align: 'right' },
        cell: ({ row }) => row.original.contacts_count ?? 0,
    },
    {
        id: 'deals_count',
        header: 'Deals',
        meta: { align: 'right', hideBelow: 'sm' },
        cell: ({ row }) => row.original.deals_count ?? 0,
    },
];

export default function CompaniesIndex({
    companies,
    filters,
}: {
    companies: Paginated<Company>;
    filters: Filters;
}) {
    const apply = useListFilters('/companies', filters);
    const filtered = Boolean(filters.search);

    const newCompany = (
        <CompanyDialog
            trigger={
                <Button variant="spark" size="lg">
                    <Plus />
                    New company
                </Button>
            }
        />
    );

    return (
        <>
            <Head title="Companies" />
            <Page>
                <ChapterHero
                    eyebrow="Accounts"
                    title={
                        <>
                            The <em>companies</em>.
                        </>
                    }
                    description="The organisations your contacts belong to, with their people and deals in one place."
                    actions={newCompany}
                    aside={
                        <HeroStat
                            icon={Building2}
                            eyebrow="Companies"
                            value={String(companies.total).padStart(2, '0')}
                            caption={
                                filtered
                                    ? 'matching your search'
                                    : 'on the books'
                            }
                        />
                    }
                />

                <section className="flex animate-rise flex-col gap-4">
                    <SearchBox
                        key={filters.search}
                        initial={filters.search}
                        onSearch={(search) => apply({ search })}
                        label="Search companies"
                        placeholder="Name, email or website…"
                    />
                    <DataTable
                        caption="Companies"
                        columns={columns}
                        data={companies.data}
                        getRowId={(row) => String(row.id)}
                        rowHref={(row) => `/companies/${row.id}`}
                        storageKey="companies"
                        pagination={companies}
                        paginationLabel="companies"
                        onPageChange={(page) => apply({ page })}
                        empty={
                            <EmptyState
                                compact={filtered}
                                icon={Building2}
                                title={
                                    filtered
                                        ? 'Nothing matches.'
                                        : 'No companies yet.'
                                }
                                description={
                                    filtered
                                        ? 'Try a different search.'
                                        : 'Add a company to group its contacts and deals together.'
                                }
                                action={!filtered && newCompany}
                            />
                        }
                    />
                </section>
            </Page>
        </>
    );
}

CompaniesIndex.layout = {
    breadcrumbs: [{ title: 'Companies', href: '/companies' }],
};
