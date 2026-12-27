import { Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatTaka } from '../../Utils/money';

export default function Account({ user, orders }) {
    return (
        <StoreLayout>
            <div className="mx-auto w-full max-w-2xl px-4 py-8">
                <h1 className="text-2xl font-extrabold text-brown">My account</h1>
                <p className="text-sm text-brown-soft">{user.name} · {user.email}</p>
                <h2 className="mb-2 mt-6 font-bold text-brown">My orders</h2>
                {orders.length === 0 && <p className="text-sm text-brown-soft">No orders yet. <Link href="/products" className="text-champagne-dark">Start shopping</Link></p>}
                {orders.map((o) => (
                    <div key={o.number} className="mb-3 rounded-2xl border border-beige bg-white p-4 text-sm">
                        <div className="flex justify-between"><b>{o.number}</b><span className="rounded-full bg-cream px-2 text-xs uppercase">{o.status}</span></div>
                        <p className="text-brown-soft">{o.date} · {formatTaka(o.total)}</p>
                        <div className="mt-2 flex gap-4 font-bold text-champagne-dark">
                            <Link href={`/orders/${o.number}`}>View</Link>
                            <a href={`/orders/${o.number}/receipt.pdf`}>Download receipt</a>
                        </div>
                    </div>
                ))}
                <Link href="/logout" method="post" as="button" className="mt-4 text-sm text-brown-soft">Logout</Link>
            </div>
        </StoreLayout>
    );
}
