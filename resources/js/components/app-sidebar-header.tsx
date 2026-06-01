import { router, usePage } from '@inertiajs/react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    return (
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4"
            style={{ background: 'transparent' }}
        >
            {/* Left: trigger + breadcrumbs */}
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            {/* Right: user avatar dropdown */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        className="flex items-center gap-2 rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#994d47] transition-transform hover:scale-105"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                    >
                        <Avatar className="size-8 overflow-hidden rounded-full shadow-sm">
                            <AvatarImage
                                src={auth.user.avatar}
                                alt={auth.user.name}
                            />
                            <AvatarFallback
                                className="rounded-full text-xs font-semibold"
                                style={{ background: 'linear-gradient(135deg, #994d47, #66281f)', color: '#fefcfb' }}
                            >
                                {getInitials(auth.user.name)}
                            </AvatarFallback>
                        </Avatar>
                        <span
                            className="hidden sm:block text-sm font-medium max-w-[120px] truncate"
                            style={{ color: '#350616' }}
                        >
                            {auth.user.name}
                        </span>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" side="bottom">
                    <UserMenuContent user={auth.user} />
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    );
}
