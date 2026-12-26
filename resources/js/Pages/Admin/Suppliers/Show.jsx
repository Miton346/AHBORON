import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Show({ supplier, purchases, products, types, districts }) {
    const form = useForm({
        supplier_name: supplier.supplier_name, business_name: supplier.business_name ?? '', contact_person: supplier.contact_person ?? '',
        mobile: supplier.mobile ?? '', whatsapp: supplier.whatsapp ?? '', email: supplier.email ?? '', district_id: supplier.district_id ?? '',
        address: supplier.address ?? '', supplier_type: supplier.supplier_type,
        product_categories: supplier.product_categories ?? [], payment_terms: supplier.payment_terms ?? '', notes: supplier.notes ?? '', is_active: supplier.is_active,
    });

    return (
        <AdminLayout title={supplier.supplier_name}>
            <div className="mb-6 flex flex-wrap gap-4 text-sm">
                <Link href="/admin/suppliers" className="text-brown-soft">← সরবরাহকারী তালিকা</Link>
                <span className="text-brown">মোট ক্রয়: {formatTaka(supplier.total_purchase)}</span>
                <span className={supplier.outstanding > 0 ? 'text-champagne-dark' : 'text-brown'}>বকেয়া: {formatTaka(supplier.outstanding)}</span>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white">
                        <div className="flex items-center justify-between border-b border-beige px-5 py-3">
                            <h2 className="text-sm font-semibold text-brown">ক্রয়ের ইতিহাস</h2>
                            <Link href={`/admin/purchases/create?supplier=${supplier.id}`} className="text-xs text-champagne-dark">+ নতুন ক্রয়</Link>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-brown-soft"><tr><th className="px-5 py-2">ইনভয়েস</th><th>তারিখ</th><th>মোট</th><th>বকেয়া</th><th>স্ট্যাটাস</th></tr></thead>
                            <tbody className="divide-y divide-beige">
                                {purchases.length === 0 && <tr><td colSpan="5" className="px-5 py-6 text-center text-brown-soft">কোনো ক্রয় নেই।</td></tr>}
                                {purchases.map((p) => (
                                    <tr key={p.id}><td className="px-5 py-2"><Link href={`/admin/purchases/${p.id}`} className="text-brown hover:underline">{p.invoice_number}</Link></td><td>{p.purchase_date}</td><td>{formatTaka(p.total_cost)}</td><td>{formatTaka(p.due_amount)}</td><td>{p.status}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </section>

                    <section className="border border-beige bg-white p-5">
                        <h2 className="mb-3 text-sm font-semibold text-brown">সংযুক্ত পণ্য</h2>
                        {products.length === 0 ? <p className="text-sm text-brown-soft">কোনো পণ্য সংযুক্ত নেই। পণ্য সম্পাদনায় সরবরাহকারী নির্বাচন করুন।</p> : (
                            <ul className="divide-y divide-beige text-sm">{products.map((p) => <li key={p.id} className="py-2"><Link href={`/admin/products/${p.id}/edit`} className="text-brown hover:underline">{p.name}</Link> <span className="text-xs text-brown-soft">{p.sku}</span></li>)}</ul>
                        )}
                    </section>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); form.patch(`/admin/suppliers/${supplier.id}`, { preserveScroll: true }); }} className="h-fit space-y-3 border border-beige bg-white p-5">
                    <h2 className="text-sm font-semibold text-brown">প্রোফাইল সম্পাদনা</h2>
                    <input className={inputCls} value={form.data.supplier_name} onChange={(e) => form.setData('supplier_name', e.target.value)} />
                    <input className={inputCls} placeholder="ব্যবসার নাম" value={form.data.business_name} onChange={(e) => form.setData('business_name', e.target.value)} />
                    <input className={inputCls} placeholder="যোগাযোগকারী" value={form.data.contact_person} onChange={(e) => form.setData('contact_person', e.target.value)} />
                    <input className={inputCls} placeholder="মোবাইল" value={form.data.mobile} onChange={(e) => form.setData('mobile', e.target.value)} />
                    <input className={inputCls} placeholder="হোয়াটসঅ্যাপ" value={form.data.whatsapp} onChange={(e) => form.setData('whatsapp', e.target.value)} />
                    <input className={inputCls} placeholder="ইমেইল" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                    <input className={inputCls} placeholder="পেমেন্ট শর্ত" value={form.data.payment_terms} onChange={(e) => form.setData('payment_terms', e.target.value)} />
                    <textarea rows="3" className={inputCls} placeholder="নোট" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                    <label className="flex items-center gap-2 text-sm text-brown"><input type="checkbox" className="accent-brown" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />সক্রিয়</label>
                    <button disabled={form.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">সংরক্ষণ</button>
                    <button type="button" onClick={() => { if (window.confirm('সরবরাহকারী মুছবেন? ক্রয়ের ইতিহাস থাকলে শুধু নিষ্ক্রিয় হবে।')) router.delete(`/admin/suppliers/${supplier.id}`); }} className="w-full border border-red-300 py-2 text-xs text-red-700">মুছুন / নিষ্ক্রিয় করুন</button>
                </form>
            </div>
        </AdminLayout>
    );
}
