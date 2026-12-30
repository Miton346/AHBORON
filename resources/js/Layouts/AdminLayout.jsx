import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const GROUPS = [
    ['Overview', [['Dashboard', '', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'], ['Reports', 'reports', 'M4 18l6-6 4 4 6-8M15 8h5v5'], ['Inbox', 'inbox', 'M4 5h16v14H4zM4 7l8 6 8-6']]],
    ['Sales', [['Orders', 'orders', 'M3 4h3l2 11h10l2-8H7M9 20h.1M17 20h.1'], ['Customers', 'customers', 'M9 4a4 4 0 1 0 .1 0zM2 20c0-9 14-9 14 0M17 5a3 3 0 0 1 0 6M22 20c0-4-2-6-5-6'], ['Payments', 'payments', 'M3 6h18v12H3zM3 10h18'], ['Coupons', 'coupons', 'M5 19L19 5M7 7h.1M17 17h.1'], ['Delivery', 'delivery', 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19h.1M17 19h.1']]],
    ['Catalog', [['Products', 'products', 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10'], ['Categories', 'categories', 'M3 6h7l2 2h9v11H3z'], ['Brands', 'brands', 'M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z'], ['Inventory', 'inventory', 'M4 4h16v5H4zM5 9v11h14V9M10 13h4'], ['Suppliers', 'suppliers', 'M4 21V8l8-5 8 5v13M9 21v-6h6v6'], ['Purchases', 'purchases', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6']]],
    ['Content', [['Homepage', 'homepage', 'M4 4h16v16H4zM4 10h16M10 10v10'], ['Banners', 'banners', 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6']]],
    ['System', [['Settings', 'settings', 'M4 7h10M18 7h2M16 5v4M4 17h2M10 17h10M8 15v4'], ['Staff', 'staff', 'M12 4a4 4 0 1 0 .1 0zM4 21c0-10 16-10 16 0'], ['Roles', 'roles', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'], ['Activity log', 'activity', 'M3 12h4l3-8 4 16 3-8h4']]],
];

export default function AdminLayout({ title, children }) {
    const { auth, flash } = usePage().props;
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const path = url.split('?')[0].replace(/\/$/, '');

    return (
        <div className="flex min-h-screen bg-slate-50">
            {open && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
            <aside className={`fixed inset-y-0 left-0 z-50 w-60 overflow-y-auto border-r border-beige bg-white transition-transform md:static md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-center border-b border-beige bg-white px-5 py-4"><img src="/assets/images/logo-premium.png" alt="AHBORON" className="h-12 w-auto object-contain" /></div>
                <nav className="px-3 py-2">
                    {GROUPS.map(([group, items]) => (
                        <div key={group}>
                            <p className="px-2 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group}</p>
                            {items.map(([label, slug, d]) => {
                                const href = slug ? `/admin/${slug}` : '/admin';
                                const active = slug ? path.startsWith(href) : path === href;

                                return (
                                    <Link key={label} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${active ? 'bg-cream font-semibold text-champagne-dark' : 'text-slate-700 hover:bg-cream'}`}>
                                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
                                        {label}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center justify-between gap-3 border-b border-beige bg-white px-4 py-3 md:px-8">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setOpen(true)} className="rounded-lg border border-beige px-2.5 py-1 md:hidden" aria-label="Menu">☰</button>
                        <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <Link href="/" className="rounded-full bg-cream px-3 py-1 text-champagne-dark">View store</Link>
                        <span className="hidden text-slate-700 sm:inline">{auth.user?.name}</span>
                        <Link href="/logout" method="post" as="button" className="text-slate-500">Logout</Link>
                    </div>
                </header>

                {flash?.success && <div className="bg-cream px-4 py-2 text-sm text-brown">{flash.success}</div>}
                {flash?.error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{flash.error}</div>}

                <main className="min-w-0 flex-1 overflow-x-auto p-4 md:p-8">{children}</main>
            </div>
        </div>
    );
}
