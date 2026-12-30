import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' };

export default function Show({ order, statuses, couriers }) {
    const statusForm = useForm({ status: order.status, note: '' });
    const shippingForm = useForm({ courier_name: order.courier_name || '', tracking_number: order.tracking_number || '', admin_notes: order.admin_notes || '' });
    const pendingPayment = order.payments.find((p) => p.status === 'pending');

    const submitStatus = (e) => { e.preventDefault(); statusForm.patch(`/admin/orders/${order.id}/status`, { preserveScroll: true }); };
    const submitShipping = (e) => { e.preventDefault(); shippingForm.patch(`/admin/orders/${order.id}/shipping`, { preserveScroll: true }); };
    const verify = (paymentId, decision) => {
        if (!window.confirm(decision === 'verified' ? 'Confirm that this payment has been verified?' : 'Reject this payment?')) return;
        router.patch(`/admin/payments/${paymentId}/verify`, { decision }, { preserveScroll: true });
    };

    return (
        <AdminLayout title={`Orders ${order.order_number}`}>
            <div className="mb-6 flex flex-wrap gap-3">
                <a href={`/admin/orders/${order.id}/invoice.pdf`} className="border border-brown px-4 py-2 text-sm text-brown">Invoice (A4 PDF)</a>
                <a href={`/admin/orders/${order.id}/receipt.pdf`} className="border border-brown px-4 py-2 text-sm text-brown">Receipt (thermal PDF)</a>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">Product</h2>
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-brown-soft"><tr><th className="pb-2">Product</th><th>SKU</th><th>Size</th><th className="text-right">Quantity</th><th className="text-right">Total</th><th className="text-right">Purchase price</th></tr></thead>
                            <tbody className="divide-y divide-beige">
                                {order.items.map((i, idx) => (
                                    <tr key={idx}><td className="py-2">{i.name}</td><td>{i.sku}</td><td>{i.size || '—'}</td><td className="text-right">{i.quantity}</td><td className="text-right">{formatTaka(i.line_total)}</td><td className="text-right text-brown-soft">{formatTaka(i.unit_cost)}</td></tr>
                                ))}
                            </tbody>
                        </table>
                        <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
                            <div className="flex justify-between"><dt className="text-brown-soft">Subtotal</dt><dd>{formatTaka(order.subtotal)}</dd></div>
                            {order.discount > 0 && <div className="flex justify-between"><dt className="text-brown-soft">Discount</dt><dd>-{formatTaka(order.discount)}</dd></div>}
                            <div className="flex justify-between"><dt className="text-brown-soft">Delivery</dt><dd>{formatTaka(order.delivery_charge)}</dd></div>
                            <div className="flex justify-between border-t border-beige pt-2 font-semibold"><dt>Total</dt><dd>{formatTaka(order.total)}</dd></div>
                        </dl>
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">Payment</h2>
                        {order.payments.length === 0 && <p className="text-sm text-brown-soft">No payment records.</p>}
                        {order.payments.map((p) => (
                            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-beige py-3 text-sm last:border-0">
                                <div>
                                    <p className="text-brown">{p.method.toUpperCase()} · {formatTaka(p.amount)}</p>
                                    <p className="text-xs text-brown-soft">Transaction: {p.transaction_id || '—'} · Sender: {p.sender_number || '—'}</p>
                                    <p className="text-xs text-brown-soft">Status: {p.status}{p.verified_at ? ` (${p.verified_at})` : ''}</p>
                                </div>
                                {p.status === 'pending' && (
                                    <div className="flex gap-2">
                                        <button onClick={() => verify(p.id, 'verified')} className="bg-brown px-3 py-1.5 text-xs text-ivory">Verify</button>
                                        <button onClick={() => verify(p.id, 'rejected')} className="border border-brown px-3 py-1.5 text-xs text-brown">Reject</button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {pendingPayment && <p className="mt-3 text-xs text-brown-soft">It will not show as paid until the payment is verified.</p>}
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">Order history</h2>
                        <ol className="space-y-2 text-sm">
                            {order.history.map((h, i) => (
                                <li key={i} className="flex justify-between gap-4">
                                    <span className="text-brown">{h.from ? `${STATUS_BN[h.from]} → ` : ''}{STATUS_BN[h.to]}{h.note ? ` — ${h.note}` : ''}</span>
                                    <span className="whitespace-nowrap text-xs text-brown-soft">{h.by}, {h.at}</span>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                <div className="space-y-6">
                    <section className="border border-beige bg-white p-6 text-sm">
                        <h2 className="mb-3 font-semibold text-brown">Customer and address</h2>
                        <p className="text-brown">{order.customer_name}</p>
                        <p className="text-brown-soft">{order.mobile}{order.alt_mobile ? ` · ${order.alt_mobile}` : ''}</p>
                        <p className="mt-2 text-brown-soft">{order.address}</p>
                        <p className="text-brown-soft">{[order.area, order.upazila, order.district].filter(Boolean).join(', ')}</p>
                        {order.delivery_instructions && <p className="mt-2 text-xs text-brown-soft">Instructions: {order.delivery_instructions}</p>}
                        <p className="mt-2 text-xs text-brown-soft">Delivery zone: {order.delivery_zone || '—'}</p>
                    </section>

                    <form onSubmit={submitStatus} className="space-y-3 border border-beige bg-white p-6">
                        <h2 className="text-sm font-semibold text-brown">Change status</h2>
                        <select value={statusForm.data.status} onChange={(e) => statusForm.setData('status', e.target.value)} className="w-full border border-beige px-3 py-2 text-sm">
                            {statuses.map((s) => <option key={s} value={s}>{STATUS_BN[s]}</option>)}
                        </select>
                        <input value={statusForm.data.note} onChange={(e) => statusForm.setData('note', e.target.value)} placeholder="Note (optional)" className="w-full border border-beige px-3 py-2 text-sm" />
                        <p className="text-xs text-brown-soft">Cancelling or returning adds the stock back.</p>
                        <button disabled={statusForm.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">Update</button>
                    </form>

                    <form onSubmit={submitShipping} className="space-y-3 border border-beige bg-white p-6">
                        <h2 className="text-sm font-semibold text-brown">Courier and tracking</h2>
                        <select value={shippingForm.data.courier_name} onChange={(e) => shippingForm.setData('courier_name', e.target.value)} className="w-full border border-beige px-3 py-2 text-sm">
                            <option value="">Select courier</option>
                            {couriers.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input value={shippingForm.data.tracking_number} onChange={(e) => shippingForm.setData('tracking_number', e.target.value)} placeholder="Tracking number" className="w-full border border-beige px-3 py-2 text-sm" />
                        <textarea value={shippingForm.data.admin_notes} onChange={(e) => shippingForm.setData('admin_notes', e.target.value)} placeholder="Admin note" rows="3" className="w-full border border-beige px-3 py-2 text-sm" />
                        <button disabled={shippingForm.processing} className="w-full border border-brown py-2 text-sm text-brown disabled:opacity-50">Save</button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
