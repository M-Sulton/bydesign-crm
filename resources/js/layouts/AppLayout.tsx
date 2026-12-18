import { useEffect, useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    IconCalendar,
    IconClients,
    IconClose,
    IconLeads,
    IconLogout,
    IconMenu,
    IconOverview,
    IconProjects,
    IconQuotes,
    IconSiteOps,
    IconTeam,
} from '@/components/Icons';
import { initials } from '@/lib/format';
import type { SharedProps } from '@/types/crm';

type NavItem = {
    label: string;
    href: string;
    icon: (props: { className?: string }) => ReactNode;
    adminOnly?: boolean;
};

const navItems: NavItem[] = [
    { label: 'Overview', href: '/dashboard', icon: IconOverview },
    { label: 'Leads & Enquiries', href: '/leads', icon: IconLeads },
    { label: 'Clients', href: '/clients', icon: IconClients },
    { label: 'Projects', href: '/projects', icon: IconProjects },
    { label: 'Site Ops & Workshop', href: '/site-ops', icon: IconSiteOps },
    { label: 'Quotations', href: '/quotations', icon: IconQuotes },
    { label: 'Follow-ups', href: '/activities', icon: IconCalendar },
    { label: 'Team & Roles', href: '/team', icon: IconTeam, adminOnly: true },
];

export default function AppLayout({
    title,
    subtitle,
    actions,
    children,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const page = usePage<SharedProps>();
    const { auth, brand, flash } = page.props;
    const currentUrl = page.url.split('?')[0] ?? '';
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const toastMessage = typeof flash?.toast === 'string' ? flash.toast : null;
    const [visibleToast, setVisibleToast] = useState<string | null>(toastMessage);

    useEffect(() => {
        if (!toastMessage) return;
        setVisibleToast(toastMessage);
        const timer = window.setTimeout(() => setVisibleToast(null), 4200);
        return () => window.clearTimeout(timer);
    }, [toastMessage]);

    const visibleNav = navItems.filter((item) => !item.adminOnly || auth.can.manageTeam);

    const isActive = (href: string) => {
        if (href === '/dashboard') return currentUrl === '/dashboard' || currentUrl === '/';
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    const sidebarContent = (
        <div className="flex h-full flex-col bg-charcoal text-[#edece8]">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
                <Link href="/dashboard" className="flex flex-col gap-1.5" onClick={() => setMobileNavOpen(false)}>
                    <img src={brand.logoUrl} alt="By Design Works" className="h-6 w-auto self-start object-contain" />
                    <span className="text-[11px] font-normal text-[#d4d6d8]">Studio CRM</span>
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="flex size-9 items-center justify-center rounded-[2px] text-[#d4d6d8] hover:bg-white/10 md:hidden cursor-pointer"
                    aria-label="Close navigation"
                >
                    <IconClose className="size-4" />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
                <ul className="flex flex-col gap-1">
                    {visibleNav.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className={`flex min-h-[42px] items-center gap-3 rounded-[2px] px-3 py-2 text-[13.5px] transition-[background-color,color] duration-150 ${
                                        active
                                            ? 'bg-charcoal-deep text-brass font-medium'
                                            : 'text-[#e0e1e2] hover:bg-white/8 hover:text-white'
                                    }`}
                                >
                                    <Icon className={`size-4 shrink-0 ${active ? 'text-brass' : 'text-[#bfc3c7]'}`} />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-7 border-t border-white/10 pt-4 px-3">
                    <Link
                        href="/enquire"
                        className="flex items-center justify-between text-[12.5px] text-[#cfd2d5] hover:text-brass transition-colors duration-150"
                    >
                        <span>Public enquiry form</span>
                    </Link>
                    <a
                        href={brand.website}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2.5 block text-[12px] text-[#b4b9be] hover:text-white transition-colors duration-150"
                    >
                        bydesignworks.com
                    </a>
                </div>
            </nav>

            <div className="border-t border-white/10 px-5 py-4">
                {auth.user && (
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brass text-[12px] font-semibold text-ink">
                                {initials(auth.user.name)}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-white">{auth.user.name}</p>
                                <p className="truncate text-[11.5px] text-[#c7cbd0]">{auth.user.role_label}</p>
                            </div>
                        </div>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex size-9 shrink-0 items-center justify-center rounded-[2px] text-[#cfd2d5] hover:bg-white/10 hover:text-white cursor-pointer"
                            title="Sign out"
                            aria-label="Sign out"
                        >
                            <IconLogout className="size-4" />
                        </Link>
                    </div>
                )}
                <p className="mt-3 text-[11px] text-[#aeb3b8]">{brand.license}</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-canvas text-ink">
            <Head title={`${title} | By Design Works CRM`} />

            <div className="no-print hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:block md:w-[244px]">
                {sidebarContent}
            </div>

            {mobileNavOpen && (
                <div
                    className="no-print fixed inset-0 z-50 flex md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu"
                >
                    <div className="fixed inset-0 bg-ink/45" onClick={() => setMobileNavOpen(false)} />
                    <div className="relative z-10 h-full w-[268px] max-w-[85vw]">{sidebarContent}</div>
                </div>
            )}

            <div className="md:pl-[244px]">
                <header className="no-print sticky top-0 z-20 border-b border-stone-line bg-surface/95">
                    <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileNavOpen(true)}
                                className="flex size-10 shrink-0 items-center justify-center rounded-[2px] border border-stone-line text-charcoal md:hidden cursor-pointer"
                                aria-label="Open menu"
                            >
                                <IconMenu className="size-5" />
                            </button>
                            <div className="min-w-0">
                                <h1 className="font-display text-[28px] sm:text-[32px] font-semibold leading-none tracking-[-0.015em] text-charcoal truncate">
                                    {title}
                                </h1>
                                {subtitle && <p className="mt-1.5 text-[13px] text-ink-muted truncate">{subtitle}</p>}
                            </div>
                        </div>
                        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
                    </div>
                </header>

                {visibleToast && (
                    <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm border border-charcoal bg-charcoal px-4 py-3 text-[13.5px] text-white shadow-[0_10px_28px_rgba(34,38,42,0.2)]">
                        <div className="flex items-start justify-between gap-4">
                            <span>{visibleToast}</span>
                            <button
                                type="button"
                                onClick={() => setVisibleToast(null)}
                                className="text-[#cfd2d5] hover:text-white cursor-pointer"
                                aria-label="Dismiss notification"
                            >
                                <IconClose className="size-3.5" />
                            </button>
                        </div>
                    </div>
                )}

                <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>
            </div>
        </div>
    );
}
