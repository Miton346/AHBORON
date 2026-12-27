import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

const card = 'mb-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm';

export default function Inbox({ reviews, messages, subscribers }) {
    return (
        <AdminLayout title="Inbox">
            <button onClick={() => router.post('/admin/inbox/cache')} className="mb-4 rounded-full bg-champagne-dark px-4 py-2 text-sm font-bold text-white">Clear cache</button>
            <section className={card}>
                <h2 className="font-semibold">Product reviews</h2>
                {reviews.length === 0 && <p className="text-sm text-slate-400">No reviews yet.</p>}
                {reviews.map((r) => (
                    <div key={r.id} className="flex justify-between gap-3 border-t border-gray-100 py-2 text-sm">
                        <span>{r.reviewer_name} · {r.rating}★<br />{r.body}</span>
                        <button onClick={() => router.patch(`/admin/inbox/reviews/${r.id}`, {}, { preserveScroll: true })} className="shrink-0 text-champagne-dark">{r.is_approved ? 'Hide' : 'Approve'}</button>
                    </div>
                ))}
            </section>
            <section className={card}>
                <h2 className="font-semibold">Contact messages</h2>
                {messages.length === 0 && <p className="text-sm text-slate-400">No messages yet.</p>}
                {messages.map((m) => <p key={m.id} className="border-t border-gray-100 py-2 text-sm"><b>{m.name}</b> {m.mobile} ({m.status})<br />{m.body}</p>)}
            </section>
            <section className={card}>
                <div className="flex justify-between"><h2 className="font-semibold">Newsletter ({subscribers.length})</h2><a href="/admin/inbox/subscribers.csv" className="text-sm text-champagne-dark">Export CSV</a></div>
                {subscribers.map((e) => <p key={e} className="border-t border-gray-100 py-1 text-sm">{e}</p>)}
            </section>
            <Link href="/admin" className="text-sm text-slate-500">← Dashboard</Link>
        </AdminLayout>
    );
}
