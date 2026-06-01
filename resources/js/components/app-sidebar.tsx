import { usePage } from '@inertiajs/react';
import { LayoutGrid, ShoppingBag, ClipboardList, Ticket, Star, Users, Receipt, CreditCard } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

function SidebarHoverWrapper({ children }: { children: React.ReactNode }) {
    const { setOpen, isMobile } = useSidebar();
    return (
        <div
            onMouseEnter={() => { if (!isMobile) setOpen(true); }}
            onMouseLeave={() => { if (!isMobile) setOpen(false); }}
            style={{ display: 'contents' }}
        >
            {children}
        </div>
    );
}

export function AppSidebar() {
    const page = usePage();
    const props = page.props as any;
    const dashboardUrl = props.currentTeam
        ? dashboard(props.currentTeam.slug)
        : '/';

    const user = props.auth?.user as any;
    const roles = user?.roles || [];

    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboardUrl, icon: LayoutGrid },
    ];

    if (roles.includes('admin')) {
        mainNavItems.push(
            { title: 'Kelola Produk',     href: '/products',               icon: ShoppingBag  },
            { title: 'Kelola Pesanan',    href: '/orders',                 icon: Receipt      },
            { title: 'Log Mutasi Stok',   href: '/stock/movements',        icon: ClipboardList},
            { title: 'Stock Opname',      href: '/stock/opnames',          icon: ClipboardList},
            { title: 'Kelola Kupon',      href: '/coupons',                icon: Ticket       },
            { title: 'Ulasan & Kritik',   href: '/reviews',                icon: Star         },
            { title: 'Metode Pembayaran', href: '/admin/payment-channels', icon: CreditCard   },
        );
    } else if (roles.includes('owner')) {
        mainNavItems.push(
            { title: 'Daftar Produk',     href: '/products',               icon: ShoppingBag  },
            { title: 'Daftar Pesanan',    href: '/orders',                 icon: Receipt      },
            { title: 'Log Mutasi Stok',   href: '/stock/movements',        icon: ClipboardList},
            { title: 'Stock Opname',      href: '/stock/opnames',          icon: ClipboardList},
            { title: 'Daftar Kupon',      href: '/coupons',                icon: Ticket       },
            { title: 'Ulasan & Kritik',   href: '/reviews',                icon: Star         },
            { title: 'Metode Pembayaran', href: '/admin/payment-channels', icon: CreditCard   },
        );
    } else {
        mainNavItems.push(
            { title: 'Belanja Sekarang',      href: '/',               icon: ShoppingBag },
            { title: 'Pesanan Saya',          href: '/orders',         icon: Receipt     },
            { title: 'Kupon Promo',           href: '/coupons',        icon: Ticket      },
            { title: 'Kritik & Saran',        href: '/reviews/create', icon: Star        },
            { title: 'Keanggotaan (Member)',  href: '/membership',     icon: Users       },
        );
    }

    return (
        <>
            <style>{`
                @keyframes kkb-sidebar-drift {
                    0%   { background-position: 0% 50%; }
                    50%  { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }

                /* ── Floating rounded sidebar ── */
                [data-slot="sidebar"] {
                    background: linear-gradient(
                        170deg,
                        #fefcfb 0%,
                        #faf7f4 25%,
                        #f6f1ec 50%,
                        #faf7f4 75%,
                        #fefcfb 100%
                    ) !important;
                    background-size: 400% 400% !important;
                    animation: kkb-sidebar-drift 16s ease infinite !important;
                    border: 0.5px solid #e2dbd4 !important;
                    border-radius: 16px !important;
                    box-shadow: 0 4px 24px rgba(53,6,22,0.08) !important;
                    margin: 10px 0 10px 10px !important;
                    height: calc(100vh - 20px) !important;
                    transition: width 0.35s cubic-bezier(.4,0,.2,1) !important;
                    overflow: hidden !important;
                }

                /* Wrapper transparent, no gaps */
                [data-slot="sidebar-wrapper"] {
                    gap: 0 !important;
                    background: transparent !important;
                    border: none !important;
                    padding: 0 !important;
                    align-items: flex-start !important;
                }
                [data-slot="sidebar-inset"] {
                    background: transparent !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    min-height: 100vh !important;
                    flex: 1 !important;
                }
                [data-slot="sidebar-gap"] {
                    display: none !important;
                }

                /* ── Sections ── */
                [data-slot="sidebar-header"],
                [data-slot="sidebar-footer"],
                [data-slot="sidebar-content"] {
                    background: transparent !important;
                }

                /* ── Nav items ── */
                [data-slot="sidebar"] [data-slot="sidebar-menu-button"] {
                    color: #350616 !important;
                    border-radius: 10px !important;
                    font-weight: 500 !important;
                    transition: background 0.15s, color 0.15s !important;
                }
                [data-slot="sidebar"] [data-slot="sidebar-menu-button"]:hover {
                    background: rgba(53,6,22,.07) !important;
                    color: #350616 !important;
                }
                [data-slot="sidebar"] [data-slot="sidebar-menu-button"][data-active="true"] {
                    background: linear-gradient(135deg, rgba(102,40,31,.13), rgba(153,77,71,.10)) !important;
                    color: #350616 !important;
                    border-left: 3px solid #994d47 !important;
                    font-weight: 600 !important;
                }

                /* ── Text & icons ── */
                [data-slot="sidebar"] button[data-slot="sidebar-menu-button"] span {
                    color: #350616 !important;
                }
                [data-slot="sidebar"] svg {
                    color: #66281f !important;
                    opacity: 0.8;
                }
                [data-slot="sidebar-menu-button"][data-active="true"] svg {
                    color: #994d47 !important;
                    opacity: 1 !important;
                }

                /* ── Group label ── */
                [data-slot="sidebar"] [data-slot="sidebar-group-label"] {
                    color: #9d8361 !important;
                    font-weight: 600 !important;
                    letter-spacing: 0.06em !important;
                    font-size: 10px !important;
                }

                /* ── Smooth collapse ── */
                [data-slot="sidebar-wrapper"],
                [data-slot="sidebar-inner"] {
                    transition: width 0.35s cubic-bezier(.4,0,.2,1) !important;
                }
            `}</style>

            <SidebarHoverWrapper>
                <Sidebar collapsible="icon" variant="sidebar">
                    <SidebarHeader>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton size="lg" asChild={false} className="hover:bg-transparent! active:bg-transparent!">
                                    <AppLogo />
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarHeader>

                    <SidebarContent>
                        <NavMain items={mainNavItems} />
                    </SidebarContent>

                    <SidebarFooter>
                        <NavFooter items={[]} className="mt-auto" />
                    </SidebarFooter>
                </Sidebar>
            </SidebarHoverWrapper>
        </>
    );
}
