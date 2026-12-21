/** Shapes of the Eloquent models as the controllers send them. Money arrives as decimal strings. */

export type Option = { id: number; name: string };

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type Company = {
    id: number;
    name: string;
    website: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    contacts_count?: number;
    deals_count?: number;
    created_at: string;
};

export type Contact = {
    id: number;
    company_id: number | null;
    first_name: string;
    last_name: string | null;
    name: string;
    email: string | null;
    phone: string | null;
    job_title: string | null;
    status: string;
    source: string;
    notes: string | null;
    company?: Option | null;
    orders_count?: number;
    lifetime_value?: string | null;
    created_at: string;
};

export type Deal = {
    id: number;
    title: string;
    contact_id: number | null;
    company_id: number | null;
    owner_id: number | null;
    stage: string;
    value: string;
    expected_close_date: string | null;
    closed_at: string | null;
    notes: string | null;
    contact?: Pick<Contact, 'id' | 'name'> | null;
    company?: Option | null;
    owner?: Option | null;
};

export type OrderItem = {
    id: number;
    sku: string | null;
    name: string;
    quantity: number;
    unit_price: string;
    total: string;
};

export type Address = Record<string, string | null>;

export type Order = {
    id: number;
    source: string;
    external_id: string;
    number: string | null;
    contact_id: number | null;
    status: string;
    currency: string;
    subtotal: string;
    discount: string;
    tax: string;
    shipping: string;
    total: string;
    billing_address: Address | null;
    shipping_address: Address | null;
    customer_note: string | null;
    placed_at: string;
    editable?: boolean;
    items_count?: number;
    items?: OrderItem[];
    contact?: (Contact & { company?: Option | null }) | null;
};

export type SubjectType = 'contact' | 'company' | 'order';

export type Activity = {
    id: number;
    subject_type: SubjectType | null;
    subject_id: number | null;
    type: string;
    body: string;
    due_at: string | null;
    completed_at: string | null;
    created_at: string;
    user?: Option | null;
    subject?: {
        id: number;
        name?: string;
        number?: string | null;
        external_id?: string;
    } | null;
};
