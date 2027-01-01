import { Link } from '@inertiajs/react';
import { useState } from 'react';
import Price from './Price';
import ProductImage from './ProductImage';
import { Icon } from './StoreIcons';
import Reveal from './Reveal';

export default function ProductCard({ product, delay = 0 }) {
    const [liked, setLiked] = useState(() => {
        try { return localStorage.getItem(`wish:${product.id}`) === '1'; } catch { return false; }
    });
    const toggle = (e) => {
        e.preventDefault();
        setLiked(!liked);
        try { localStorage.setItem(`wish:${product.id}`, liked ? '0' : '1'); } catch { /* storage unavailable */ }
    };
    const price = Number(product.price);
    const regular = Number(product.regular_price);
    const off = regular > price ? Math.round((1 - price / regular) * 100) : 0;

    return (
        <Reveal delay={delay}>
        <Link href={`/products/${product.slug}`} className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-beige bg-white">
            {off > 0 && (
                <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-champagne px-2.5 py-0.5 text-[11px] font-semibold text-white">-{off}%</span>
            )}
            <button onClick={toggle} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={liked}
                className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition active:scale-90 ${liked ? 'text-champagne' : 'text-ink hover:text-champagne'}`}>
                <Icon name="heart" className="h-4 w-4" strokeWidth={liked ? 2.2 : 1.8} />
            </button>
            <div className="aspect-[3/4] overflow-hidden bg-surface">
                <ProductImage src={product.image} alt={product.name} className="h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col p-3">
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold text-ink">{product.name}</h3>
                <div className="mt-2 flex items-center justify-between gap-2">
                    <Price current={product.price} regular={product.regular_price} />
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brown text-white transition group-hover:bg-brown-dark">
                        <Icon name="bag" className="h-4 w-4" />
                    </span>
                </div>
                {!product.in_stock && <p className="mt-1 text-xs text-brown-soft">Out of stock</p>}
            </div>
        </Link>
        </Reveal>
    );
}
