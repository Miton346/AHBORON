import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Logo from '../Components/Logo';

// Modules marked `live` have working screens. The rest are listed so nothing is silently missing.
const MODULES = [
    { label: 'ড্যাশবোর্ড', href: '/admin', live: true },
    { label: 'পণ্য', href: '/admin/products', live: true },
    { label: 'ক্যাটাগরি', href: '/admin/categories', live: true },
    { label: 'ব্র্যান্ড', href: '/admin/brands', live: true },
    { label: 'সরবরাহকারী', href: '/admin/suppliers', live: true },
    { label: 'ক্রয় ব্যবস্থাপনা', href: '/admin/purchases', live: true },
    { label: 'ইনভেন্টরি', href: '/admin/inventory', live: true },
    { label: 'অর্ডার', href: '/admin/orders', live: true },
        { label: 'গ্রাহক', href: '/admin/customers', live: true },
    { label: 'পেমেন্ট', href: '/admin/payments', live: true },
    { label: 'ডেলিভারি', href: '/admin/delivery', live: true },
    { label: 'কুপন', href: '/admin/coupons', live: true },
    { label: 'রিভিউ', href: '/admin/reviews', live: false, phase: 8 },
    { label: 'রিপোর্ট', href: '/admin/reports', live: true },
    { label: 'ওয়েবসাইট সেটিংস', href: '/admin/settings', live: true },
    { label: 'ব্যানার', href: '/admin/banners', live: true },
    { label: 'হোমপেজ বিল্ডার', href: '/admin/homepage', live: true },
    { label: 'স্টাফ', href: '/admin/staff', live: true },
    { label: 'রোল ও পারমিশন', href: '/admin/roles', live: true },
    { label: 'সেটিংস', href: '/admin/settings', live: true },
    { label: 'অ্যাক্টিভিটি লগ', href: '/admin/activity', live: true },
    { label: 'ব্যাকআপ', href: '/admin/backups', live: false, phase: 9 },
];

export default function AdminLayout({ title, children }) {
    const { auth, flash } = usePage().props;
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="flex min-h-screen bg-cream/40">
            <aside className={`${collapsed ? 'w-16' : 'w-64'} hidden shrink-0 flex-col border-r border-beige bg-white transition-all md:flex`}>
                <div className="flex items-center justify-between border-b border-beige px-4 py-4">
                    {!collapsed && <Logo href="/admin" className="h-9 w-auto" />}
                    <button onClick={() => setCollapsed(!collapsed)} className="text-xs text-brown-soft" aria-label="সাইডবার">{collapsed ? '»' : '«'}</button>
                </div>
                <nav className="flex-1 overflow-y-auto py-3">
                    {MODULES.map((m) => (
                        <Link
                            key={m.label}
                            href={m.live ? m.href : '#'}
                            onClick={(e) => { if (!m.live) e.preventDefault(); }}
                            className={`flex items-center justify-between px-4 py-2 text-sm ${m.live ? 'text-brown hover:bg-cream' : 'cursor-not-allowed text-brown-soft/60'}`}
                            title={m.live ? '' : `Phase ${m.phase}-এ আসছে`}
                        >
                            {!collapsed && <span>{m.label}</span>}
                            {!collapsed && !m.live && <span className="text-[10px]">P{m.phase}</span>}
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center justify-between border-b border-beige bg-white px-4 py-3 md:px-8">
                    <div className="flex items-center gap-3">
                        <Logo href="/admin" className="h-8 w-auto md:hidden" />
                        <h1 className="text-lg text-brown">{title}</h1>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <Link href="/" className="text-brown-soft">স্টোর দেখুন</Link>
                        <span className="text-brown">{auth.user?.name}</span>
                        <Link href="/logout" method="post" as="button" className="text-brown-soft">লগআউট</Link>
                    </div>
                </header>

                {flash?.success && <div className="bg-cream px-4 py-2 text-sm text-brown">{flash.success}</div>}
                {flash?.error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{flash.error}</div>}

                <main className="flex-1 p-4 md:p-8">{children}</main>
            </div>
        </div>
    );
}
