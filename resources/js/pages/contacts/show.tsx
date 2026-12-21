import { Head, Link } from '@inertiajs/react';
import { History, Pencil, ShoppingBag, Trash2 } from 'lucide-react';
import { ActivityTimeline } from '@/components/crm/activity-timeline';
import {
    confirmDelete,
    DealRows,
    DetailList,
    OrderRows,
} from '@/components/crm/detail';
import { ContactDialog } from '@/components/crm/entity-dialogs';
import { useMoney } from '@/components/crm/list-controls';
import { Page, PageHeader, Panel } from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/dates';
import type { Activity, Contact, Deal, Option, Order } from '@/types';

export default function ContactShow({
    contact,
    orders,
    deals,
    activities,
    lifetimeValue,
    companies,
}: {
    contact: Contact;
    orders: Order[];
    deals: Deal[];
    activities: Activity[];
    lifetimeValue: number;
    companies: Option[];
}) {
    const money = useMoney();

    return (
        <>
            <Head title={contact.name} />
            <Page>
                <PageHeader
                    eyebrow={
                        contact.source === 'website'
                            ? 'Came from the website'
                            : 'Added by hand'
                    }
                    title={contact.name}
                    description={[contact.job_title, contact.company?.name]
                        .filter(Boolean)
                        .join(' · ')}
                    meta={
                        <>
                            <StatusPill kind="contact" value={contact.status} />
                            <span className="text-sm text-muted-foreground">
                                {orders.length} order
                                {orders.length === 1 ? '' : 's'} ·{' '}
                                {money(lifetimeValue)} lifetime value
                            </span>
                        </>
                    }
                    actions={
                        <>
                            <ContactDialog
                                // Re-mount after a save so the form starts from the saved values.
                                key={JSON.stringify(contact)}
                                contact={contact}
                                companies={companies}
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
                                aria-label="Delete contact"
                                onClick={() =>
                                    confirmDelete(
                                        `/contacts/${contact.id}`,
                                        'contact',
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
                                        label: 'Email',
                                        value: contact.email && (
                                            <a
                                                href={`mailto:${contact.email}`}
                                                className="text-primary underline underline-offset-4"
                                            >
                                                {contact.email}
                                            </a>
                                        ),
                                    },
                                    {
                                        label: 'Phone',
                                        value: contact.phone && (
                                            <a href={`tel:${contact.phone}`}>
                                                {contact.phone}
                                            </a>
                                        ),
                                    },
                                    {
                                        label: 'Company',
                                        value: contact.company && (
                                            <Link
                                                href={`/companies/${contact.company.id}`}
                                                className="text-primary underline underline-offset-4"
                                            >
                                                {contact.company.name}
                                            </Link>
                                        ),
                                    },
                                    {
                                        label: 'Job title',
                                        value: contact.job_title,
                                    },
                                    {
                                        label: 'Added',
                                        value: formatDate(contact.created_at),
                                    },
                                    { label: 'Notes', value: contact.notes },
                                ]}
                            />
                        </Panel>
                        <Panel title="Deals">
                            <DealRows deals={deals} />
                        </Panel>
                    </div>

                    <div className="grid gap-6">
                        <Panel title="Orders" icon={ShoppingBag}>
                            <OrderRows orders={orders} />
                        </Panel>
                        <Panel title="Activity" icon={History}>
                            <ActivityTimeline
                                activities={activities}
                                subjectType="contact"
                                subjectId={contact.id}
                            />
                        </Panel>
                    </div>
                </div>
            </Page>
        </>
    );
}

ContactShow.layout = {
    breadcrumbs: [{ title: 'Contacts', href: '/contacts' }],
};
