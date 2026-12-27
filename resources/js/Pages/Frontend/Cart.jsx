import { Link, router } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import ProductImage from '../../Components/ProductImage';
import { formatTaka } from '../../Utils/money';

export default function Cart({ items, summary }) {
    const setQty = (item, quantity) => router.patch(`/cart/items/${item.id}`, { quantity }, { preserveScroll: true });
    const remove = (item) => router.delete(`/cart/items/${item.id}`, { preserveScroll: true });

    if (items.length === 0) {
        return (
            <StoreLayout>
                <div className="mx-auto max-w-3xl px-4 py-24 text-center">
                    <p className="font-serif text-2xl text-brown">Your cart is empty</p>
                    <Link href="/products" className="btn-primary mt-8">Start shopping</Link>
                </div>
            </StoreLayout>
        );
    }

    const grand = summary.subtotal - summary.discount;

    return (
        <StoreLayout>
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <h1 className="mb-6 font-serif text-3xl text-brown">My cart</h1>
                    <ul className="divide-y divide-beige border-y border-beige">
                        {items.map((item) => (
                            <li key={item.id} className="flex gap-4 py-5">
                                <ProductImage src={item.image} alt={item.name} className="h-28 w-20 shrink-0 rounded bg-cream" />
                                <div className="flex flex-1 flex-col justify-between">
                                    <div className="flex justify-between gap-4">
                                        <div>
                                            <p className="text-sm text-brown">{item.name}</p>
                                            <p className="mt-1 text-xs text-brown-soft">Size: {item.size || 'One size'}</p>
                                            <p className="mt-1 text-xs text-brown-soft">{formatTaka(item.unit_price)}</p>
                                        </div>
                                        <p className="text-sm font-semibold text-brown">{formatTaka(item.line_total)}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center border border-beige">
                                            <button onClick={() => setQty(item, item.quantity - 1)} className="px-3 py-1 text-brown">−</button>
                                            <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                                            <button onClick={() => setQty(item, item.quantity + 1)} disabled={item.quantity >= item.max} className="px-3 py-1 text-brown disabled:opacity-30">+</button>
                                        </div>
                                        <button onClick={() => remove(item)} className="text-xs text-brown-soft underline">Remove</button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <Link href="/products" className="mt-6 inline-flex items-center gap-2 text-sm text-champagne-dark transition hover:gap-3">← Continue shopping</Link>
                </div>

                <aside className="h-fit border border-beige bg-white p-6">
                    <p className="mb-4 font-serif text-xl text-brown">Order summary</p>
                    <dl className="space-y-3 text-sm">
                        <div className="flex justify-between"><dt className="text-brown-soft">Subtotal</dt><dd>{formatTaka(summary.subtotal)}</dd></div>
                        {summary.discount > 0 && <div className="flex justify-between"><dt className="text-brown-soft">Discount</dt><dd>-{formatTaka(summary.discount)}</dd></div>}
                        <div className="flex justify-between"><dt className="text-brown-soft">Delivery charge</dt><dd className="text-brown-soft">Added at checkout</dd></div>
                        <div className="flex justify-between border-t border-beige pt-3 text-base font-semibold"><dt>Total (without delivery)</dt><dd>{formatTaka(grand)}</dd></div>
                    </dl>
                    <Link href="/checkout" className="btn-primary btn-block mt-6">Checkout</Link>
                </aside>
            </div>
        </StoreLayout>
    );
}
