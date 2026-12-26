import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS = { ordered: 'অর্ডার করা', received: 'স্টক যুক্ত', cancelled: 'বাতিল' };

export default function Index({ purchases, filters }) {
    return (
        <AdminLayout title="ক্রয় ব্যবস্থাপনা">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <select value={filters.status || ''} onChange={(e) => router.get('/admin/purchases', { status: e.target.value }, { preserveState: true })} className="border border-beige bg-white px-3 py-2 text-sm">
                    <option value="">সব স্ট্যাটাস</option>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <Link href="/admin/purchases/create" className="bg-brown px-5 py-2 text-sm text-ivory">+ নতুন ক্রয় অর্ডার</Link>
            </div>
            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">ইনভয়েস</th><th>সরবরাহকারী</th><th>তারিখ</th><th>মোট</th><th>পরিশোধিত</th><th>বকেয়া</th><th>স্ট্যাটাস</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {purchases.data.length === 0 && <tr><td colSpan="7" className="px-4 py-10 text-center text-brown-soft">কোনো ক্রয় অর্ডার নেই।</td></tr>}
                        {purchases.data.map((p) => (
                            <tr key={p.id}>
                                <td className="px-4 py-3"><Link href={`/admin/purchases/${p.id}`} className="text-brown hover:underline">{p.invoice_number}</Link></td>
                                <td>{p.supplier}</td><td>{p.purchase_date}</td><td>{formatTaka(p.total_cost)}</td><td>{formatTaka(p.paid_amount)}</td><td>{formatTaka(p.due_amount)}</td><td>{STATUS[p.status]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {purchases.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
            </div>
        </AdminLayout>
    );
}
