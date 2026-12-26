import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Index({ brands }) {
    const create = useForm({ name: '', is_active: true });

    return (
        <AdminLayout title="ব্র্যান্ড">
            <form onSubmit={(e) => { e.preventDefault(); create.post('/admin/brands', { onSuccess: () => create.reset('name') }); }} className="mb-8 flex flex-wrap gap-3 border border-beige bg-white p-5">
                <input className="w-72 border border-beige px-3 py-2 text-sm" placeholder="ব্র্যান্ডের নাম" value={create.data.name} onChange={(e) => create.setData('name', e.target.value)} />
                <button disabled={create.processing} className="bg-brown px-5 py-2 text-sm text-ivory disabled:opacity-50">যুক্ত করুন</button>
                {create.errors.name && <p className="w-full text-xs text-red-700">{create.errors.name}</p>}
            </form>

            <ul className="divide-y divide-beige border border-beige bg-white">
                {brands.length === 0 && <li className="px-5 py-8 text-center text-sm text-brown-soft">এখনও কোনো ব্র্যান্ড নেই।</li>}
                {brands.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                        <span className={b.is_active ? 'text-brown' : 'text-brown-soft line-through'}>{b.name}</span>
                        <div className="flex gap-4 text-xs">
                            <button onClick={() => router.patch(`/admin/brands/${b.id}`, { name: b.name, is_active: !b.is_active }, { preserveScroll: true })} className="text-brown">{b.is_active ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}</button>
                            <button onClick={() => { if (window.confirm('ব্র্যান্ড মুছবেন?')) router.delete(`/admin/brands/${b.id}`); }} className="text-red-700">মুছুন</button>
                        </div>
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
