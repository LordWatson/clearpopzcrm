import type { LucideIcon } from 'lucide-react';
import {
    Building2,
    CheckSquare,
    Handshake,
    LayoutGrid,
    Settings2,
    ShoppingBag,
    UsersRound,
} from 'lucide-react';

/**
 * Every module is a numbered chapter (the Alima "Contents page" pattern). The sidebar and
 * `PageHeader`'s running head both read from this one map, so numbering never drifts.
 * Swatches are decorative chapter identity only — status colours live in `lib/status.ts`.
 */
export type Chapter = {
    key: string;
    number: string;
    title: string;
    icon: LucideIcon;
    swatch: string;
    /** URL prefix that belongs to this chapter. */
    href: string;
};

export const chapters: Chapter[] = [
    {
        key: 'overview',
        number: '01',
        title: 'Overview',
        icon: LayoutGrid,
        swatch: 'bg-lime',
        href: '/dashboard',
    },
    {
        key: 'contacts',
        number: '02',
        title: 'Contacts',
        icon: UsersRound,
        swatch: 'bg-lilac',
        href: '/contacts',
    },
    {
        key: 'companies',
        number: '03',
        title: 'Companies',
        icon: Building2,
        swatch: 'bg-electric',
        href: '/companies',
    },
    {
        key: 'deals',
        number: '04',
        title: 'Deals',
        icon: Handshake,
        // Teal on Ink is too low-contrast, so dark mode adds a cream ring.
        swatch: 'bg-teal dark:ring-1 dark:ring-inset dark:ring-cream/50',
        href: '/deals',
    },
    {
        key: 'orders',
        number: '05',
        title: 'Orders',
        icon: ShoppingBag,
        swatch: 'bg-signal',
        href: '/orders',
    },
    {
        key: 'tasks',
        number: '06',
        title: 'Tasks',
        icon: CheckSquare,
        swatch: 'bg-ink dark:bg-cream',
        href: '/tasks',
    },
    {
        key: 'settings',
        number: '07',
        title: 'Settings',
        icon: Settings2,
        swatch: 'bg-cream ring-1 ring-inset ring-foreground/25',
        href: '/settings',
    },
];

export function chapterForPath(path: string): Chapter | null {
    const pathname = path.split('?')[0];

    return (
        chapters.find(
            (chapter) =>
                pathname === chapter.href ||
                pathname.startsWith(`${chapter.href}/`),
        ) ?? null
    );
}
