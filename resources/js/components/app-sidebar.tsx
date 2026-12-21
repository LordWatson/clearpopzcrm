import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { chapters } from '@/lib/chapters';
import type { NavItem } from '@/types';

const toItem = ({
    title,
    href,
    icon,
    number,
}: (typeof chapters)[number]): NavItem => ({
    title,
    href,
    icon,
    number,
});

const groups = [
    {
        label: 'CRM',
        items: chapters.filter((c) => c.key !== 'settings').map(toItem),
    },
    {
        label: 'Account',
        items: chapters.filter((c) => c.key === 'settings').map(toItem),
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="px-3 pt-4 pb-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent active:bg-transparent"
                        >
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-3 overflow-x-hidden pt-1">
                {groups.map((group) => (
                    <NavMain
                        key={group.label}
                        items={group.items}
                        label={group.label}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter className="gap-3 p-3">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
