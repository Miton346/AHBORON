import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Logo from '../Components/Logo';
import BottomNav from '../Components/BottomNav';
import PaymentIcons from '../Components/PaymentIcons';

const NAV = [
    { label: 'Men', href: '/products?category=men' },
    { label: 'Women', href: '/products?category=women' },
    { label: 'Lifestyle', href: '/products?category=lifestyle' },
    { label: 'New Arrivals', href: '/products?sort=new' },
];

const SERVICES = [
    { title: 'Fast delivery', text: 'Within 24 hours in Dhaka' },
    { title: 'Secure payment', text: 'Cash on delivery and mobile banking' },
    { title: 'Easy returns', text: 'Within the return period' },
    { title: 'Customer support', text: '7 days a week' },
];

export default function StoreLayout({ children }) {
    const { auth, shop, flash } = usePage().props;
    const waNumber = (shop.whatsapp || '').replace(/^\+?/, '').replace(/^0/, '880');
    const [query, setQuery] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    const search = (e) => {
        e.preventDefault();
        if (query.trim()) router.get('/products', { q: query.trim() });
    };

    return (
        <div className="flex min-h-screen flex-col pb-16 md:pb-0">
            <p className="bg-brown px-4 py-2 text-center text-xs font-semibold text-ivory">Cash on Delivery available all over Bangladesh</p>
            <BottomNav />
            <header className="sticky top-0 z-40 border-b border-beige bg-ivory/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
                    <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
                        <span className="block h-0.5 w-6 bg-brown" />
                        <span className="mt-1.5 block h-0.5 w-6 bg-brown" />
                    </button>

                    <Logo className="h-9 w-auto md:h-11" />

                    <nav className="hidden gap-8 md:flex">
                        {NAV.map((n) => (
                            <Link key={n.href} href={n.href} className="text-sm text-brown hover:text-champagne-dark">{n.label}</Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        <form onSubmit={search} className="hidden lg:block">
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search products"
                                className="w-56 rounded-full border border-beige bg-white px-4 py-1.5 text-sm focus:border-champagne focus:outline-none"
                            />
                        </form>
                        <Link href={auth.user ? (auth.user.is_staff ? '/admin' : '/') : '/login'} className="text-sm text-brown">
                            {auth.user ? auth.user.name.split(' ')[0] : 'Login'}
                        </Link>
                        <Link href="/cart" className="relative text-sm text-brown">
                            Cart
                            {shop.cart_count > 0 && (
                                <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] text-white">
                                    {shop.cart_count}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>

                {menuOpen && (
                    <nav className="border-t border-beige px-4 py-3 md:hidden">
                        {NAV.map((n) => (
                            <Link key={n.href} href={n.href} className="block py-2 text-brown">{n.label}</Link>
                        ))}
                    </nav>
                )}
            </header>

            {shop.announcement && <div className="bg-brown px-4 py-2 text-center text-xs text-ivory">{shop.announcement}</div>}
            {flash?.success && <div className="bg-cream px-4 py-2 text-center text-sm text-brown">{flash.success}</div>}
            {flash?.error && <div className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{flash.error}</div>}

            <main className="flex-1">{children}</main>

            <div className="border-y border-beige bg-cream">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 md:grid-cols-4">
                    {SERVICES.map((s) => (
                        <div key={s.title} className="text-center">
                            <p className="text-sm font-semibold text-brown">{s.title}</p>
                            <p className="text-xs text-brown-soft">{s.text}</p>
                        </div>
                    ))}
                </div>
            </div>

            {waNumber && (
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer"
                    className="fixed bottom-5 right-5 z-50 bg-brown px-4 py-3 text-xs text-ivory shadow-lg">
                    Chat on WhatsApp
                </a>
            )}

            <PaymentIcons />

            <footer className="bg-brown px-4 py-12 text-beige">
                <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
                    <div>
                        <Logo variant="light" href="/" className="h-10 w-auto" />
                        <p className="mt-3 text-sm text-beige/80">A premium fashion and lifestyle brand from Bangladesh.</p>
                    </div>
                    <div className="text-sm">
                        <p className="mb-3 font-semibold text-champagne">Help</p>
                        <Link href="/contact" className="block py-1">Contact</Link>
                        <Link href="/about" className="block py-1">About us</Link>
                    </div>
                    <div className="text-sm">
                        <p className="mb-3 font-semibold text-champagne">Contact</p>
                        {shop.phone && <p>{shop.phone}</p>}
                        {!shop.phone && <p>Add from admin settings</p>}
                    </div>
                </div>
                <p className="mx-auto mt-10 max-w-7xl border-t border-beige/20 pt-6 text-xs text-beige/60">
                    © {new Date().getFullYear()} AHBORON. All rights reserved.
                </p>
            </footer>
        </div>
    );
}
