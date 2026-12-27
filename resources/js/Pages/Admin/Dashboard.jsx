import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatTaka } from '../../Utils/money';

const PILL = { pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800', packed: 'bg-purple-100 text-purple-800', shipped: 'bg-indigo-100 text-indigo-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-700' };
const card = 'rounded-2xl border border-gray-100 bg-white p-4 shadow-sm';

export default function Dashboard({ kpi, chart, top, stats, recent_orders }) {
    const max = Math.max(1, ...chart.map((c) => c.total));
    const tiles = [
        ['Sales today', formatTaka(kpi.today)], ['Sales (7 days)', formatTaka(kpi.week)], ['Sales (30 days)', formatTaka(kpi.month)], ['Total revenue', formatTaka(stats.total_revenue)],
        ['Pending orders', kpi.pending], ['Delivered (30d)', kpi.delivered], ['Cancelled (30d)', kpi.cancelled], ['Total orders', stats.total_orders],
        ['Low stock', kpi.low], ['Out of stock', kpi.out], ['Payments to verify', stats.pending_verification], ['Est. profit', formatTaka(stats.estimated_profit)],
    ];

    return (
        <AdminLayout title="Dashboard">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {tiles.map(([label, value]) => (
                    <div key={label} className={card}>
                        <p className="text-[11px] font-semibold uppercase text-slate-400">{label}</p>
                        <p className="mt-1 text-xl font-bold text-slate-900">{value}</p>
                    </div>
                ))}
            </div>

            <section className={`${card} mt-4`}>
                <h2 className="font-semibold text-slate-800">Sales, last 14 days</h2>
                <div className="mt-4 flex h-40 items-end gap-1">
                    {chart.map((c) => (
                        <div key={c.day} className="flex h-full flex-1 flex-col items-center justify-end" title={`${c.day}: ${formatTaka(c.total)}`}>
                            <div className="w-full rounded-t bg-champagne-dark" style={{ height: `${(c.total / max) * 100}%`, minHeight: 2 }} />
                            <span className="mt-1 text-[9px] text-slate-400">{c.day.split(' ')[0]}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="mt-4 grid gap-4 xl:grid-cols-2">
                <section className={card}>
                    <h2 className="mb-2 font-semibold text-slate-800">Top products (30 days)</h2>
                    {top.length === 0 && <p className="text-sm text-slate-400">No sales yet.</p>}
                    {top.map((p, i) => (
                        <p key={p.name} className="flex justify-between gap-3 border-t border-gray-100 py-2 text-sm">
                            <span>#{i + 1} {p.name}</span><span className="shrink-0 text-slate-500">{p.units} pcs · {formatTaka(p.revenue)}</span>
                        </p>
                    ))}
                </section>
                <section className={card}>
                    <div className="mb-2 flex justify-between"><h2 className="font-semibold text-slate-800">Recent orders</h2><Link href="/admin/orders" className="text-sm text-champagne-dark">All orders →</Link></div>
                    {recent_orders.length === 0 && <p className="text-sm text-slate-400">No orders yet.</p>}
                    {recent_orders.map((o) => (
                        <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-2 border-t border-gray-100 py-2 text-sm">
                            <span className="min-w-0 truncate">{o.order_number} · {o.customer_name}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${PILL[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span>
                            <span className="shrink-0 font-semibold">{formatTaka(o.total)}</span>
                        </Link>
                    ))}
                </section>
            </div>
        </AdminLayout>
    );
}
