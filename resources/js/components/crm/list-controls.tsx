import { router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';

type FilterValue = string | number | null | undefined;

/** Reloads a list page with merged query filters; empty values drop out of the URL. */
export function useListFilters<F extends Record<string, FilterValue>>(
    url: string,
    filters: F,
) {
    return (next: Partial<F> & { page?: number }) => {
        const data = Object.fromEntries(
            Object.entries({ ...filters, ...next }).filter(
                ([, value]) =>
                    value !== null && value !== '' && value !== undefined,
            ),
        ) as Record<string, string | number>;

        router.get(url, data, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };
}

/** Formats money in the CRM's currency (or an order's own, when passed). */
export function useMoney() {
    const { currency } = usePage().props;

    return (amount: number | string | null | undefined, code?: string) =>
        formatCurrency(amount ?? 0, code ?? currency);
}

export function FilterTabs({
    tabs,
    value,
    onChange,
    label,
}: {
    tabs: { value: string | null; label: string; count?: number }[];
    value: string | null;
    onChange: (value: string | null) => void;
    label: string;
}) {
    return (
        <div
            role="tablist"
            aria-label={label}
            className="inline-flex w-fit max-w-full shrink-0 gap-1 overflow-x-auto rounded-full border bg-muted p-1"
        >
            {tabs.map((tab) => {
                const active = value === tab.value;

                return (
                    <button
                        key={tab.label}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(tab.value)}
                        className={cn(
                            'shrink-0 rounded-full px-3.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
                            active
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {tab.label}
                        {tab.count !== undefined && (
                            <span className="ml-1.5 font-mono text-[11px] tabular-nums opacity-70">
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export function SearchBox({
    initial,
    onSearch,
    placeholder,
    label,
}: {
    initial: string | null;
    onSearch: (value: string | null) => void;
    placeholder: string;
    label: string;
}) {
    const [search, setSearch] = useState(initial ?? '');

    const submit = (event: FormEvent) => {
        event.preventDefault();
        onSearch(search.trim() || null);
    };

    return (
        <form onSubmit={submit} className="relative" role="search">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                aria-label={label}
                placeholder={placeholder}
                className="w-full pl-9 sm:w-64"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />
        </form>
    );
}
