import PageBanner from '../../../Components/PageBanner';
import { useForm, router, Link } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';
import StoreLayout from '../../../Layouts/StoreLayout';
import Price from '../../../Components/Price';
import ProductImage from '../../../Components/ProductImage';
import ProductCard from '../../../Components/ProductCard';
import Button from '../../../Components/Button';
import { formatTaka } from '../../../Utils/money';
import { CartIcon, HeartIcon, BagIcon, TruckIcon, ShieldIcon, ReturnIcon, StarIcon, RulerIcon, ChevronLeft, ChevronRight } from '../../../Components/Icons';

const SIZE_GUIDE = [
    ['Size', 'Chest (in)', 'Waist (in)', 'Length (in)'],
    ['S', '36', '30', '28'],
    ['M', '38', '32', '29'],
    ['L', '40', '34', '30'],
    ['XL', '42', '36', '31'],
    ['XXL', '44', '38', '32'],
];

export default function Show({ product, related }) {
    const [active, setActive] = useState(0);
    const [zoom, setZoom] = useState(false);
    const [guide, setGuide] = useState(false);
    const firstInStock = product.variants.find((v) => v.stock > 0);
    const [variantId, setVariantId] = useState(firstInStock?.id ?? null);
    const selected = product.variants.find((v) => v.id === variantId);
    const images = product.images.length ? product.images : [{ path: null, alt: product.name }];
    const img = images[active];
    useEffect(() => {
        if (zoom || images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const t = setTimeout(() => setActive((active + 1) % images.length), 3500);
        return () => clearTimeout(t);
    }, [active, zoom, images.length]);

    const discount = useMemo(
        () => (product.regular_price > product.price ? Math.round((1 - product.price / product.regular_price) * 100) : 0),
        [product.price, product.regular_price],
    );
    const hasSizes = product.variants.some((v) => v.size);
    const maxQty = Math.max(1, Math.min(selected?.stock || 1, 10));

    const { data, setData, post, processing } = useForm({ product_variant_id: variantId, quantity: 1 });
    const pick = (id) => { setVariantId(id); setData('product_variant_id', id); };
    const addToCart = (e) => { e.preventDefault(); post('/cart/items', { preserveScroll: true }); };
    const buyNow = () => post('/cart/items', { onSuccess: () => router.visit('/checkout') });
    const toggleWishlist = () => router.post(`/wishlist/${product.id}`, {}, { preserveScroll: true });
    const outOfStock = !selected || selected.stock === 0;

    return (
        <StoreLayout>
            <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
                <nav className="mb-8 text-xs tracking-wide text-brown-soft" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-champagne-dark">Home</Link>
                    <span className="mx-2">/</span>
                    <Link href={`/products?category=${product.category_slug}`} className="hover:text-champagne-dark">{product.category}</Link>
                    <span className="mx-2">/</span>
                    <span className="text-brown">{product.name}</span>
                </nav>

                <div className="grid gap-6 sm:grid-cols-12 lg:gap-14">
                    {/* Gallery */}
                    <div className="sm:col-span-7">
                        <div className="flex flex-col-reverse gap-4 md:flex-row">
                            {images.length > 1 && (
                                <div className="flex gap-3 overflow-x-auto md:w-20 md:flex-col md:overflow-y-auto" role="tablist" aria-label="Image thumbnails">
                                    {images.map((im, i) => (
                                        <button
                                            key={i}
                                            role="tab"
                                            aria-selected={i === active}
                                            onClick={() => setActive(i)}
                                            className={`h-24 w-18 shrink-0 overflow-hidden rounded-md border-2 transition duration-300 ${i === active ? 'border-champagne' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                        >
                                            <ProductImage src={im.path} alt="" className="h-full w-full" />
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="relative flex-1">
                                <div
                                    className={`relative aspect-[4/5] overflow-hidden rounded-lg bg-cream ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                                    onClick={() => setZoom(!zoom)}
                                >
                                    <ProductImage src={img?.path} alt={img?.alt || product.name} className={`h-full w-full transition duration-700 ease-out ${zoom ? 'scale-150' : 'scale-100'}`} />
                                    {!img?.path && <p className="absolute inset-x-0 bottom-6 text-center text-xs text-brown-soft">Photo coming soon</p>}
                                </div>
                                {discount > 0 && (
                                    <span className="absolute left-4 top-4 rounded-full bg-champagne px-3 py-1 text-xs font-semibold tracking-wide text-brown-dark shadow">
                                        -{discount}% off
                                    </span>
                                )}
                                {images.length > 1 && (
                                    <div className="absolute bottom-4 right-4 flex gap-2 md:hidden">
                                        <button onClick={() => setActive((active - 1 + images.length) % images.length)} aria-label="Previous image" className="rounded-full bg-ivory/90 p-2 text-brown"><ChevronLeft /></button>
                                        <button onClick={() => setActive((active + 1) % images.length)} aria-label="Next image" className="rounded-full bg-ivory/90 p-2 text-brown"><ChevronRight /></button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Buying panel */}
                    <div className="sm:col-span-5">
                        <p className="text-xs font-medium uppercase tracking-[0.25em] text-champagne-dark">{product.category}</p>
                        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-brown md:text-4xl">{product.name}</h1>

                        <div className="mt-4 flex items-center gap-3 text-sm text-brown-soft">
                            <span className="flex text-champagne-dark">
                                {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} filled={n <= Math.round(product.rating)} />)}
                            </span>
                            <span>{product.review_count > 0 ? `${product.rating} (${product.review_count} reviews)` : 'No reviews yet'}</span>
                            <span className="text-brown-soft/60">·</span>
                            <span className="text-xs">SKU: {product.sku}</span>
                        </div>

                        <div className="mt-6 border-y border-beige py-5">
                            <div className="flex flex-wrap items-baseline gap-4">
                                <span className="font-serif text-3xl text-brown">{formatTaka(product.price)}</span>
                                {discount > 0 && <span className="text-base text-brown-soft line-through">{formatTaka(product.regular_price)}</span>}
                            </div>
                            <p className={`mt-3 text-sm ${outOfStock ? 'text-red-700' : 'text-brown-soft'}`}>
                                {outOfStock ? 'This size is out of stock' : selected.stock <= 5 ? `Only ${selected.stock} left` : 'In stock'}
                            </p>
                        </div>

                        {hasSizes && (
                            <div className="mt-6">
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-medium text-brown">Select size</p>
                                    <button onClick={() => setGuide(true)} className="inline-flex items-center gap-1.5 text-xs text-champagne-dark underline-offset-4 hover:underline">
                                        <RulerIcon width={14} height={14} /> Size guide
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((v) => (
                                        <button
                                            key={v.id}
                                            disabled={v.stock === 0}
                                            onClick={() => pick(v.id)}
                                            aria-pressed={v.id === variantId}
                                            className={`min-w-12 rounded-md border px-4 py-2.5 text-sm transition duration-300 ${v.id === variantId ? 'border-brown bg-brown text-ivory shadow-sm' : 'border-beige bg-white text-brown hover:border-champagne'} disabled:cursor-not-allowed disabled:line-through disabled:opacity-40`}
                                        >
                                            {v.size || 'One size'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <form onSubmit={addToCart} className="mt-8 space-y-4">
                            <div className="flex items-stretch gap-2">
                                <div className="flex shrink-0 items-center rounded-2xl border border-beige bg-white">
                                    <button type="button" aria-label="Decrease" onClick={() => setData('quantity', Math.max(1, data.quantity - 1))} className="px-3 py-3">−</button>
                                    <span className="min-w-6 text-center text-sm font-bold" aria-live="polite">{data.quantity}</span>
                                    <button type="button" aria-label="Increase" onClick={() => setData('quantity', Math.min(maxQty, data.quantity + 1))} className="px-3 py-3">+</button>
                                </div>
                                <Button type="submit" variant="gold" className="min-w-0 flex-1 justify-center py-3 shadow-md" disabled={processing || outOfStock} icon={<CartIcon />}>
                                    Add to cart
                                </Button>
                                <button type="button" onClick={toggleWishlist} aria-label="Wishlist" aria-pressed={product.in_wishlist} className="flex w-12 shrink-0 items-center justify-center rounded-2xl border border-beige bg-white transition active:scale-90">
                                    <HeartIcon fill={product.in_wishlist ? 'currentColor' : 'none'} />
                                </button>
                            </div>
                            <Button variant="primary" className="btn-block justify-center py-4" onClick={buyNow} disabled={processing || outOfStock} icon={<span aria-hidden="true">⚡</span>}>
                                Order now
                            </Button>
                            <div className="fixed inset-x-0 bottom-0 z-[45] flex items-center gap-2 border-t border-beige bg-white p-3 md:hidden">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold">{product.name}</p>
                                    <p className="text-sm font-extrabold">৳{Number(product.price).toLocaleString('en-US')}</p>
                                </div>
                                <Button type="submit" variant="outline" disabled={processing || outOfStock}>Add</Button>
                                <Button variant="primary" onClick={buyNow} disabled={processing || outOfStock}>Order now</Button>
                            </div>
                        </form>

                        <div className="mt-6 grid grid-cols-3 divide-x divide-beige rounded-3xl border border-beige bg-white">
                            {[[TruckIcon, 'Fast delivery'], [BagIcon, 'Cash on delivery'], [ShieldIcon, 'Secure checkout']].map(([TrustIcon, text]) => (
                                <div key={text} className="flex flex-col items-center gap-2 p-4 text-center">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow"><TrustIcon /></span>
                                    <p className="text-xs font-bold">{text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Details */}
                <div className="mt-16 grid gap-12 border-t border-beige pt-12 lg:grid-cols-3">
                    <section className="lg:col-span-2">
                        <h2 className="font-serif text-2xl text-brown">Product details</h2>
                        <p className="mt-4 whitespace-pre-line leading-8 text-brown-soft">{product.description || 'Description coming soon.'}</p>
                    </section>
                    <section>
                        <h2 className="font-serif text-2xl text-brown">Specifications</h2>
                        {product.specifications.length > 0 ? (
                            <dl className="mt-4 divide-y divide-beige text-sm">
                                {product.specifications.map((s, i) => (
                                    <div key={i} className="grid grid-cols-5 gap-3 py-3">
                                        <dt className="col-span-2 text-brown-soft">{s.label}</dt>
                                        <dd className="col-span-3 text-brown">{s.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        ) : <p className="mt-4 text-sm text-brown-soft">Specifications coming soon.</p>}
                    </section>
                </div>

                {/* Reviews */}
                <section className="mt-16">
                    <h2 className="font-serif text-2xl text-brown">Customer reviews</h2>
                    {product.reviews.length === 0 ? (
                        <p className="mt-4 text-sm text-brown-soft">No reviews for this product yet. You can share your feedback after purchase.</p>
                    ) : (
                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            {product.reviews.map((r, i) => (
                                <article key={i} className="rounded-lg border border-beige bg-white p-6">
                                    <div className="flex text-champagne-dark">{[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} filled={n <= r.rating} />)}</div>
                                    <p className="mt-3 leading-7 text-brown">{r.body}</p>
                                    <p className="mt-3 text-xs text-brown-soft">— {r.name}</p>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <PageBanner n={7} className="my-12" />
                {related.length > 0 && (
                    <section className="mt-20">
                        <div className="mb-8 flex items-end justify-between">
                            <h2 className="font-serif text-2xl text-brown">You may also like</h2>
                            <Button variant="ghost" href={`/products?category=${product.category_slug}`}>View all</Button>
                        </div>
                        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                            {related.map((p, i) => <ProductCard key={p.id} product={{ ...p, regular_price: p.price, in_stock: true }} delay={i % 4} />)}
                        </div>
                    </section>
                )}
            </div>

            {guide && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/60 p-4" role="dialog" aria-modal="true" aria-label="Size guide" onClick={() => setGuide(false)}>
                    <div className="w-full max-w-lg rounded-lg bg-ivory p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-serif text-xl text-brown">Size guide</h3>
                            <button onClick={() => setGuide(false)} className="text-brown-soft hover:text-brown" aria-label="Close">✕</button>
                        </div>
                        <table className="w-full text-center text-sm">
                            <tbody>
                                {SIZE_GUIDE.map((row, i) => (
                                    <tr key={i} className={`border-b border-beige ${i === 0 ? 'font-medium text-brown' : 'text-brown-soft'}`}>
                                        {row.map((cell, j) => <td key={j} className="py-2.5">{cell}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="mt-4 text-xs leading-6 text-brown-soft">These are general measurements. Actual sizes can vary by product. If you are unsure, please contact our support before ordering.</p>
                    </div>
                </div>
            )}
        </StoreLayout>
    );
}
