import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Create({ suppliers, variants }) {
    const params = new URLSearchParams(window.location.search);
    const form = useForm({
        supplier_id: params.get('supplier') || suppliers[0]?.id || '',
        purchase_date: new Date().toISOString().slice(0, 10),
        items: [{ product_variant_id: '', quantity: 1, rate: '' }],
        paid_amount: '', paid_method: 'cash', paid_reference: '', notes: '',
    });

    const setItem = (i, key, value) => {
        const next = [...form.data.items];
        next[i] = { ...next[i], [key]: value };
        form.setData('items', next);
    };
    const total = form.data.items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.rate) || 0), 0);
    const due = Math.max(0, total - (Number(form.data.paid_amount) || 0));

    return (
        <AdminLayout title="নতুন ক্রয় অর্ডার">
            <div className="mb-4"><Link href="/admin/purchases" className="text-sm text-brown-soft">← ক্রয় তালিকা</Link></div>
            <form onSubmit={(e) => { e.preventDefault(); form.post('/admin/purchases'); }} className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white p-6">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs text-brown-soft">সরবরাহকারী *</label>
                                <select className={inputCls} value={form.data.supplier_id} onChange={(e) => form.setData('supplier_id', e.target.value)}>
                                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                                </select>
                                {form.errors.supplier_id && <p className="mt-1 text-xs text-red-700">{form.errors.supplier_id}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-brown-soft">ক্রয়ের তারিখ *</label>
                                <input type="date" className={inputCls} value={form.data.purchase_date} onChange={(e) => form.setData('purchase_date', e.target.value)} />
                                {form.errors.purchase_date && <p className="mt-1 text-xs text-red-700">{form.errors.purchase_date}</p>}
                            </div>
                        </div>
                    </section>

                    <section className="border border-beige bg-white p-6">
                        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold text-brown">পণ্য</h2>
                            <button type="button" onClick={() => form.setData('items', [...form.data.items, { product_variant_id: '', quantity: 1, rate: '' }])} className="text-xs text-champagne-dark">+ সারি যোগ</button>
                        </div>
                        <div className="space-y-3">
                            {form.data.items.map((it, i) => (
                                <div key={i} className="grid grid-cols-12 items-end gap-2">
                                    <div className="col-span-5">
                                        <label className="mb-1 block text-xs text-brown-soft">পণ্য / সাইজ</label>
                                        <select className={inputCls} value={it.product_variant_id} onChange={(e) => setItem(i, 'product_variant_id', e.target.value)}>
                                            <option value="">নির্বাচন করুন</option>
                                            {variants.map((v) => <option key={v.id} value={v.id}>{v.label} · {v.sku}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-span-2"><label className="mb-1 block text-xs text-brown-soft">পরিমাণ</label><input type="number" min="1" className={inputCls} value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} /></div>
                                    <div className="col-span-3"><label className="mb-1 block text-xs text-brown-soft">দর (৳)</label><input type="number" min="0.01" step="0.01" className={inputCls} value={it.rate} onChange={(e) => setItem(i, 'rate', e.target.value)} /></div>
                                    <div className="col-span-1 text-right text-xs text-brown">{formatTaka((Number(it.quantity) || 0) * (Number(it.rate) || 0))}</div>
                                    <div className="col-span-1 text-right">{form.data.items.length > 1 && <button type="button" onClick={() => form.setData('items', form.data.items.filter((_, idx) => idx !== i))} className="text-xs text-red-700">×</button>}</div>
                                </div>
                            ))}
                        </div>
                        {Object.entries(form.errors).filter(([k]) => k.startsWith('items')).map(([k, v]) => <p key={k} className="mt-2 text-xs text-red-700">{v}</p>)}
                    </section>
                </div>

                <div className="space-y-6">
                    <section className="space-y-3 border border-beige bg-white p-6">
                        <h2 className="text-sm font-semibold text-brown">পেমেন্ট</h2>
                        <dl className="space-y-1 text-sm">
                            <div className="flex justify-between"><dt className="text-brown-soft">মোট খরচ</dt><dd>{formatTaka(total)}</dd></div>
                            <div className="flex justify-between"><dt className="text-brown-soft">বকেয়া</dt><dd>{formatTaka(due)}</dd></div>
                        </dl>
                        <input type="number" min="0" step="0.01" className={inputCls} placeholder="এখন পরিশোধ (৳)" value={form.data.paid_amount} onChange={(e) => form.setData('paid_amount', e.target.value)} />
                        {form.errors.paid_amount && <p className="text-xs text-red-700">{form.errors.paid_amount}</p>}
                        <select className={inputCls} value={form.data.paid_method} onChange={(e) => form.setData('paid_method', e.target.value)}>
                            <option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ (Nagad)</option><option value="bank">ব্যাংক</option><option value="other">অন্যান্য</option>
                        </select>
                        <input className={inputCls} placeholder="রেফারেন্স (ঐচ্ছিক)" value={form.data.paid_reference} onChange={(e) => form.setData('paid_reference', e.target.value)} />
                        <textarea rows="3" className={inputCls} placeholder="নোট" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                        <button disabled={form.processing} className="w-full bg-brown py-3 text-sm text-ivory disabled:opacity-50">ক্রয় অর্ডার তৈরি করুন</button>
                        <p className="text-xs text-brown-soft">স্টক তখনই যোগ হবে যখন “পণ্য গ্রহণ” করবেন।</p>
                    </section>
                </div>
            </form>
        </AdminLayout>
    );
}
