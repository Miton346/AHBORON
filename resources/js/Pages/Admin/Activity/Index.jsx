import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Index({ logs, filters }) {
    return (
        <AdminLayout title="অ্যাক্টিভিটি লগ">
            <input defaultValue={filters.action || ''} onKeyDown={(e) => { if (e.key === 'Enter') router.get('/admin/activity', { action: e.currentTarget.value }, { preserveState: true }); }}
                placeholder="অ্যাকশন খুঁজুন (যেমন: order, refund) — Enter" className="mb-6 w-80 border border-beige bg-white px-3 py-2 text-sm" />
            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">সময়</th><th>ব্যবহারকারী</th><th>অ্যাকশন</th><th>বিষয়</th><th>বিবরণ</th><th>IP</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {logs.data.length === 0 && <tr><td colSpan="6" className="px-4 py-10 text-center text-brown-soft">কোনো লগ নেই।</td></tr>}
                        {logs.data.map((l) => (
                            <tr key={l.id}>
                                <td className="px-4 py-2 text-xs text-brown-soft whitespace-nowrap">{l.at}</td>
                                <td>{l.user}</td>
                                <td className="font-mono text-xs text-brown">{l.action}</td>
                                <td className="text-xs text-brown-soft">{l.subject || '—'}</td>
                                <td className="text-xs text-brown-soft">{l.properties ? JSON.stringify(l.properties) : ''}</td>
                                <td className="text-xs text-brown-soft">{l.ip}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {logs.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
            </div>
        </AdminLayout>
    );
}
