import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Logo from '../Components/Logo';
import BottomNav from '../Components/BottomNav';
import FloatingActions from '../Components/FloatingActions';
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
    const [scroll, setScroll] = useState({ y: 0, up: false, progress: 0 });
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last) < 8) return;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            setScroll({ y, up: y < last, progress: max > 0 ? Math.min(y / max, 1) : 0 });
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const hidden = scroll.y > 120 && !scroll.up;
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
            <header className={`sticky top-0 z-40 border-b border-beige bg-white/85 backdrop-blur transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}>
                <div className="absolute left-0 top-0 h-0.5 bg-champagne-dark" style={{ width: `${scroll.progress * 100}%` }} />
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

            <FloatingActions showTop={scroll.up && scroll.y > 300} progress={scroll.progress} whatsapp={waNumber} />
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
                    Soft styles for every day. Made with care for Bangladesh.<br />support@ahboron.com · Sat–Thu, 9 AM – 8 PM · Founder: Miton Roy<br />© {new Date().getFullYear()} Ahboron. All rights reserved.
                </p>
            </footer>
        </div>
    );
}
