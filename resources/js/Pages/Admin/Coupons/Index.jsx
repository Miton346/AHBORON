import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ coupons }) {
    const create = useForm({ code: '', type: 'percent', value: '', min_order_amount: 0, usage_limit: '', starts_at: '', expires_at: '', is_active: true });

    return (
        <AdminLayout title="কুপন">
            <form onSubmit={(e) => { e.preventDefault(); create.post('/admin/coupons', { onSuccess: () => create.reset() }); }} className="mb-8 grid gap-3 border border-beige bg-white p-5 md:grid-cols-4">
                <input className={inputCls} placeholder="কোড (যেমন EID10)" value={create.data.code} onChange={(e) => create.setData('code', e.target.value)} />
                <select className={inputCls} value={create.data.type} onChange={(e) => create.setData('type', e.target.value)}>
                    <option value="percent">শতাংশ (%)</option><option value="fixed">নির্দিষ্ট (৳)</option>
                </select>
                <input type="number" className={inputCls} placeholder="মান" value={create.data.value} onChange={(e) => create.setData('value', e.target.value)} />
                <input type="number" className={inputCls} placeholder="ন্যূনতম অর্ডার (৳)" value={create.data.min_order_amount} onChange={(e) => create.setData('min_order_amount', e.target.value)} />
                <input type="number" className={inputCls} placeholder="সর্বোচ্চ ব্যবহার (খালি = সীমাহীন)" value={create.data.usage_limit} onChange={(e) => create.setData('usage_limit', e.target.value)} />
                <label className="text-xs text-brown-soft">শুরু<input type="datetime-local" className={`${inputCls} w-full`} value={create.data.starts_at} onChange={(e) => create.setData('starts_at', e.target.value)} /></label>
                <label className="text-xs text-brown-soft">শেষ<input type="datetime-local" className={`${inputCls} w-full`} value={create.data.expires_at} onChange={(e) => create.setData('expires_at', e.target.value)} /></label>
                <button disabled={create.processing} className="bg-brown px-4 py-2 text-sm text-ivory disabled:opacity-50">কুপন তৈরি করুন</button>
                {Object.values(create.errors).map((err, i) => <p key={i} className="text-xs text-red-700 md:col-span-4">{err}</p>)}
            </form>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">কোড</th><th>ছাড়</th><th>ন্যূনতম</th><th>ব্যবহার</th><th>মেয়াদ</th><th>স্ট্যাটাস</th><th className="pr-4 text-right">অ্যাকশন</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {coupons.length === 0 && <tr><td colSpan="7" className="px-4 py-10 text-center text-brown-soft">কোনো কুপন নেই।</td></tr>}
                        {coupons.map((c) => <CouponRow key={c.id} coupon={c} />)}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}

function CouponRow({ coupon: c }) {
    const form = useForm({
        code: c.code, type: c.type, value: c.value, min_order_amount: c.min_order_amount,
        usage_limit: c.usage_limit ?? '', starts_at: c.starts_at ?? '', expires_at: c.expires_at ?? '', is_active: c.is_active,
    });

    return (
        <tr>
            <td className="px-4 py-2 font-mono text-xs text-brown">{c.code}</td>
            <td>
                <div className="flex gap-1">
                    <select className={inputCls} value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}><option value="percent">%</option><option value="fixed">৳</option></select>
                    <input type="number" className={`${inputCls} w-20`} value={form.data.value} onChange={(e) => form.setData('value', e.target.value)} />
                </div>
            </td>
            <td><input type="number" className={`${inputCls} w-24`} value={form.data.min_order_amount} onChange={(e) => form.setData('min_order_amount', e.target.value)} /></td>
            <td className="text-xs text-brown-soft">{c.times_used}{c.usage_limit ? ` / ${c.usage_limit}` : ''}</td>
            <td className="text-xs text-brown-soft">{c.expires_at ? c.expires_at.replace('T', ' ') : 'সীমাহীন'}</td>
            <td><label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-brown" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />সক্রিয়</label></td>
            <td className="pr-4 text-right whitespace-nowrap">
                <button onClick={() => form.patch(`/admin/coupons/${c.id}`, { preserveScroll: true })} className="mr-3 text-xs text-brown">সংরক্ষণ</button>
                <button onClick={() => { if (window.confirm('কুপন মুছবেন?')) router.delete(`/admin/coupons/${c.id}`); }} className="text-xs text-red-700">মুছুন</button>
            </td>
        </tr>
    );
}
