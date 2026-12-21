import { Head, Link } from '@inertiajs/react';
import { History, Pencil, Plus, Trash2, UsersRound } from 'lucide-react';
import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { confirmDelete, DealRows, DetailList } from '@/components/crm/detail';
import { CompanyDialog, ContactDialog } from '@/components/crm/entity-dialogs';
import { Page, PageHeader, Panel } from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/dates';
import type { Activity, Company, Contact, Deal } from '@/types';

export default function CompanyShow({
    company,
    contacts,
    deals,
    activities,
}: {
    company: Company;
    contacts: Contact[];
    deals: Deal[];
    activities: Activity[];
}) {
    return (
        <>
            <Head title={company.name} />
            <Page>
                <PageHeader
                    eyebrow={`${contacts.length} contact${contacts.length === 1 ? '' : 's'}`}
                    title={company.name}
                    actions={
                        <>
                            <CompanyDialog
                                // Re-mount after a save so the form starts from the saved values.
                                key={JSON.stringify(company)}
                                company={company}
                                trigger={
                                    <Button variant="outline">
                                        <Pencil />
                                        Edit
                                    </Button>
                                }
                            />
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Delete company"
                                onClick={() =>
                                    confirmDelete(
                                        `/companies/${company.id}`,
                                        'company',
                                    )
                                }
                            >
                                <Trash2 />
                            </Button>
                        </>
                    }
                />

                <div className="grid animate-rise items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <div className="grid gap-6">
                        <Panel title="Details">
                            <DetailList
                                items={[
                                    {
                                        label: 'Website',
                                        value: company.website && (
                                            <a
                                                href={company.website}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                                className="text-primary underline underline-offset-4"
                                            >
                                                {company.website}
                                            </a>
                                        ),
                                    },
                                    { label: 'Email', value: company.email },
                                    { label: 'Phone', value: company.phone },
                                    {
                                        label: 'Address',
                                        value: company.address,
                                    },
                                    {
                                        label: 'Added',
                                        value: formatDate(company.created_at),
                                    },
                                    { label: 'Notes', value: company.notes },
                                ]}
                            />
                        </Panel>
                        <Panel title="Deals">
                            <DealRows deals={deals} />
                        </Panel>
                    </div>

                    <div className="grid gap-6">
                        <Panel
                            title="People"
                            icon={UsersRound}
                            actions={
                                <ContactDialog
                                    companies={[company]}
                                    defaults={{ company_id: company.id }}
                                    trigger={
                                        <Button variant="outline" size="sm">
                                            <Plus />
                                            Add
                                        </Button>
                                    }
                                />
                            }
                        >
                            {contacts.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No contacts at this company yet.
                                </p>
                            ) : (
                                <ul>
                                    {contacts.map((contact) => (
                                        <li
                                            key={contact.id}
                                            className="flex items-center justify-between gap-3 border-b border-border py-3 text-sm last:border-b-0"
                                        >
                                            <div className="flex min-w-0 flex-col">
                                                <Link
                                                    href={`/contacts/${contact.id}`}
                                                    className="font-medium underline-offset-4 hover:underline"
                                                >
                                                    {contact.name}
                                                </Link>
                                                <span className="text-xs text-muted-foreground">
                                                    {contact.job_title ??
                                                        contact.email ??
                                                        '—'}
                                                </span>
                                            </div>
                                            <StatusPill
                                                kind="contact"
                                                value={contact.status}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                        <Panel title="Activity" icon={History}>
                            <ActivityTimeline
                                activities={activities}
                                subjectType="company"
                                subjectId={company.id}
                            />
                        </Panel>
                    </div>
                </div>
            </Page>
        </>
    );
}

CompanyShow.layout = {
    breadcrumbs: [{ title: 'Companies', href: '/companies' }],
};
