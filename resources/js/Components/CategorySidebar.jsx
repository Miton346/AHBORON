import { Link } from '@inertiajs/react';
import { useEffect } from 'react';
import Logo from './Logo';
import { Icon } from './StoreIcons';

export const SHOP_CATEGORIES = [
    { label: 'Men', href: '/products?category=men', icon: 'user' },
    { label: 'Women', href: '/products?category=women', icon: 'user' },
    { label: 'Shirts', href: '/products?category=shirts', icon: 'layers' },
    { label: 'T-Shirts', href: '/products?category=t-shirts', icon: 'tag' },
    { label: 'Panjabi', href: '/products?category=panjabi', icon: 'layers' },
    { label: 'Hoodies', href: '/products?category=hoodies', icon: 'layers' },
    { label: 'Dresses', href: '/products?category=dresses', icon: 'tag' },
    { label: 'Hijab', href: '/products?category=hijab', icon: 'tag' },
    { label: 'Bags', href: '/products?category=bags', icon: 'bag' },
    { label: 'Shoes', href: '/products?category=shoes', icon: 'package' },
    { label: 'Accessories', href: '/products?category=accessories', icon: 'sparkles' },
    { label: 'Lifestyle', href: '/products?category=lifestyle', icon: 'heart' },
    { label: 'New Arrivals', href: '/products?sort=new', icon: 'sparkles' },
    { label: 'Sale', href: '/products?sale=1', icon: 'percent' },
];

const QUICK = [
    { label: 'All Products', href: '/products', icon: 'grid' },
    { label: 'Best Sellers', href: '/products?sort=best', icon: 'tag' },
    { label: 'New Arrivals', href: '/products?sort=new', icon: 'sparkles' },
    { label: 'Wishlist', href: '/account', icon: 'heart' },
    { label: 'Track Your Order', href: '/account', icon: 'truck' },
    { label: 'FAQs', href: '/contact', icon: 'clock' },
    { label: 'Contact Us', href: '/contact', icon: 'headset' },
];

export default function CategorySidebar({ open, onClose, user, shop }) {
    // Lock background scroll and close on Escape while open.
    useEffect(() => {
        if (!open) return undefined;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [open, onClose]);

    return (
        <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
            <div onClick={onClose}
                className={`absolute inset-0 bg-brown-dark/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
            <aside role="dialog" aria-label="Shop categories"
                className={`absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between border-b border-beige px-5 py-4">
                    <Logo href="/" className="h-12 w-auto" />
                    <button onClick={onClose} aria-label="Close menu" className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-cream">
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain pb-8">
                    <div className="mx-5 mt-5 rounded-2xl bg-cream p-4">
                        <p className="text-xs text-brown-soft">Welcome</p>
                        {user ? (
                            <p className="font-serif text-lg text-brown">Hello, {user.name.split(' ')[0]}</p>
                        ) : (
                            <p className="font-serif text-lg text-brown">Welcome to AHBORON</p>
                        )}
                        <Link href={user ? '/account' : '/login'} onClick={onClose}
                            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-champagne">
                            {user ? 'My account' : 'Sign in or register'} <Icon name="arrowRight" className="h-4 w-4" />
                        </Link>
                    </div>

                    <p className="mx-5 mt-6 text-xs font-semibold uppercase tracking-widest text-brown-soft">Shop categories</p>
                    <ul className="mt-2">
                        {SHOP_CATEGORIES.map((c) => (
                            <li key={c.label}>
                                <Link href={c.href} onClick={onClose}
                                    className="group flex items-center gap-4 px-5 py-3 text-sm text-ink transition hover:bg-surface hover:text-champagne">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-brown">
                                        <Icon name={c.icon} className="h-4 w-4" />
                                    </span>
                                    <span className="flex-1 font-medium">{c.label}</span>
                                    <Icon name="chevron" className="h-4 w-4 text-brown-soft transition group-hover:translate-x-0.5" />
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <p className="mx-5 mt-6 text-xs font-semibold uppercase tracking-widest text-brown-soft">Quick links</p>
                    <ul className="mt-2">
                        {QUICK.map((q) => (
                            <li key={q.label}>
                                <Link href={q.href} onClick={onClose}
                                    className="flex items-center gap-4 px-5 py-2.5 text-sm text-ink transition hover:text-champagne">
                                    <Icon name={q.icon} className="h-4 w-4 text-brown" />
                                    {q.label}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="mx-5 mt-6 rounded-2xl border border-beige p-4">
                        <p className="font-semibold text-brown">Need help?</p>
                        <div className="mt-2 space-y-2 text-sm text-brown-soft">
                            {shop.phone && (
                                <a href={`tel:${shop.phone}`} className="flex items-center gap-2 hover:text-champagne">
                                    <Icon name="phone" className="h-4 w-4" /> {shop.phone}
                                </a>
                            )}
                            <a href="mailto:support@ahboron.com" className="flex items-center gap-2 hover:text-champagne">
                                <Icon name="mail" className="h-4 w-4" /> support@ahboron.com
                            </a>
                            <p className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4" /> Sat–Thu, 9 AM – 8 PM</p>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
}
