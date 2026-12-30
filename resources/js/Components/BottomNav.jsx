import { Link, usePage } from '@inertiajs/react';
import { Icon } from './StoreIcons';

const tabClass = (active) =>
    `flex flex-col items-center gap-1 py-2 text-[11px] transition ${active ? 'font-semibold text-brown' : 'text-brown-soft'}`;

/** Fixed mobile bottom bar: Home, Categories, Cart, Account. */
export default function BottomNav({ onCategories }) {
    const { url } = usePage();
    const { shop } = usePage().props;
    const path = url.split('?')[0];

    return (
        <nav aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-beige bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(41,37,43,0.06)] backdrop-blur md:hidden">
            <Link href="/" className={tabClass(path === '/')}>
                <Icon name="home" className="h-5 w-5" />Home
            </Link>
            <button type="button" onClick={onCategories} className={tabClass(false)}>
                <Icon name="grid" className="h-5 w-5" />Categories
            </button>
            <Link href="/cart" className={`${tabClass(path === '/cart')} relative`}>
                <span className="relative">
                    <Icon name="bag" className="h-5 w-5" />
                    {shop.cart_count > 0 && (
                        <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-semibold text-white">
                            {shop.cart_count}
                        </span>
                    )}
                </span>
                Cart
            </Link>
            <Link href="/account" className={tabClass(path === '/account')}>
                <Icon name="user" className="h-5 w-5" />Account
            </Link>
        </nav>
    );
}
