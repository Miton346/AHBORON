import { Link, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import Logo from '../Components/Logo';
import BottomNav from '../Components/BottomNav';
import CategorySidebar from '../Components/CategorySidebar';
import FloatingActions from '../Components/FloatingActions';
import PaymentIcons from '../Components/PaymentIcons';
import { Icon } from '../Components/StoreIcons';

const NAV = [
    { label: 'Men', href: '/products?category=men' },
    { label: 'Women', href: '/products?category=women' },
    { label: 'Lifestyle', href: '/products?category=lifestyle' },
    { label: 'New Arrivals', href: '/products?sort=new' },
];

const SERVICES = [
    { icon: 'truck', title: 'Fast delivery', text: 'Within 24 hours in Dhaka' },
    { icon: 'shield', title: 'Secure payment', text: 'Cash on delivery and mobile banking' },
    { icon: 'package', title: 'Easy returns', text: 'Within the return period' },
    { icon: 'headset', title: 'Customer support', text: '7 days a week' },
];

const FOOTER_GROUPS = [
    { title: 'Customer Service', links: [['Contact Us', '/contact'], ['FAQs', '/contact'], ['Track Order', '/account']] },
    { title: 'About AHBORON', links: [['About Us', '/about'], ['Return & Exchange', '/contact'], ['Privacy Policy', '/about']] },
];

export default function StoreLayout({ children }) {
    const { auth, shop, flash } = usePage().props;
    const [scroll, setScroll] = useState({ y: 0, up: false, progress: 0 });
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [email, setEmail] = useState('');
    const closeMenu = useCallback(() => setMenuOpen(false), []);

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

    const search = (e) => {
        e.preventDefault();
        if (query.trim()) router.get('/products', { q: query.trim() });
    };

    const subscribe = (e) => {
        e.preventDefault();
        window.location.href = `mailto:support@ahboron.com?subject=${encodeURIComponent('Newsletter signup')}&body=${encodeURIComponent(email)}`;
    };

    return (
        <div className="flex min-h-screen flex-col pb-16 md:pb-0">
            {shop.announcement
                ? <p className="bg-brown px-4 py-2 text-center text-xs font-medium tracking-wide text-white">{shop.announcement}</p>
                : <p className="bg-brown px-4 py-2 text-center text-xs font-medium tracking-wide text-white">Cash on Delivery available all over Bangladesh</p>}

            <BottomNav onCategories={() => setMenuOpen(true)} />
            <CategorySidebar open={menuOpen} onClose={closeMenu} user={auth.user} shop={shop} />

            <header className={`sticky top-0 z-40 border-b border-beige bg-white transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}>
                <div className="absolute left-0 top-0 h-0.5 bg-champagne" style={{ width: `${scroll.progress * 100}%` }} />

                {/* Mobile header: categories | logo | search, bag */}
                <div className="flex items-center justify-between px-4 py-3 md:hidden">
                    <button onClick={() => setMenuOpen(true)} aria-label="Open categories" className="flex h-10 w-10 items-center justify-center text-ink">
                        <Icon name="menu" className="h-6 w-6" />
                    </button>
                    <Logo className="h-12 w-auto" />
                    <div className="flex items-center">
                        <button onClick={() => setSearchOpen(!searchOpen)} aria-label="Search" className="flex h-10 w-10 items-center justify-center text-ink">
                            <Icon name="search" className="h-5 w-5" />
                        </button>
                        <Link href="/cart" aria-label="Shopping bag" className="relative flex h-10 w-10 items-center justify-center text-ink">
                            <Icon name="bag" className="h-5 w-5" />
                            {shop.cart_count > 0 && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-semibold text-white">{shop.cart_count}</span>
                            )}
                        </Link>
                    </div>
                </div>
                {searchOpen && (
                    <form onSubmit={search} className="px-4 pb-3 md:hidden">
                        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products"
                            className="w-full rounded-full border border-beige bg-surface px-4 py-2.5 text-sm focus:border-champagne focus:outline-none" />
                    </form>
                )}

                {/* Desktop header */}
                <div className="mx-auto hidden max-w-7xl items-center justify-between gap-6 px-6 py-4 md:flex">
                    <Logo className="h-14 w-auto" />
                    <nav className="flex gap-7">
                        {NAV.map((n) => (
                            <Link key={n.href} href={n.href} className="text-sm font-medium text-brown transition hover:text-champagne">{n.label}</Link>
                        ))}
                    </nav>
                    <div className="flex items-center gap-5">
                        <form onSubmit={search} className="relative">
                            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brown-soft" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products"
                                className="w-52 rounded-full border border-beige bg-surface py-2 pl-9 pr-4 text-sm transition focus:w-64 focus:border-champagne focus:outline-none" />
                        </form>
                        <Link href="/account" aria-label="Wishlist" className="text-ink transition hover:text-champagne"><Icon name="heart" className="h-5 w-5" /></Link>
                        <Link href={auth.user ? (auth.user.is_staff ? '/admin' : '/account') : '/login'} aria-label="Account" className="text-ink transition hover:text-champagne">
                            <Icon name="user" className="h-5 w-5" />
                        </Link>
                        <Link href="/cart" aria-label="Shopping bag" className="relative text-ink transition hover:text-champagne">
                            <Icon name="bag" className="h-5 w-5" />
                            {shop.cart_count > 0 && (
                                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-semibold text-white">{shop.cart_count}</span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {flash?.success && <div className="bg-cream px-4 py-2 text-center text-sm text-brown">{flash.success}</div>}
            {flash?.error && <div className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{flash.error}</div>}

            <main className="flex-1">{children}</main>

            <section className="border-y border-beige bg-surface">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
                    {SERVICES.map((s) => (
                        <div key={s.title} className="flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brown shadow-sm">
                                <Icon name={s.icon} className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-ink">{s.title}</p>
                                <p className="text-xs text-brown-soft">{s.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <FloatingActions showTop={scroll.up && scroll.y > 300} progress={scroll.progress} whatsapp={waNumber} />
            <PaymentIcons />

            <footer className="bg-brown px-4 pb-24 pt-12 text-white/85 md:pb-12">
                <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-4">
                    <div className="md:col-span-1">
                        <Logo variant="light" href="/" className="h-12 w-auto" />
                        <p className="mt-4 text-sm leading-relaxed text-white/70">Premium everyday fashion and lifestyle from Bangladesh. Soft styles, made with care.</p>
                        <div className="mt-5 flex gap-3">
                            {shop.facebook && <a href={shop.facebook} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:border-white">f</a>}
                            {shop.instagram && <a href={shop.instagram} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:border-white">ig</a>}
                            {shop.whatsapp && <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:border-white"><Icon name="phone" className="h-4 w-4" /></a>}
                        </div>
                    </div>

                    {FOOTER_GROUPS.map((g) => (
                        <FooterGroup key={g.title} title={g.title} links={g.links} />
                    ))}

                    <div>
                        <FooterHeading title="Contact & Newsletter" />
                        <div className="mt-3 space-y-2 text-sm">
                            {shop.phone && <p className="flex items-center gap-2"><Icon name="phone" className="h-4 w-4" /> {shop.phone}</p>}
                            <p className="flex items-center gap-2"><Icon name="mail" className="h-4 w-4" /> support@ahboron.com</p>
                            <p className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4" /> Sat–Thu, 9 AM – 8 PM</p>
                        </div>
                        <form onSubmit={subscribe} className="mt-4 flex gap-2">
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" required aria-label="Email for newsletter"
                                className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/50 focus:border-white focus:outline-none" />
                            <button className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-brown">Join</button>
                        </form>
                    </div>
                </div>
                <p className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-6 text-xs text-white/60">
                    © {new Date().getFullYear()} AHBORON. All rights reserved. Founder: Miton Roy.
                </p>
            </footer>
        </div>
    );
}

/** Collapsible on mobile, always open on desktop. */
function FooterGroup({ title, links }) {
    const [open, setOpen] = useState(false);
    return (
        <div>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
                className="flex w-full items-center justify-between md:pointer-events-none">
                <FooterHeading title={title} />
                <span className="text-white md:hidden">{open ? '−' : '+'}</span>
            </button>
            <ul className={`${open ? 'mt-3 block' : 'hidden'} space-y-2 text-sm md:mt-3 md:block`}>
                {links.map(([label, href]) => (
                    <li key={label}><Link href={href} className="transition hover:text-white hover:underline">{label}</Link></li>
                ))}
            </ul>
        </div>
    );
}

function FooterHeading({ title }) {
    return <p className="font-serif text-base text-white">{title}</p>;
}
