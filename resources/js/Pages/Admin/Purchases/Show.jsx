import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';

export default function Show({ purchase, can_cancel }) {
    const receive = useForm({ receive: Object.fromEntries(purchase.items.map((i) => [i.id, i.remaining])) });
    const pay = useForm({ amount: '', method: 'cash', reference: '', paid_on: new Date().toISOString().slice(0, 10) });
    const canReceive = purchase.status !== 'cancelled' && purchase.items.some((i) => i.remaining > 0);

    return (
        <AdminLayout title={purchase.invoice_number}>
            <div className="mb-4"><Link href="/admin/purchases" className="text-sm text-brown-soft">← ক্রয় তালিকা</Link></div>
            <div className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white p-6">
                        <div className="mb-4 flex flex-wrap justify-between gap-3 text-sm">
                            <p><span className="text-brown-soft">সরবরাহকারী:</span> {purchase.supplier}</p>
                            <p><span className="text-brown-soft">তারিখ:</span> {purchase.purchase_date}</p>
                            <p><span className="text-brown-soft">স্ট্যাটাস:</span> {purchase.status}</p>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); receive.post(`/admin/purchases/${purchase.id}/receive`, { preserveScroll: true }); }}>
                            <table className="w-full text-sm">
                                <thead className="text-left text-xs text-brown-soft"><tr><th className="pb-2">পণ্য</th><th>SKU</th><th className="text-right">অর্ডার</th><th className="text-right">গৃহীত</th><th className="text-right">গ্রহণ করুন</th><th className="text-right">দর</th><th className="text-right">মোট</th></tr></thead>
                                <tbody className="divide-y divide-beige">
                                    {purchase.items.map((i) => (
                                        <tr key={i.id}>
                                            <td className="py-2">{i.label}</td><td className="text-xs text-brown-soft">{i.sku}</td>
                                            <td className="text-right">{i.quantity}</td><td className="text-right">{i.received}</td>
                                            <td className="text-right">
                                                {i.remaining > 0 && canReceive ? (
                                                    <input type="number" min="0" max={i.remaining} className={`${inputCls} w-20 text-right`} value={receive.data.receive[i.id]} onChange={(e) => receive.setData('receive', { ...receive.data.receive, [i.id]: e.target.value })} />
                                                ) : <span className="text-xs text-brown-soft">সম্পন্ন</span>}
                                            </td>
                                            <td className="text-right">{formatTaka(i.rate)}</td><td className="text-right">{formatTaka(i.line_total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {canReceive && <button disabled={receive.processing} className="mt-4 bg-brown px-5 py-2 text-sm text-ivory disabled:opacity-50">পণ্য গ্রহণ ও স্টক যুক্ত করুন</button>}
                        </form>
                        <p className="mt-3 text-xs text-brown-soft">যা গ্রহণ করা হয়েছে তা আবার যোগ হবে না। স্টক শুধু বাকি পরিমাণের জন্য যোগ হয়।</p>
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <h2 className="mb-3 text-sm font-semibold text-brown">পেমেন্ট ইতিহাস</h2>
                        {purchase.payments.length === 0 && <p className="text-sm text-brown-soft">কোনো পেমেন্ট নেই।</p>}
                        <ul className="divide-y divide-beige text-sm">
                            {purchase.payments.map((p, i) => <li key={i} className="flex justify-between py-2"><span>{p.paid_on} · {p.method}{p.reference ? ` · ${p.reference}` : ''}</span><span>{formatTaka(p.amount)}</span></li>)}
                        </ul>
                    </section>
                </div>

                <div className="space-y-6">
                    <section className="border border-beige bg-white p-6 text-sm">
                        <dl className="space-y-2">
                            <div className="flex justify-between"><dt className="text-brown-soft">মোট</dt><dd>{formatTaka(purchase.total_cost)}</dd></div>
                            <div className="flex justify-between"><dt className="text-brown-soft">পরিশোধিত</dt><dd>{formatTaka(purchase.paid_amount)}</dd></div>
                            <div className="flex justify-between font-semibold"><dt>বকেয়া</dt><dd>{formatTaka(purchase.due_amount)}</dd></div>
                        </dl>
                    </section>

                    {purchase.due_amount > 0 && purchase.status !== 'cancelled' && (
                        <form onSubmit={(e) => { e.preventDefault(); pay.post(`/admin/purchases/${purchase.id}/payments`, { preserveScroll: true, onSuccess: () => pay.reset('amount', 'reference') }); }} className="space-y-3 border border-beige bg-white p-6">
                            <h2 className="text-sm font-semibold text-brown">সরবরাহকারীকে পেমেন্ট</h2>
                            <input type="number" min="0.01" step="0.01" max={purchase.due_amount} className={`${inputCls} w-full`} placeholder="পরিমাণ (৳)" value={pay.data.amount} onChange={(e) => pay.setData('amount', e.target.value)} />
                            {pay.errors.amount && <p className="text-xs text-red-700">{pay.errors.amount}</p>}
                            <select className={`${inputCls} w-full`} value={pay.data.method} onChange={(e) => pay.setData('method', e.target.value)}>
                                <option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ (Nagad)</option><option value="bank">ব্যাংক</option><option value="other">অন্যান্য</option>
                            </select>
                            <input className={`${inputCls} w-full`} placeholder="রেফারেন্স" value={pay.data.reference} onChange={(e) => pay.setData('reference', e.target.value)} />
                            <input type="date" className={`${inputCls} w-full`} value={pay.data.paid_on} onChange={(e) => pay.setData('paid_on', e.target.value)} />
                            <button disabled={pay.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">পেমেন্ট রেকর্ড করুন</button>
                        </form>
                    )}

                    {can_cancel && (
                        <button onClick={() => { if (window.confirm('ক্রয়টি বাতিল করবেন?')) router.post(`/admin/purchases/${purchase.id}/cancel`); }} className="w-full border border-red-300 py-2 text-sm text-red-700">ক্রয় বাতিল করুন</button>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
