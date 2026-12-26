import { router, useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';
const TYPE_BN = { purchase_in: 'ক্রয় গ্রহণ', sale_out: 'বিক্রয়', damage: 'ক্ষতিগ্রস্ত', adjustment: 'সমন্বয়', return_in: 'ফেরত', cancel_restock: 'বাতিল (স্টক ফেরত)' };

export default function Index({ variants, stats, movements, filters }) {
    const adjust = useForm({ product_variant_id: '', type: 'damage', quantity: 1, note: '' });

    return (
        <AdminLayout title="ইনভেন্টরি">
            <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Stat label="মোট ইউনিট" value={stats.total_units} />
                <Stat label="ভেরিয়েন্ট" value={stats.variants} />
                <Stat label="লো-স্টক" value={stats.low_stock} />
                <Stat label="স্টক শেষ" value={stats.out_of_stock} />
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-3">
                <input defaultValue={filters.q || ''} onKeyDown={(e) => { if (e.key === 'Enter') router.get('/admin/inventory', { ...filters, q: e.currentTarget.value }, { preserveState: true }); }} placeholder="SKU / নাম (Enter)" className={`${inputCls} w-64`} />
                <label className="flex items-center gap-2 text-sm text-brown"><input type="checkbox" className="accent-brown" checked={!!filters.low_only} onChange={(e) => router.get('/admin/inventory', { ...filters, low_only: e.target.checked ? 1 : '' }, { preserveState: true })} />শুধু লো-স্টক</label>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="overflow-x-auto border border-beige bg-white xl:col-span-2">
                    <table className="w-full min-w-[560px] text-sm">
                        <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">পণ্য</th><th>SKU</th><th>সাইজ</th><th className="text-right">স্টক</th><th className="text-right pr-4">সীমা</th></tr></thead>
                        <tbody className="divide-y divide-beige">
                            {variants.data.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-brown-soft">কোনো ভেরিয়েন্ট নেই।</td></tr>}
                            {variants.data.map((v) => (
                                <tr key={v.id} className="cursor-pointer hover:bg-cream/60" onClick={() => adjust.setData('product_variant_id', v.id)}>
                                    <td className="px-4 py-2">{v.product}</td><td className="text-xs text-brown-soft">{v.sku}</td><td>{v.size || '—'}</td>
                                    <td className={`text-right ${v.stock === 0 ? 'text-red-700' : v.low ? 'text-champagne-dark' : ''}`}>{v.stock}</td>
                                    <td className="pr-4 text-right text-brown-soft">{v.threshold}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="flex flex-wrap justify-center gap-2 py-4">
                        {variants.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
                    </div>
                </div>

                <div className="space-y-6">
                    <form onSubmit={(e) => { e.preventDefault(); adjust.post('/admin/inventory/adjust', { preserveScroll: true, onSuccess: () => adjust.reset('note', 'quantity') }); }} className="space-y-3 border border-beige bg-white p-5">
                        <h2 className="text-sm font-semibold text-brown">স্টক সমন্বয়</h2>
                        <p className="text-xs text-brown-soft">তালিকা থেকে একটি সারি বেছে নিন।{adjust.data.product_variant_id ? ` (ID ${adjust.data.product_variant_id})` : ''}</p>
                        <select className={`${inputCls} w-full`} value={adjust.data.type} onChange={(e) => adjust.setData('type', e.target.value)}>
                            <option value="damage">ক্ষতিগ্রস্ত (স্টক কমবে)</option>
                            <option value="adjustment">গণনা সমন্বয় (বাড়ানো/কমানো)</option>
                        </select>
                        <input type="number" className={`${inputCls} w-full`} placeholder={adjust.data.type === 'damage' ? 'কত ইউনিট' : 'পরিবর্তন (+/-)'} value={adjust.data.quantity} onChange={(e) => adjust.setData('quantity', e.target.value)} />
                        <input className={`${inputCls} w-full`} placeholder="কারণ (আবশ্যক)" value={adjust.data.note} onChange={(e) => adjust.setData('note', e.target.value)} />
                        {Object.values(adjust.errors).map((err, i) => <p key={i} className="text-xs text-red-700">{err}</p>)}
                        <button disabled={adjust.processing || !adjust.data.product_variant_id} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">সমন্বয় করুন</button>
                    </form>

                    <section className="border border-beige bg-white">
                        <h2 className="border-b border-beige px-5 py-3 text-sm font-semibold text-brown">স্টক মুভমেন্ট</h2>
                        <ul className="max-h-[420px] divide-y divide-beige overflow-y-auto text-xs">
                            {movements.length === 0 && <li className="px-5 py-6 text-brown-soft">এখনও কোনো মুভমেন্ট নেই।</li>}
                            {movements.map((m, i) => (
                                <li key={i} className="flex justify-between gap-3 px-5 py-2">
                                    <span><span className="text-brown">{m.sku}</span> · {TYPE_BN[m.type]}{m.note ? ` · ${m.note}` : ''}<br /><span className="text-brown-soft">{m.at}</span></span>
                                    <span className={`whitespace-nowrap ${m.change < 0 ? 'text-red-700' : 'text-brown'}`}>{m.change > 0 ? '+' : ''}{m.change} → {m.balance}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}

function Stat({ label, value }) {
    return <div className="border border-beige bg-white p-5"><p className="text-xs text-brown-soft">{label}</p><p className="mt-2 font-serif text-2xl text-brown">{value}</p></div>;
}
