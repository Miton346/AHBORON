import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

export default function Index({ customers, filters }) {
    return (
        <AdminLayout title="গ্রাহক">
            <input defaultValue={filters.q || ''} onKeyDown={(e) => { if (e.key === 'Enter') router.get('/admin/customers', { q: e.currentTarget.value }, { preserveState: true }); }}
                placeholder="নাম / মোবাইল / ইমেইল (Enter)" className="mb-6 w-72 border border-beige bg-white px-3 py-2 text-sm" />
            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">নাম</th><th>মোবাইল</th><th>অর্ডার</th><th>মোট ব্যয়</th><th>স্ট্যাটাস</th><th>যোগদান</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {customers.data.length === 0 && <tr><td colSpan="6" className="px-4 py-10 text-center text-brown-soft">কোনো নিবন্ধিত গ্রাহক নেই। (অতিথি অর্ডার এখানে দেখাবে না।)</td></tr>}
                        {customers.data.map((c) => (
                            <tr key={c.id}>
                                <td className="px-4 py-3"><Link href={`/admin/customers/${c.id}`} className="text-brown hover:underline">{c.name}</Link><div className="text-xs text-brown-soft">{c.email}</div></td>
                                <td>{c.mobile || '—'}</td><td>{c.orders_count}</td><td>{formatTaka(c.total_spent)}</td>
                                <td>{c.status === 'active' ? 'সক্রিয়' : 'স্থগিত'}</td><td className="text-xs text-brown-soft">{c.joined}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {customers.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
            </div>
        </AdminLayout>
    );
}
