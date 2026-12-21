/**
 * The one shared status → tone mapping for every pill in the app. Pages never define their own
 * colour records — they render `<StatusPill kind=… value=… />`.
 */
export type StatusTone =
    | 'neutral'
    | 'info'
    | 'warning'
    | 'success'
    | 'danger'
    | 'muted'
    | 'brand';

export type StatusKind = 'contact' | 'deal' | 'order' | 'activity';

type StatusDefinition = { tone: StatusTone; label: string };

export const statusMap: Record<StatusKind, Record<string, StatusDefinition>> = {
    contact: {
        lead: { tone: 'info', label: 'Lead' },
        customer: { tone: 'success', label: 'Customer' },
        inactive: { tone: 'muted', label: 'Inactive' },
    },
    deal: {
        lead: { tone: 'neutral', label: 'Lead' },
        qualified: { tone: 'info', label: 'Qualified' },
        proposal: { tone: 'brand', label: 'Proposal' },
        negotiation: { tone: 'warning', label: 'Negotiation' },
        won: { tone: 'success', label: 'Won' },
        lost: { tone: 'danger', label: 'Lost' },
    },
    order: {
        pending: { tone: 'warning', label: 'Pending' },
        paid: { tone: 'info', label: 'Paid' },
        fulfilled: { tone: 'success', label: 'Fulfilled' },
        cancelled: { tone: 'muted', label: 'Cancelled' },
        refunded: { tone: 'danger', label: 'Refunded' },
    },
    activity: {
        note: { tone: 'neutral', label: 'Note' },
        call: { tone: 'info', label: 'Call' },
        email: { tone: 'info', label: 'Email' },
        meeting: { tone: 'brand', label: 'Meeting' },
        task: { tone: 'warning', label: 'Task' },
    },
};

function humanize(value: string): string {
    const spaced = value.replace(/_/g, ' ');

    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function resolveStatus(
    kind: StatusKind,
    value: string,
): StatusDefinition {
    return (
        statusMap[kind][value] ?? { tone: 'neutral', label: humanize(value) }
    );
}

export const toneBadgeVariant = {
    neutral: 'secondary',
    info: 'info',
    warning: 'warning',
    success: 'success',
    danger: 'destructive',
    muted: 'outline',
    brand: 'default',
} as const satisfies Record<StatusTone, string>;

/** Solid fill per tone — for dots and bars. */
export const toneBgClass: Record<StatusTone, string> = {
    neutral: 'bg-foreground/40',
    info: 'bg-info',
    warning: 'bg-warning',
    success: 'bg-success',
    danger: 'bg-destructive',
    muted: 'bg-muted-foreground/50',
    brand: 'bg-primary',
};
