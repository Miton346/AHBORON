import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ banners, positions }) {
    const create = useForm({ title: '', link: '', position: 'hero', sort_order: 0, starts_at: '', ends_at: '', image: null, is_active: true });

    return (
        <AdminLayout title="ব্যানার">
            <form onSubmit={(e) => { e.preventDefault(); create.post('/admin/banners', { forceFormData: true, onSuccess: () => create.reset() }); }}
                className="mb-8 grid gap-3 border border-beige bg-white p-5 md:grid-cols-4">
                <input className={inputCls} placeholder="শিরোনাম" value={create.data.title} onChange={(e) => create.setData('title', e.target.value)} />
                <input className={inputCls} placeholder="লিংক (/products?category=men)" value={create.data.link} onChange={(e) => create.setData('link', e.target.value)} />
                <select className={inputCls} value={create.data.position} onChange={(e) => create.setData('position', e.target.value)}>
                    {Object.entries(positions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input type="number" className={inputCls} placeholder="ক্রম" value={create.data.sort_order} onChange={(e) => create.setData('sort_order', e.target.value)} />
                <label className="text-xs text-brown-soft">শুরু<input type="datetime-local" className={inputCls} value={create.data.starts_at} onChange={(e) => create.setData('starts_at', e.target.value)} /></label>
                <label className="text-xs text-brown-soft">শেষ<input type="datetime-local" className={inputCls} value={create.data.ends_at} onChange={(e) => create.setData('ends_at', e.target.value)} /></label>
                <input type="file" accept="image/*" className="text-xs md:col-span-2" onChange={(e) => create.setData('image', e.target.files[0] || null)} />
                <button disabled={create.processing} className="bg-brown px-4 py-2 text-sm text-ivory disabled:opacity-50 md:col-span-4">ব্যানার যুক্ত করুন</button>
                {Object.values(create.errors).map((err, i) => <p key={i} className="text-xs text-red-700 md:col-span-4">{err}</p>)}
            </form>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {banners.length === 0 && <p className="text-sm text-brown-soft">কোনো ব্যানার নেই।</p>}
                {banners.map((b) => <BannerCard key={b.id} banner={b} positions={positions} />)}
            </div>
        </AdminLayout>
    );
}

function BannerCard({ banner, positions }) {
    const form = useForm({
        title: banner.title ?? '', link: banner.link ?? '', position: banner.position, sort_order: banner.sort_order,
        starts_at: banner.starts_at ?? '', ends_at: banner.ends_at ?? '', image: null, is_active: banner.is_active,
    });

    return (
        <div className="border border-beige bg-white">
            <img src={`/storage/${banner.image}`} alt="" className="h-36 w-full object-cover" />
            <div className="space-y-2 p-4">
                <input className={inputCls} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} placeholder="শিরোনাম" />
                <div className="grid grid-cols-2 gap-2">
                    <select className={inputCls} value={form.data.position} onChange={(e) => form.setData('position', e.target.value)}>
                        {Object.entries(positions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <input type="number" className={inputCls} value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                </div>
                <input className={inputCls} value={form.data.link} onChange={(e) => form.setData('link', e.target.value)} placeholder="লিংক" />
                <input type="file" accept="image/*" className="text-xs" onChange={(e) => form.setData('image', e.target.files[0] || null)} />
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-brown" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />সক্রিয়</label>
                <div className="flex justify-between pt-2 text-xs">
                    <button onClick={() => form.post(`/admin/banners/${banner.id}`, { forceFormData: true, preserveScroll: true })} className="text-brown">সংরক্ষণ</button>
                    <button onClick={() => { if (window.confirm('ব্যানার মুছবেন?')) router.delete(`/admin/banners/${banner.id}`); }} className="text-red-700">মুছুন</button>
                </div>
            </div>
        </div>
    );
}
