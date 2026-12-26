import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatTaka } from '../../Utils/money';

function Stat({ label, value, note }) {
    return (
        <div className="border border-beige bg-white p-5">
            <p className="text-xs text-brown-soft">{label}</p>
            <p className="mt-2 font-serif text-2xl text-brown">{value}</p>
            {note && <p className="mt-1 text-xs text-brown-soft">{note}</p>}
        </div>
    );
}

export default function Dashboard({ stats, low_stock, recent_orders }) {
    return (
        <AdminLayout title="ড্যাশবোর্ড">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Stat label="মোট বিক্রয় (রেভিনিউ)" value={formatTaka(stats.total_revenue)} note="বাতিল ও ফেরত ছাড়া" />
                <Stat label="মোট অর্ডার" value={stats.total_orders} note={`আজ: ${stats.orders_today}`} />
                <Stat label="যাচাই অপেক্ষমাণ পেমেন্ট" value={stats.pending_verification} />
                <Stat label="সক্রিয় পণ্য" value={stats.active_products} />
                <Stat label="ক্রয় খরচ" value={formatTaka(stats.purchase_costs)} />
                <Stat label="পণ্যের মূল্য (COGS)" value={formatTaka(stats.cogs)} />
                <Stat label="ডেলিভারি খরচ" value={formatTaka(stats.delivery_costs)} note="কুরিয়ার খরচ এখনও রেকর্ড হয়নি" />
                <Stat label="আনুমানিক লাভ" value={formatTaka(stats.estimated_profit)} note="রেভিনিউ − পণ্যের মূল্য − ডেলিভারি" />
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-2">
                <section className="border border-beige bg-white">
                    <div className="flex items-center justify-between border-b border-beige px-5 py-3">
                        <h2 className="text-sm font-semibold text-brown">সাম্প্রতিক অর্ডার</h2>
                        <Link href="/admin/orders" className="text-xs text-champagne-dark">সব দেখুন</Link>
                    </div>
                    <ul className="divide-y divide-beige">
                        {recent_orders.length === 0 && <li className="px-5 py-6 text-sm text-brown-soft">এখনও কোনো অর্ডার নেই।</li>}
                        {recent_orders.map((o) => (
                            <li key={o.id} className="flex justify-between px-5 py-3 text-sm">
                                <Link href={`/admin/orders/${o.id}`} className="text-brown">{o.order_number}</Link>
                                <span className="text-brown-soft">{o.customer_name}</span>
                                <span className="text-brown">{formatTaka(o.total)}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="border border-beige bg-white">
                    <div className="border-b border-beige px-5 py-3">
                        <h2 className="text-sm font-semibold text-brown">লো-স্টক সতর্কতা</h2>
                    </div>
                    <ul className="divide-y divide-beige">
                        {low_stock.length === 0 && <li className="px-5 py-6 text-sm text-brown-soft">সব পণ্যের স্টক পর্যাপ্ত আছে।</li>}
                        {low_stock.map((v) => (
                            <li key={v.sku} className="flex justify-between px-5 py-3 text-sm">
                                <span className="text-brown">{v.name} {v.size ? `(${v.size})` : ''}</span>
                                <span className={v.stock === 0 ? 'text-red-700' : 'text-champagne-dark'}>{v.stock} টি</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </AdminLayout>
    );
}
