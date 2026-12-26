import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';

/** Summary cards are money unless the label names a count (units, orders, categories, products). */
const isMoneyLabel = (label) =>
    /বিক্রয়|লাভ|মূল্য|খরচ|ক্রয়|বকেয়া|ফেরত|মোট|COGS/.test(label) && !/ইউনিট|সংখ্যা|অর্ডার|ক্যাটাগরি/.test(label);

export default function Index({ type, types, from, to, group, report }) {
    const go = (patch) => router.get('/admin/reports', { type, from, to, group, ...patch }, { preserveState: true, replace: true });
    const exportUrl = `/admin/reports?${new URLSearchParams({ type, from, to, group, export: 'csv' }).toString()}`;

    return (
        <AdminLayout title="রিপোর্ট ও বিশ্লেষণ">
            <div className="mb-6 flex flex-wrap gap-2">
                {Object.entries(types).map(([k, label]) => (
                    <button key={k} onClick={() => go({ type: k })} className={`border px-4 py-1.5 text-sm ${type === k ? 'border-brown bg-brown text-ivory' : 'border-beige bg-white text-brown'}`}>{label}</button>
                ))}
            </div>

            <div className="mb-6 flex flex-wrap items-end gap-3">
                {type !== 'inventory' && (
                    <>
                        <label className="text-xs text-brown-soft">শুরু<input type="date" className={`${inputCls} block`} value={from} onChange={(e) => go({ from: e.target.value })} /></label>
                        <label className="text-xs text-brown-soft">শেষ<input type="date" className={`${inputCls} block`} value={to} onChange={(e) => go({ to: e.target.value })} /></label>
                    </>
                )}
                {type === 'sales' && (
                    <select className={inputCls} value={group} onChange={(e) => go({ group: e.target.value })}>
                        <option value="day">দিন অনুযায়ী</option><option value="month">মাস অনুযায়ী</option>
                    </select>
                )}
                <a href={exportUrl} className="ml-auto border border-brown px-4 py-2 text-sm text-brown">CSV ডাউনলোড (Excel)</a>
                <button onClick={() => window.print()} className="border border-brown px-4 py-2 text-sm text-brown print:hidden">প্রিন্ট</button>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
                {report.summary.map((s, i) => (
                    <div key={i} className="border border-beige bg-white p-5">
                        <p className="text-xs text-brown-soft">{s.label}</p>
                        <p className="mt-2 font-serif text-2xl text-brown">{isMoneyLabel(s.label) ? formatTaka(s.value) : s.value}</p>
                    </div>
                ))}
            </div>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft">
                        <tr>{report.headers.map((h, i) => <th key={i} className={`px-4 py-3 ${i > 0 && /৳|সংখ্যা|ইউনিট|অর্ডার|স্টক/.test(h) ? 'text-right' : ''}`}>{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                        {report.rows.length === 0 && <tr><td colSpan={report.headers.length} className="px-4 py-10 text-center text-brown-soft">এই সময়ের জন্য কোনো তথ্য নেই।</td></tr>}
                        {report.rows.map((row, r) => (
                            <tr key={r}>
                                {row.map((cell, c) => (
                                    <td key={c} className={`px-4 py-2 ${typeof cell === 'number' ? 'text-right' : ''}`}>
                                        {typeof cell === 'number' && report.headers[c] && /৳/.test(report.headers[c]) ? formatTaka(cell) : cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-4 text-xs text-brown-soft">নেট বিক্রয় = সাবটোটাল − ছাড় (ডেলিভারি চার্জ বাদে)। COGS = বিক্রয়ের সময় গড় ক্রয়মূল্য × পরিমাণ। বাতিল ও ফেরত অর্ডার বাদ। কুরিয়ার খরচ এখনো রেকর্ড হয়নি।</p>
        </AdminLayout>
    );
}
