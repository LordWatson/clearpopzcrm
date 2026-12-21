import { useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Field, FormDialog, OptionSelect } from '@/components/crm/form';
import { DatePicker } from '@/components/date-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { statusMap } from '@/lib/status';
import type { Company, Contact, Deal, Option } from '@/types';

const optionsOf = (kind: keyof typeof statusMap, values?: string[]) =>
    (values ?? Object.keys(statusMap[kind])).map((value) => ({
        value,
        label: statusMap[kind][value]?.label ?? value,
    }));

const toOptions = (items: Option[]) =>
    items.map((item) => ({ value: item.id, label: item.name }));

const toId = (value: string | null) => (value === null ? null : Number(value));

/** Create (no `contact`) or edit a contact. */
export function ContactDialog({
    contact,
    companies,
    trigger,
    defaults,
}: {
    contact?: Contact;
    companies: Option[];
    trigger: ReactNode;
    defaults?: { company_id?: number };
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        first_name: contact?.first_name ?? '',
        last_name: contact?.last_name ?? '',
        email: contact?.email ?? '',
        phone: contact?.phone ?? '',
        job_title: contact?.job_title ?? '',
        company_id: contact?.company_id ?? defaults?.company_id ?? null,
        status: contact?.status ?? 'lead',
        notes: contact?.notes ?? '',
    });

    const submit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!contact) {
                    form.reset();
                }
            },
        };

        if (contact) {
            form.put(`/contacts/${contact.id}`, options);
        } else {
            form.post('/contacts', options);
        }
    };

    return (
        <FormDialog
            trigger={trigger}
            title={contact ? 'Edit contact' : 'New contact'}
            open={open}
            onOpenChange={setOpen}
            onSubmit={submit}
            processing={form.processing}
        >
            <Field label="First name" error={form.errors.first_name}>
                {(id) => (
                    <Input
                        id={id}
                        required
                        value={form.data.first_name}
                        onChange={(e) =>
                            form.setData('first_name', e.target.value)
                        }
                    />
                )}
            </Field>
            <Field label="Last name" error={form.errors.last_name}>
                {(id) => (
                    <Input
                        id={id}
                        value={form.data.last_name}
                        onChange={(e) =>
                            form.setData('last_name', e.target.value)
                        }
                    />
                )}
            </Field>
            <Field label="Email" error={form.errors.email}>
                {(id) => (
                    <Input
                        id={id}
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Phone" error={form.errors.phone}>
                {(id) => (
                    <Input
                        id={id}
                        type="tel"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Company" error={form.errors.company_id}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        nullable
                        placeholder="No company"
                        value={form.data.company_id}
                        onChange={(value) =>
                            form.setData('company_id', toId(value))
                        }
                        options={toOptions(companies)}
                    />
                )}
            </Field>
            <Field label="Job title" error={form.errors.job_title}>
                {(id) => (
                    <Input
                        id={id}
                        value={form.data.job_title}
                        onChange={(e) =>
                            form.setData('job_title', e.target.value)
                        }
                    />
                )}
            </Field>
            <Field label="Status" error={form.errors.status}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        value={form.data.status}
                        onChange={(value) =>
                            form.setData('status', value ?? 'lead')
                        }
                        options={optionsOf('contact')}
                    />
                )}
            </Field>
            <Field
                label="Notes"
                error={form.errors.notes}
                className="sm:col-span-2"
            >
                {(id) => (
                    <Textarea
                        id={id}
                        rows={3}
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                    />
                )}
            </Field>
        </FormDialog>
    );
}

/** Create (no `company`) or edit a company. */
export function CompanyDialog({
    company,
    trigger,
}: {
    company?: Company;
    trigger: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: company?.name ?? '',
        website: company?.website ?? '',
        email: company?.email ?? '',
        phone: company?.phone ?? '',
        address: company?.address ?? '',
        notes: company?.notes ?? '',
    });

    const submit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!company) {
                    form.reset();
                }
            },
        };

        if (company) {
            form.put(`/companies/${company.id}`, options);
        } else {
            form.post('/companies', options);
        }
    };

    return (
        <FormDialog
            trigger={trigger}
            title={company ? 'Edit company' : 'New company'}
            open={open}
            onOpenChange={setOpen}
            onSubmit={submit}
            processing={form.processing}
        >
            <Field
                label="Name"
                error={form.errors.name}
                className="sm:col-span-2"
            >
                {(id) => (
                    <Input
                        id={id}
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Website" error={form.errors.website}>
                {(id) => (
                    <Input
                        id={id}
                        type="url"
                        placeholder="https://"
                        value={form.data.website}
                        onChange={(e) =>
                            form.setData('website', e.target.value)
                        }
                    />
                )}
            </Field>
            <Field label="Email" error={form.errors.email}>
                {(id) => (
                    <Input
                        id={id}
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Phone" error={form.errors.phone}>
                {(id) => (
                    <Input
                        id={id}
                        type="tel"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Address" error={form.errors.address}>
                {(id) => (
                    <Input
                        id={id}
                        value={form.data.address}
                        onChange={(e) =>
                            form.setData('address', e.target.value)
                        }
                    />
                )}
            </Field>
            <Field
                label="Notes"
                error={form.errors.notes}
                className="sm:col-span-2"
            >
                {(id) => (
                    <Textarea
                        id={id}
                        rows={3}
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                    />
                )}
            </Field>
        </FormDialog>
    );
}

/** Create (no `deal`) or edit a deal. */
export function DealDialog({
    deal,
    stages,
    contacts,
    companies,
    users,
    trigger,
}: {
    deal?: Deal;
    stages: string[];
    contacts: Option[];
    companies: Option[];
    users: Option[];
    trigger: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        title: deal?.title ?? '',
        stage: deal?.stage ?? stages[0],
        value: deal?.value ?? '0',
        contact_id: deal?.contact_id ?? null,
        company_id: deal?.company_id ?? null,
        owner_id: deal?.owner_id ?? null,
        expected_close_date: deal?.expected_close_date ?? null,
        notes: deal?.notes ?? '',
    });

    const submit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!deal) {
                    form.reset();
                }
            },
        };

        if (deal) {
            form.put(`/deals/${deal.id}`, options);
        } else {
            form.post('/deals', options);
        }
    };

    return (
        <FormDialog
            trigger={trigger}
            title={deal ? 'Edit deal' : 'New deal'}
            open={open}
            onOpenChange={setOpen}
            onSubmit={submit}
            processing={form.processing}
        >
            <Field
                label="Title"
                error={form.errors.title}
                className="sm:col-span-2"
            >
                {(id) => (
                    <Input
                        id={id}
                        required
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Value" error={form.errors.value}>
                {(id) => (
                    <Input
                        id={id}
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={form.data.value}
                        onChange={(e) => form.setData('value', e.target.value)}
                    />
                )}
            </Field>
            <Field label="Stage" error={form.errors.stage}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        value={form.data.stage}
                        onChange={(value) =>
                            form.setData('stage', value ?? stages[0])
                        }
                        options={optionsOf('deal', stages)}
                    />
                )}
            </Field>
            <Field label="Contact" error={form.errors.contact_id}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        nullable
                        placeholder="No contact"
                        value={form.data.contact_id}
                        onChange={(value) =>
                            form.setData('contact_id', toId(value))
                        }
                        options={toOptions(contacts)}
                    />
                )}
            </Field>
            <Field label="Company" error={form.errors.company_id}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        nullable
                        placeholder="No company"
                        value={form.data.company_id}
                        onChange={(value) =>
                            form.setData('company_id', toId(value))
                        }
                        options={toOptions(companies)}
                    />
                )}
            </Field>
            <Field label="Owner" error={form.errors.owner_id}>
                {(id) => (
                    <OptionSelect
                        id={id}
                        nullable
                        placeholder="Unassigned"
                        value={form.data.owner_id}
                        onChange={(value) =>
                            form.setData('owner_id', toId(value))
                        }
                        options={toOptions(users)}
                    />
                )}
            </Field>
            <Field
                label="Expected close"
                error={form.errors.expected_close_date}
            >
                {(id) => (
                    <DatePicker
                        id={id}
                        clearable
                        className="w-full"
                        value={form.data.expected_close_date}
                        onChange={(value) =>
                            form.setData('expected_close_date', value)
                        }
                    />
                )}
            </Field>
            <Field
                label="Notes"
                error={form.errors.notes}
                className="sm:col-span-2"
            >
                {(id) => (
                    <Textarea
                        id={id}
                        rows={3}
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                    />
                )}
            </Field>
        </FormDialog>
    );
}
