import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ categories, groups }) {
    const create = useForm({ name_en: '', name_bn: '', group: 'men', parent_id: '', sort_order: 0, is_active: true, image: null });

    const submitCreate = (e) => {
        e.preventDefault();
        create.post('/admin/categories', { forceFormData: true, onSuccess: () => create.reset() });
    };

    const remove = (c) => {
        if (window.confirm(`“${c.name_bn}” ক্যাটাগরিটি মুছবেন?`)) router.delete(`/admin/categories/${c.id}`);
    };

    return (
        <AdminLayout title="ক্যাটাগরি">
            <form onSubmit={submitCreate} className="mb-8 grid gap-3 border border-beige bg-white p-5 md:grid-cols-6">
                <input className={inputCls} placeholder="নাম (বাংলা) *" value={create.data.name_bn} onChange={(e) => create.setData('name_bn', e.target.value)} />
                <input className={inputCls} placeholder="Name (English)" value={create.data.name_en} onChange={(e) => create.setData('name_en', e.target.value)} />
                <select className={inputCls} value={create.data.group} onChange={(e) => create.setData('group', e.target.value)}>
                    {Object.entries(groups).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input type="number" className={inputCls} placeholder="ক্রম" value={create.data.sort_order} onChange={(e) => create.setData('sort_order', e.target.value)} />
                <input type="file" accept="image/*" className="text-xs" onChange={(e) => create.setData('image', e.target.files[0] || null)} />
                <button disabled={create.processing} className="bg-brown px-4 py-2 text-sm text-ivory disabled:opacity-50">যুক্ত করুন</button>
                {Object.values(create.errors).map((err, i) => <p key={i} className="text-xs text-red-700 md:col-span-6">{err}</p>)}
            </form>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft">
                        <tr><th className="px-4 py-3">নাম</th><th>গ্রুপ</th><th>পণ্য</th><th>ক্রম</th><th>স্ট্যাটাস</th><th className="pr-4 text-right">অ্যাকশন</th></tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                        {categories.map((c) => <CategoryRow key={c.id} category={c} groups={groups} onDelete={() => remove(c)} />)}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}

function CategoryRow({ category, groups, onDelete }) {
    const form = useForm({
        name_en: category.name_en, name_bn: category.name_bn, group: category.group,
        sort_order: category.sort_order, is_active: category.is_active, image: null, parent_id: category.parent_id ?? '',
    });

    return (
        <tr>
            <td className="px-4 py-2">
                <input className={inputCls} value={form.data.name_bn} onChange={(e) => form.setData('name_bn', e.target.value)} />
                <input className={`${inputCls} mt-1 text-xs`} value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} placeholder="English" />
            </td>
            <td>
                <select className={inputCls} value={form.data.group} onChange={(e) => form.setData('group', e.target.value)}>
                    {Object.entries(groups).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
            </td>
            <td className="text-brown-soft">{category.products_count}</td>
            <td><input type="number" className={`${inputCls} w-20`} value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} /></td>
            <td>
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-brown" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />সক্রিয়</label>
                <input type="file" accept="image/*" className="mt-1 text-[10px]" onChange={(e) => form.setData('image', e.target.files[0] || null)} />
            </td>
            <td className="pr-4 text-right whitespace-nowrap">
                <button onClick={() => form.post(`/admin/categories/${category.id}`, { forceFormData: true, preserveScroll: true })} disabled={form.processing} className="mr-3 text-xs text-brown">সংরক্ষণ</button>
                <button onClick={onDelete} className="text-xs text-red-700">মুছুন</button>
            </td>
        </tr>
    );
}
