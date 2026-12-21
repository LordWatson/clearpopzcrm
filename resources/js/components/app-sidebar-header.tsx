import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

const dateStamp = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
});

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:rounded-t-2xl md:px-6">
            <SidebarTrigger className="-ml-1.5 rounded-full text-muted-foreground hover:text-foreground" />
            <span aria-hidden className="h-4 w-px bg-border" />
            <div className="min-w-0">
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <span className="eyebrow ml-auto hidden text-muted-foreground sm:inline">
                {dateStamp.format(new Date())}
            </span>
        </header>
    );
}
