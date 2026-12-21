import AppLogoIcon from '@/components/app-logo-icon';

/** Sidebar lock-up: cream on teal; collapses to the mark alone. */
export default function AppLogo() {
    return (
        <>
            <AppLogoIcon className="size-8 shrink-0 text-sidebar-primary" />
            <div className="grid flex-1 text-left leading-none text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
                <span className="truncate font-display text-[19px]">
                    ClearPopz
                </span>
                <span className="eyebrow mt-1 opacity-65">CRM</span>
            </div>
        </>
    );
}
