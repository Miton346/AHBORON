import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ suppliers, stats, filters, types, districts }) {
    const form = useForm({
        supplier_name: '', business_name: '', contact_person: '', mobile: '', whatsapp: '', email: '',
        district_id: '', address: '', supplier_type: 'local_clothing_manufacturer', product_categories: [], payment_terms: '', notes: '', is_active: true,
    });

    return (
        <AdminLayout title="সরবরাহকারী">
            <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Stat label="মোট সরবরাহকারী" value={stats.total_suppliers} />
                <Stat label="সক্রিয়" value={stats.active_suppliers} />
                <Stat label="মোট ক্রয়মূল্য" value={formatTaka(stats.total_purchase_amount)} />
                <Stat label="বকেয়া পেমেন্ট" value={formatTaka(stats.outstanding_payments)} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); form.post('/admin/suppliers', { onSuccess: () => form.reset() }); }} className="mb-8 border border-beige bg-white p-5">
                <h2 className="mb-4 text-sm font-semibold text-brown">নতুন সরবরাহকারী</h2>
                <div className="grid gap-3 md:grid-cols-4">
                    <input className={inputCls} placeholder="সরবরাহকারীর নাম *" value={form.data.supplier_name} onChange={(e) => form.setData('supplier_name', e.target.value)} />
                    <input className={inputCls} placeholder="ব্যবসার নাম" value={form.data.business_name} onChange={(e) => form.setData('business_name', e.target.value)} />
                    <input className={inputCls} placeholder="যোগাযোগকারী ব্যক্তি" value={form.data.contact_person} onChange={(e) => form.setData('contact_person', e.target.value)} />
                    <select className={inputCls} value={form.data.supplier_type} onChange={(e) => form.setData('supplier_type', e.target.value)}>
                        {Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <input className={inputCls} placeholder="মোবাইল" value={form.data.mobile} onChange={(e) => form.setData('mobile', e.target.value)} />
                    <input className={inputCls} placeholder="হোয়াটসঅ্যাপ" value={form.data.whatsapp} onChange={(e) => form.setData('whatsapp', e.target.value)} />
                    <input className={inputCls} placeholder="ইমেইল" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                    <select className={inputCls} value={form.data.district_id} onChange={(e) => form.setData('district_id', e.target.value)}>
                        <option value="">জেলা</option>
                        {districts.map((d) => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
                    </select>
                    <input className={inputCls} placeholder="ঠিকানা" value={form.data.address} onChange={(e) => form.setData('address', e.target.value)} />
                    <input className={inputCls} placeholder="পেমেন্ট শর্ত (যেমন: ৩০ দিন)" value={form.data.payment_terms} onChange={(e) => form.setData('payment_terms', e.target.value)} />
                    <button disabled={form.processing} className="bg-brown px-4 py-2 text-sm text-ivory disabled:opacity-50">যুক্ত করুন</button>
                </div>
                {Object.values(form.errors).map((err, i) => <p key={i} className="mt-2 text-xs text-red-700">{err}</p>)}
                <p className="mt-3 text-xs text-brown-soft">যাচাইকৃত সরবরাহকারীর তথ্য নিজে যাচাই করে যুক্ত করুন। এখানে কোনো উদাহরণ তথ্য রাখা হয়নি।</p>
            </form>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft">
                        <tr><th className="px-4 py-3">নাম</th><th>ধরন</th><th>জেলা</th><th>মোট ক্রয়</th><th>বকেয়া</th><th>স্ট্যাটাস</th><th className="pr-4 text-right">অ্যাকশন</th></tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                        {suppliers.data.length === 0 && <tr><td colSpan="7" className="px-4 py-10 text-center text-brown-soft">কোনো সরবরাহকারী নেই।</td></tr>}
                        {suppliers.data.map((s) => (
                            <tr key={s.id}>
                                <td className="px-4 py-3"><Link href={`/admin/suppliers/${s.id}`} className="text-brown hover:underline">{s.supplier_name}</Link><div className="text-xs text-brown-soft">{s.business_name}</div></td>
                                <td className="text-xs">{types[s.supplier_type]}</td>
                                <td>{s.district || '—'}</td>
                                <td>{formatTaka(s.total_purchase)}</td>
                                <td className={s.outstanding > 0 ? 'text-champagne-dark' : ''}>{formatTaka(s.outstanding)}</td>
                                <td>{s.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</td>
                                <td className="pr-4 text-right"><Link href={`/admin/suppliers/${s.id}`} className="text-xs text-brown">প্রোফাইল</Link></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {suppliers.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
            </div>
        </AdminLayout>
    );
}

function Stat({ label, value }) {
    return (
        <div className="border border-beige bg-white p-5">
            <p className="text-xs text-brown-soft">{label}</p>
            <p className="mt-2 font-serif text-2xl text-brown">{value}</p>
        </div>
    );
}
