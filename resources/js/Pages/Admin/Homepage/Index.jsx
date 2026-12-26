import { useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Index({ sections }) {
    const form = useForm({
        sections: sections.map((s) => ({ id: s.id, title_bn: s.title_bn ?? '', is_visible: s.is_visible, sort_order: s.sort_order, label: s.title_en })),
    });

    const update = (i, key, value) => {
        const next = [...form.data.sections];
        next[i] = { ...next[i], [key]: value };
        form.setData('sections', next);
    };
    const move = (i, dir) => {
        const next = [...form.data.sections];
        const j = i + dir;
        if (j < 0 || j >= next.length) return;
        [next[i], next[j]] = [next[j], next[i]];
        form.setData('sections', next.map((s, idx) => ({ ...s, sort_order: idx + 1 })));
    };

    const submit = (e) => {
        e.preventDefault();
        form.patch('/admin/homepage', { preserveScroll: true });
    };

    return (
        <AdminLayout title="হোমপেজ বিল্ডার">
            <form onSubmit={submit} className="max-w-3xl space-y-3">
                <p className="text-sm text-brown-soft">সেকশনের ক্রম পরিবর্তন করুন, চালু/বন্ধ করুন, এবং বাংলা শিরোনাম সম্পাদনা করুন। পরিবর্তন সাথে সাথে স্টোরে দেখাবে।</p>
                {form.data.sections.map((s, i) => (
                    <div key={s.id} className={`flex flex-wrap items-center gap-4 border border-beige bg-white p-4 ${!s.is_visible ? 'opacity-60' : ''}`}>
                        <div className="flex flex-col">
                            <button type="button" onClick={() => move(i, -1)} className="text-xs text-brown-soft" aria-label="উপরে">▲</button>
                            <button type="button" onClick={() => move(i, 1)} className="text-xs text-brown-soft" aria-label="নিচে">▼</button>
                        </div>
                        <span className="w-6 text-sm text-brown-soft">{i + 1}</span>
                        <div className="min-w-[160px] flex-1">
                            <p className="text-xs text-brown-soft">{s.label}</p>
                            <input className="mt-1 w-full border border-beige px-3 py-1.5 text-sm" value={s.title_bn} onChange={(e) => update(i, 'title_bn', e.target.value)} placeholder="শিরোনাম (বাংলা)" />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-brown">
                            <input type="checkbox" className="accent-brown" checked={s.is_visible} onChange={(e) => update(i, 'is_visible', e.target.checked)} />দেখান
                        </label>
                    </div>
                ))}
                <button disabled={form.processing} className="bg-brown px-6 py-2.5 text-sm text-ivory disabled:opacity-50">লেআউট সংরক্ষণ</button>
            </form>
        </AdminLayout>
    );
}
