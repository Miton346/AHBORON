import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { pending: 'অপেক্ষমাণ', confirmed: 'নিশ্চিত', processing: 'প্রক্রিয়াধীন', shipped: 'পাঠানো', delivered: 'পৌঁছেছে', cancelled: 'বাতিল', returned: 'ফেরত' };

export default function Show({ customer, orders }) {
    const form = useForm({ status: customer.status, admin_notes: customer.admin_notes ?? '' });

    return (
        <AdminLayout title={customer.name}>
            <div className="mb-4"><Link href="/admin/customers" className="text-sm text-brown-soft">← গ্রাহক তালিকা</Link></div>
            <div className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="border border-beige bg-white">
                        <h2 className="border-b border-beige px-5 py-3 text-sm font-semibold text-brown">অর্ডার ইতিহাস</h2>
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-brown-soft"><tr><th className="px-5 py-2">অর্ডার</th><th>মোট</th><th>অর্ডার স্ট্যাটাস</th><th>পেমেন্ট</th><th>তারিখ</th></tr></thead>
                            <tbody className="divide-y divide-beige">
                                {orders.length === 0 && <tr><td colSpan="5" className="px-5 py-6 text-center text-brown-soft">কোনো অর্ডার নেই।</td></tr>}
                                {orders.map((o) => (
                                    <tr key={o.id}><td className="px-5 py-2"><Link href={`/admin/orders/${o.id}`} className="text-brown hover:underline">{o.order_number}</Link></td><td>{formatTaka(o.total)}</td><td>{STATUS_BN[o.status]}</td><td className="text-xs">{o.payment_status}</td><td className="text-xs text-brown-soft">{o.created_at}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                </div>
                <div className="space-y-6">
                    <section className="border border-beige bg-white p-5 text-sm">
                        <p className="text-brown">{customer.mobile || '—'}</p>
                        <p className="text-brown-soft">{customer.email}</p>
                        <p className="mt-2 text-brown-soft">যোগদান: {customer.joined}</p>
                        <p className="mt-2 font-semibold text-brown">মোট ব্যয়: {formatTaka(customer.total_spent)}</p>
                    </section>
                    <form onSubmit={(e) => { e.preventDefault(); form.patch(`/admin/customers/${customer.id}`, { preserveScroll: true }); }} className="space-y-3 border border-beige bg-white p-5">
                        <h2 className="text-sm font-semibold text-brown">অবস্থা ও নোট</h2>
                        <select className="w-full border border-beige px-3 py-2 text-sm" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                            <option value="active">সক্রিয়</option><option value="suspended">স্থগিত</option>
                        </select>
                        <textarea rows="4" className="w-full border border-beige px-3 py-2 text-sm" placeholder="গ্রাহক সম্পর্কে নোট" value={form.data.admin_notes} onChange={(e) => form.setData('admin_notes', e.target.value)} />
                        <button disabled={form.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">সংরক্ষণ</button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
