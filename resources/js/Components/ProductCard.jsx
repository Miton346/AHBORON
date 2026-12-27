import { Link } from '@inertiajs/react';
import { useState } from 'react';
import Price from './Price';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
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
        <Link href={`/products/${product.slug}`} className="group card-lift relative flex flex-col overflow-hidden rounded-2xl border border-beige bg-white">
            {off > 0 && (
                <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">-{off.toLocaleString('bn-BD')}%</span>
            )}
            <button onClick={toggle} aria-label="Wishlist" aria-pressed={liked} className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-white/85 text-champagne-dark backdrop-blur transition active:scale-90">{liked ? '♥' : '♡'}</button>
            <div className="aspect-[3/4] overflow-hidden bg-cream">
                <ProductImage src={product.image} alt={product.name} className="img-zoom h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col p-3">
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-brown">{product.name}</h3>
                <div className="mt-2 flex items-center justify-between gap-2">
                    <Price current={product.price} regular={product.regular_price} />
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brown text-ivory">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 8h14l-1 12H6zM9 9V6a3 3 0 0 1 6 0v3" /></svg>
                    </span>
                </div>
                {!product.in_stock && <p className="mt-1 text-xs text-brown-soft">স্টক শেষ</p>}
            </div>
        </Link>
    );
}
