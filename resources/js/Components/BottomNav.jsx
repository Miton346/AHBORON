import { Link, usePage } from '@inertiajs/react';

const ITEMS = [
    ['Home', '/', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
    ['Shop', '/products', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
    ['Cart', '/cart', 'M5 8h14l-1 12H6zM9 9V6a3 3 0 0 1 6 0v3'],
    ['Account', '/account', 'M12 4a4 4 0 1 0 .1 0zM4 21c0-10 16-10 16 0'],
];

export default function BottomNav() {
    const { url } = usePage();
    const path = url.split('?')[0];

    return (
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 rounded-t-2xl border-t border-beige bg-white pb-[env(safe-area-inset-bottom)] shadow-lg md:hidden">
            {ITEMS.map(([label, href, d]) => (
                <Link key={label} href={href} className={`flex flex-col items-center gap-1 py-2 text-xs ${path === href ? 'font-bold text-brown' : 'text-brown-soft'}`}>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d={d} /></svg>
                    {label}
                </Link>
            ))}
        </nav>
    );
}
