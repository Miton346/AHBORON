import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' };
const PAY_BN = { unpaid: 'Unpaid', pending_verification: 'Awaiting verification', paid: 'Paid', failed: 'Failed', refunded: 'Returned' };

export default function Index({ orders, filters, statuses }) {
    const apply = (patch) => router.get('/admin/orders', { ...filters, ...patch }, { preserveState: true, replace: true });

    return (
        <AdminLayout title="Orders">
            <div className="mb-6 flex flex-wrap gap-3">
                <input
                    defaultValue={filters.q || ''}
                    onKeyDown={(e) => { if (e.key === 'Enter') apply({ q: e.currentTarget.value }); }}
                    placeholder="Order number / mobile / name (Enter)"
                    className="w-72 border border-beige bg-white px-3 py-2 text-sm"
                />
                <select value={filters.status || ''} onChange={(e) => apply({ status: e.target.value })} className="border border-beige bg-white px-3 py-2 text-sm">
                    <option value="">All statuses</option>
                    {statuses.map((s) => <option key={s} value={s}>{STATUS_BN[s]}</option>)}
                </select>
                <select value={filters.payment_status || ''} onChange={(e) => apply({ payment_status: e.target.value })} className="border border-beige bg-white px-3 py-2 text-sm">
                    <option value="">All payments</option>
                    {Object.entries(PAY_BN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
            </div>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft">
                        <tr><th className="px-4 py-3">Orders</th><th>Customer</th><th>District</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                        {orders.data.length === 0 && (
                            <tr><td colSpan="7" className="px-4 py-10 text-center text-brown-soft">No orders found.</td></tr>
                        )}
                        {orders.data.map((o) => (
                            <tr key={o.id} className="hover:bg-cream/60">
                                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="text-brown underline-offset-2 hover:underline">{o.order_number}</Link></td>
                                <td>{o.customer_name}<div className="text-xs text-brown-soft">{o.mobile}</div></td>
                                <td>{o.district || '—'}</td>
                                <td>{formatTaka(o.total)}</td>
                                <td><span className="text-xs">{o.payment_method.toUpperCase()}</span><div className="text-xs text-brown-soft">{PAY_BN[o.payment_status]}</div></td>
                                <td>{STATUS_BN[o.status]}</td>
                                <td className="text-xs text-brown-soft">{o.created_at}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {orders.links.map((l, i) => (
                    <Link key={i} href={l.url || ''} preserveScroll
                        className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`}
                        dangerouslySetInnerHTML={{ __html: l.label }} />
                ))}
            </div>
        </AdminLayout>
    );
}
