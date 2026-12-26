import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { pending: 'অপেক্ষমাণ', confirmed: 'নিশ্চিত', processing: 'প্রক্রিয়াধীন', shipped: 'পাঠানো', delivered: 'পৌঁছেছে', cancelled: 'বাতিল', returned: 'ফেরত' };

export default function Show({ order, statuses, couriers }) {
    const statusForm = useForm({ status: order.status, note: '' });
    const shippingForm = useForm({ courier_name: order.courier_name || '', tracking_number: order.tracking_number || '', admin_notes: order.admin_notes || '' });
    const pendingPayment = order.payments.find((p) => p.status === 'pending');

    const submitStatus = (e) => { e.preventDefault(); statusForm.patch(`/admin/orders/${order.id}/status`, { preserveScroll: true }); };
    const submitShipping = (e) => { e.preventDefault(); shippingForm.patch(`/admin/orders/${order.id}/shipping`, { preserveScroll: true }); };
    const verify = (paymentId, decision) => {
        if (!window.confirm(decision === 'verified' ? 'এই পেমেন্টটি যাচাই করা হয়েছে বলে নিশ্চিত করছেন?' : 'এই পেমেন্টটি প্রত্যাখ্যান করবেন?')) return;
        router.patch(`/admin/payments/${paymentId}/verify`, { decision }, { preserveScroll: true });
    };

    return (
        <AdminLayout title={`অর্ডার ${order.order_number}`}>
            <div className="mb-6 flex flex-wrap gap-3">
                <a href={`/admin/orders/${order.id}/invoice.pdf`} className="border border-brown px-4 py-2 text-sm text-brown">ইনভয়েস (A4 PDF)</a>
                <a href={`/admin/orders/${order.id}/receipt.pdf`} className="border border-brown px-4 py-2 text-sm text-brown">রসিদ (থার্মাল PDF)</a>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">পণ্য</h2>
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-brown-soft"><tr><th className="pb-2">পণ্য</th><th>SKU</th><th>সাইজ</th><th className="text-right">পরিমাণ</th><th className="text-right">মোট</th><th className="text-right">ক্রয়মূল্য</th></tr></thead>
                            <tbody className="divide-y divide-beige">
                                {order.items.map((i, idx) => (
                                    <tr key={idx}><td className="py-2">{i.name}</td><td>{i.sku}</td><td>{i.size || '—'}</td><td className="text-right">{i.quantity}</td><td className="text-right">{formatTaka(i.line_total)}</td><td className="text-right text-brown-soft">{formatTaka(i.unit_cost)}</td></tr>
                                ))}
                            </tbody>
                        </table>
                        <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
                            <div className="flex justify-between"><dt className="text-brown-soft">সাবটোটাল</dt><dd>{formatTaka(order.subtotal)}</dd></div>
                            {order.discount > 0 && <div className="flex justify-between"><dt className="text-brown-soft">ছাড়</dt><dd>-{formatTaka(order.discount)}</dd></div>}
                            <div className="flex justify-between"><dt className="text-brown-soft">ডেলিভারি</dt><dd>{formatTaka(order.delivery_charge)}</dd></div>
                            <div className="flex justify-between border-t border-beige pt-2 font-semibold"><dt>মোট</dt><dd>{formatTaka(order.total)}</dd></div>
                        </dl>
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">পেমেন্ট</h2>
                        {order.payments.length === 0 && <p className="text-sm text-brown-soft">কোনো পেমেন্ট রেকর্ড নেই।</p>}
                        {order.payments.map((p) => (
                            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-beige py-3 text-sm last:border-0">
                                <div>
                                    <p className="text-brown">{p.method.toUpperCase()} · {formatTaka(p.amount)}</p>
                                    <p className="text-xs text-brown-soft">ট্রানজেকশন: {p.transaction_id || '—'} · প্রেরক: {p.sender_number || '—'}</p>
                                    <p className="text-xs text-brown-soft">স্ট্যাটাস: {p.status}{p.verified_at ? ` (${p.verified_at})` : ''}</p>
                                </div>
                                {p.status === 'pending' && (
                                    <div className="flex gap-2">
                                        <button onClick={() => verify(p.id, 'verified')} className="bg-brown px-3 py-1.5 text-xs text-ivory">যাচাই করুন</button>
                                        <button onClick={() => verify(p.id, 'rejected')} className="border border-brown px-3 py-1.5 text-xs text-brown">প্রত্যাখ্যান</button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {pendingPayment && <p className="mt-3 text-xs text-brown-soft">পেমেন্ট যাচাই না করা পর্যন্ত এটি “পরিশোধিত” হিসেবে দেখানো হবে না।</p>}
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-4 text-sm font-semibold text-brown">অর্ডার ইতিহাস</h2>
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
                        <h2 className="mb-3 font-semibold text-brown">গ্রাহক ও ঠিকানা</h2>
                        <p className="text-brown">{order.customer_name}</p>
                        <p className="text-brown-soft">{order.mobile}{order.alt_mobile ? ` · ${order.alt_mobile}` : ''}</p>
                        <p className="mt-2 text-brown-soft">{order.address}</p>
                        <p className="text-brown-soft">{[order.area, order.upazila, order.district].filter(Boolean).join(', ')}</p>
                        {order.delivery_instructions && <p className="mt-2 text-xs text-brown-soft">নির্দেশনা: {order.delivery_instructions}</p>}
                        <p className="mt-2 text-xs text-brown-soft">ডেলিভারি এলাকা: {order.delivery_zone || '—'}</p>
                    </section>

                    <form onSubmit={submitStatus} className="space-y-3 border border-beige bg-white p-6">
                        <h2 className="text-sm font-semibold text-brown">স্ট্যাটাস পরিবর্তন</h2>
                        <select value={statusForm.data.status} onChange={(e) => statusForm.setData('status', e.target.value)} className="w-full border border-beige px-3 py-2 text-sm">
                            {statuses.map((s) => <option key={s} value={s}>{STATUS_BN[s]}</option>)}
                        </select>
                        <input value={statusForm.data.note} onChange={(e) => statusForm.setData('note', e.target.value)} placeholder="নোট (ঐচ্ছিক)" className="w-full border border-beige px-3 py-2 text-sm" />
                        <p className="text-xs text-brown-soft">বাতিল বা ফেরত দিলে পণ্যের স্টক ফেরত যোগ হবে।</p>
                        <button disabled={statusForm.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">আপডেট করুন</button>
                    </form>

                    <form onSubmit={submitShipping} className="space-y-3 border border-beige bg-white p-6">
                        <h2 className="text-sm font-semibold text-brown">কুরিয়ার ও ট্র্যাকিং</h2>
                        <select value={shippingForm.data.courier_name} onChange={(e) => shippingForm.setData('courier_name', e.target.value)} className="w-full border border-beige px-3 py-2 text-sm">
                            <option value="">কুরিয়ার নির্বাচন করুন</option>
                            {couriers.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input value={shippingForm.data.tracking_number} onChange={(e) => shippingForm.setData('tracking_number', e.target.value)} placeholder="ট্র্যাকিং নম্বর" className="w-full border border-beige px-3 py-2 text-sm" />
                        <textarea value={shippingForm.data.admin_notes} onChange={(e) => shippingForm.setData('admin_notes', e.target.value)} placeholder="অ্যাডমিন নোট" rows="3" className="w-full border border-beige px-3 py-2 text-sm" />
                        <button disabled={shippingForm.processing} className="w-full border border-brown py-2 text-sm text-brown disabled:opacity-50">সংরক্ষণ করুন</button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
