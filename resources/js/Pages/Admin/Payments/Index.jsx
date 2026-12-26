import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { pending: 'অপেক্ষমাণ', verified: 'যাচাই হয়েছে', rejected: 'প্রত্যাখ্যাত', refunded: 'ফেরত দেওয়া' };
const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ payments, summary, filters }) {
    const apply = (patch) => router.get('/admin/payments', { ...filters, ...patch }, { preserveState: true, replace: true });

    return (
        <AdminLayout title="পেমেন্ট">
            <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-3">
                <Stat label="যাচাই করা মোট" value={formatTaka(summary.verified_total)} />
                <Stat label="যাচাই অপেক্ষমাণ" value={formatTaka(summary.pending_total)} />
                <Stat label="মোট ফেরত" value={formatTaka(summary.refunded_total)} />
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
                <input defaultValue={filters.q || ''} onKeyDown={(e) => { if (e.key === 'Enter') apply({ q: e.currentTarget.value }); }} placeholder="ট্রানজেকশন / প্রেরক / অর্ডার (Enter)" className={`${inputCls} w-72`} />
                <select value={filters.status || ''} onChange={(e) => apply({ status: e.target.value })} className={inputCls}>
                    <option value="">সব স্ট্যাটাস</option>
                    {Object.entries(STATUS_BN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={filters.method || ''} onChange={(e) => apply({ method: e.target.value })} className={inputCls}>
                    <option value="">সব পদ্ধতি</option><option value="cod">ক্যাশ অন ডেলিভারি</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ</option>
                </select>
            </div>

            <div className="space-y-3">
                {payments.data.length === 0 && <p className="py-10 text-center text-sm text-brown-soft">কোনো পেমেন্ট নেই।</p>}
                {payments.data.map((p) => <PaymentRow key={p.id} payment={p} />)}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {payments.links.map((l, i) => <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />)}
            </div>
        </AdminLayout>
    );
}

function PaymentRow({ payment: p }) {
    const refund = useForm({ amount: '', reference: '', reason: '' });
    const remaining = p.amount - p.refunded;
    const canRefund = p.status === 'verified' && remaining > 0;

    return (
        <div className="border border-beige bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                    <Link href={`/admin/orders/${p.order_id}`} className="text-brown hover:underline">{p.order_number}</Link>
                    <span className="ml-2 text-brown-soft">{p.customer}</span>
                    <p className="text-xs text-brown-soft">{p.method.toUpperCase()} · ট্রানজেকশন: {p.transaction_id || '—'} · প্রেরক: {p.sender_number || '—'}</p>
                </div>
                <div className="text-right">
                    <p className="text-brown">{formatTaka(p.amount)}</p>
                    <p className="text-xs text-brown-soft">{STATUS_BN[p.status]}{p.refunded > 0 ? ` · ফেরত ${formatTaka(p.refunded)}` : ''}</p>
                </div>
            </div>
            {canRefund && (
                <form onSubmit={(e) => { e.preventDefault(); refund.post(`/admin/payments/${p.id}/refunds`, { preserveScroll: true, onSuccess: () => refund.reset() }); }}
                    className="mt-3 grid gap-2 border-t border-beige pt-3 md:grid-cols-5">
                    <input type="number" min="0.01" step="0.01" max={remaining} className={inputCls} placeholder={`ফেরত (সর্বোচ্চ ${remaining})`} value={refund.data.amount} onChange={(e) => refund.setData('amount', e.target.value)} />
                    <input className={inputCls} placeholder="কারণ *" value={refund.data.reason} onChange={(e) => refund.setData('reason', e.target.value)} />
                    <input className={inputCls} placeholder="রেফারেন্স" value={refund.data.reference} onChange={(e) => refund.setData('reference', e.target.value)} />
                    <button disabled={refund.processing} className="border border-brown px-3 py-2 text-sm text-brown disabled:opacity-50">ফেরত রেকর্ড</button>
                    {Object.values(refund.errors).map((err, i) => <p key={i} className="text-xs text-red-700 md:col-span-5">{err}</p>)}
                </form>
            )}
            {p.status === 'pending' && (
                <p className="mt-2 text-xs text-brown-soft">যাচাই করতে <Link href={`/admin/orders/${p.order_id}`} className="text-champagne-dark">অর্ডার পাতায়</Link> যান। ক্যাশ অন ডেলিভারির ক্ষেত্রে টাকা সংগ্রহের পর যাচাই করুন।</p>
            )}
        </div>
    );
}

function Stat({ label, value }) {
    return <div className="border border-beige bg-white p-5"><p className="text-xs text-brown-soft">{label}</p><p className="mt-2 font-serif text-2xl text-brown">{value}</p></div>;
}
