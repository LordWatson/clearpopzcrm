import { Head, Link, useForm } from '@inertiajs/react';
import { Package, Plus, Receipt, Trash2, UserRound } from 'lucide-react';
import { Field, OptionSelect } from '@/components/crm/form';
import { FilterTabs, useMoney } from '@/components/crm/list-controls';
import InputError from '@/components/input-error';
import { Page, PageHeader, Panel } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { resolveStatus } from '@/lib/status';
import type { Option, Order } from '@/types';

const blankItem = { name: '', sku: '', quantity: '1', unit_price: '' };
// An amount of zero reads better as an empty box than as "0.00".
const zeroBlank = (amount?: string) => (Number(amount) > 0 ? amount! : '');
const blankCustomer = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
};

/** Enter an order by hand, or (given `order`) edit one that is still pending. */
export default function OrderCreate({
    order,
    statuses,
    contacts,
}: {
    order?: Order;
    statuses: string[];
    contacts: Option[];
}) {
    const money = useMoney();
    const form = useForm({
        // With no contacts yet there is nobody to pick, so start on the new-customer form.
        new_customer: contacts.length === 0,
        contact_id: order?.contact_id ?? null,
        customer: { ...blankCustomer },
        status: order?.status ?? statuses[0],
        items: order?.items?.map((item) => ({
            name: item.name,
            sku: item.sku ?? '',
            quantity: String(item.quantity),
            unit_price: item.unit_price,
        })) ?? [{ ...blankItem }],
        discount: zeroBlank(order?.discount),
        tax: zeroBlank(order?.tax),
        shipping: zeroBlank(order?.shipping),
        customer_note: order?.customer_note ?? '',
    });
    const { items, customer, new_customer: isNew } = form.data;
    // Nested errors arrive keyed "customer.email" / "items.0.name".
    const errors = form.errors as Record<string, string | undefined>;
    const itemsError = Object.keys(errors).find((key) =>
        key.startsWith('items'),
    );

    const setItem = (
        index: number,
        key: keyof typeof blankItem,
        value: string,
    ) =>
        form.setData(
            'items',
            items.map((item, i) =>
                i === index ? { ...item, [key]: value } : item,
            ),
        );

    const lineTotal = (item: typeof blankItem) =>
        Number(item.quantity || 0) * Number(item.unit_price || 0);
    const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
    // A preview only: the server works the totals out again when the order is saved.
    const total =
        subtotal -
        Number(form.data.discount || 0) +
        Number(form.data.tax || 0) +
        Number(form.data.shipping || 0);

    const title = order
        ? `Edit order ${order.number ?? order.external_id}`
        : 'New order';

    const submit = () => {
        // Send only the customer choice that is showing.
        form.transform(({ new_customer, contact_id, customer, ...rest }) => ({
            ...rest,
            ...(new_customer ? { customer } : { contact_id }),
        }));

        if (order) {
            form.put(`/orders/${order.id}`);
        } else {
            form.post('/orders');
        }
    };

    const customerField = (
        key: keyof typeof blankCustomer,
        label: string,
        props: React.ComponentProps<typeof Input> = {},
    ) => (
        <Field label={label} error={errors[`customer.${key}`]}>
            {(id) => (
                <Input
                    id={id}
                    {...props}
                    value={customer[key]}
                    onChange={(e) =>
                        form.setData('customer', {
                            ...customer,
                            [key]: e.target.value,
                        })
                    }
                />
            )}
        </Field>
    );

    const amount = (key: 'discount' | 'tax' | 'shipping', label: string) => (
        <Field label={label} error={form.errors[key]}>
            {(id) => (
                <Input
                    id={id}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={form.data[key]}
                    onChange={(e) => form.setData(key, e.target.value)}
                />
            )}
        </Field>
    );

    return (
        <>
            <Head title={title} />
            <Page>
                <PageHeader
                    eyebrow={order ? 'Pending order' : 'Entered by hand'}
                    title={title}
                    description={
                        order
                            ? 'An order can be changed until it is paid, fulfilled, cancelled or refunded.'
                            : 'For orders taken by phone, email or in person. Website orders arrive on their own.'
                    }
                />

                <form
                    className="grid animate-rise items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                >
                    <div className="grid gap-6">
                        <Panel title="Customer" icon={UserRound}>
                            <div className="grid gap-5">
                                <FilterTabs
                                    label="Who is the order for?"
                                    value={isNew ? 'new' : 'existing'}
                                    onChange={(value) =>
                                        form.setData(
                                            'new_customer',
                                            value === 'new',
                                        )
                                    }
                                    tabs={[
                                        {
                                            value: 'existing',
                                            label: 'Existing customer',
                                        },
                                        {
                                            value: 'new',
                                            label: 'New customer',
                                        },
                                    ]}
                                />
                                {isNew ? (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {customerField(
                                            'first_name',
                                            'First name',
                                            { required: true },
                                        )}
                                        {customerField(
                                            'last_name',
                                            'Last name',
                                        )}
                                        {customerField('email', 'Email', {
                                            type: 'email',
                                        })}
                                        {customerField('phone', 'Phone', {
                                            type: 'tel',
                                        })}
                                        {customerField('company', 'Company', {
                                            placeholder: 'Optional',
                                        })}
                                        <p className="self-end text-sm text-muted-foreground">
                                            They are added to Contacts as a
                                            customer when you create the order.
                                        </p>
                                    </div>
                                ) : (
                                    <Field
                                        label="Contact"
                                        error={form.errors.contact_id}
                                        className="sm:max-w-sm"
                                    >
                                        {(id) => (
                                            <OptionSelect
                                                id={id}
                                                placeholder="Choose a contact"
                                                value={form.data.contact_id}
                                                onChange={(value) =>
                                                    form.setData(
                                                        'contact_id',
                                                        value === null
                                                            ? null
                                                            : Number(value),
                                                    )
                                                }
                                                options={contacts.map(
                                                    (contact) => ({
                                                        value: contact.id,
                                                        label: contact.name,
                                                    }),
                                                )}
                                            />
                                        )}
                                    </Field>
                                )}
                            </div>
                        </Panel>

                        <Panel title="Items" icon={Package}>
                            <div className="grid gap-3">
                                <div
                                    aria-hidden
                                    className="eyebrow hidden grid-cols-[minmax(0,1fr)_7rem_5rem_7rem_6rem_2.25rem] gap-2 text-muted-foreground md:grid"
                                >
                                    <span>Item</span>
                                    <span>SKU</span>
                                    <span>Qty</span>
                                    <span>Unit price</span>
                                    <span className="text-right">Total</span>
                                </div>
                                {items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-2 gap-2 border-b pb-3 md:grid-cols-[minmax(0,1fr)_7rem_5rem_7rem_6rem_2.25rem] md:border-0 md:pb-0"
                                    >
                                        <Input
                                            aria-label={`Item ${index + 1} name`}
                                            placeholder="Item name"
                                            className="col-span-2 md:col-span-1"
                                            required
                                            value={item.name}
                                            onChange={(e) =>
                                                setItem(
                                                    index,
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <Input
                                            aria-label={`Item ${index + 1} SKU`}
                                            placeholder="SKU"
                                            value={item.sku}
                                            onChange={(e) =>
                                                setItem(
                                                    index,
                                                    'sku',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <Input
                                            aria-label={`Item ${index + 1} quantity`}
                                            type="number"
                                            min="1"
                                            step="1"
                                            required
                                            value={item.quantity}
                                            onChange={(e) =>
                                                setItem(
                                                    index,
                                                    'quantity',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <Input
                                            aria-label={`Item ${index + 1} unit price`}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            required
                                            value={item.unit_price}
                                            onChange={(e) =>
                                                setItem(
                                                    index,
                                                    'unit_price',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <span className="self-center text-right text-sm tabular-nums">
                                            {money(lineTotal(item))}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="justify-self-end"
                                            aria-label={`Remove item ${index + 1}`}
                                            disabled={items.length === 1}
                                            onClick={() =>
                                                form.setData(
                                                    'items',
                                                    items.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    </div>
                                ))}
                                <InputError
                                    message={itemsError && errors[itemsError]}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-fit"
                                    onClick={() =>
                                        form.setData('items', [
                                            ...items,
                                            { ...blankItem },
                                        ])
                                    }
                                >
                                    <Plus />
                                    Add item
                                </Button>
                            </div>
                        </Panel>

                        <Panel title="Note">
                            <Field
                                label="Anything the team should know"
                                error={form.errors.customer_note}
                            >
                                {(id) => (
                                    <Textarea
                                        id={id}
                                        rows={3}
                                        value={form.data.customer_note}
                                        onChange={(e) =>
                                            form.setData(
                                                'customer_note',
                                                e.target.value,
                                            )
                                        }
                                    />
                                )}
                            </Field>
                        </Panel>
                    </div>

                    <Panel
                        title="Summary"
                        icon={Receipt}
                        className="lg:sticky lg:top-6"
                    >
                        <div className="grid gap-4">
                            <Field label="Status" error={form.errors.status}>
                                {(id) => (
                                    <OptionSelect
                                        id={id}
                                        value={form.data.status}
                                        onChange={(value) =>
                                            form.setData(
                                                'status',
                                                value ?? statuses[0],
                                            )
                                        }
                                        options={statuses.map((status) => ({
                                            value: status,
                                            label: resolveStatus(
                                                'order',
                                                status,
                                            ).label,
                                        }))}
                                    />
                                )}
                            </Field>
                            {amount('shipping', 'Shipping')}
                            {amount('tax', 'Tax')}
                            {amount('discount', 'Discount')}
                            <dl
                                className="grid gap-1.5 border-t pt-4 text-sm"
                                aria-live="polite"
                            >
                                <div className="flex justify-between text-muted-foreground">
                                    <dt>Subtotal</dt>
                                    <dd className="tabular-nums">
                                        {money(subtotal)}
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between">
                                    <dt className="font-semibold">Total</dt>
                                    <dd className="font-display text-3xl tabular-nums">
                                        {money(Math.max(total, 0))}
                                    </dd>
                                </div>
                            </dl>
                            <Button
                                type="submit"
                                size="lg"
                                disabled={form.processing}
                            >
                                {form.processing && <Spinner />}
                                {order ? 'Save changes' : 'Create order'}
                            </Button>
                            <Button variant="outline" asChild>
                                <Link
                                    href={
                                        order
                                            ? `/orders/${order.id}`
                                            : '/orders'
                                    }
                                >
                                    Cancel
                                </Link>
                            </Button>
                        </div>
                    </Panel>
                </form>
            </Page>
        </>
    );
}

// Covers both /orders/create and /orders/{id}/edit, so the trail stops at the list.
OrderCreate.layout = {
    breadcrumbs: [{ title: 'Orders', href: '/orders' }],
};
