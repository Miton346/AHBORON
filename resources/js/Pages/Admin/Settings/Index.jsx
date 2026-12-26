import { useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ values }) {
    const form = useForm({
        site_name: values.site_name ?? 'AHBORON', site_name_bn: values.site_name_bn ?? '',
        phone: values.phone ?? '', whatsapp: values.whatsapp ?? '', email: values.email ?? '', address: values.address ?? '',
        facebook: values.facebook ?? '', instagram: values.instagram ?? '', announcement_bar: values.announcement_bar ?? '',
        meta_title: values.meta_title ?? '', meta_description: values.meta_description ?? '',
        free_delivery_threshold: values.free_delivery_threshold ?? 0,
        cod_enabled: !!values.cod_enabled, bkash_enabled: !!values.bkash_enabled, nagad_enabled: !!values.nagad_enabled,
        logo: null, favicon: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/admin/settings', { forceFormData: true, preserveScroll: true });
    };

    const text = (key, label, placeholder = '') => (
        <div>
            <label className="mb-1 block text-xs text-brown-soft">{label}</label>
            <input className={inputCls} value={form.data[key]} placeholder={placeholder} onChange={(e) => form.setData(key, e.target.value)} />
            {form.errors[key] && <p className="mt-1 text-xs text-red-700">{form.errors[key]}</p>}
        </div>
    );
    const toggle = (key, label) => (
        <label className="flex items-center gap-2 text-sm text-brown"><input type="checkbox" className="accent-brown" checked={form.data[key]} onChange={(e) => form.setData(key, e.target.checked)} />{label}</label>
    );

    return (
        <AdminLayout title="ওয়েবসাইট সেটিংস">
            <form onSubmit={submit} className="max-w-4xl space-y-6">
                <Section title="ব্র্যান্ড">
                    {text('site_name', 'সাইটের নাম (English)')}
                    {text('site_name_bn', 'সাইটের নাম (বাংলা)')}
                    <div>
                        <label className="mb-1 block text-xs text-brown-soft">লোগো (PNG/SVG/WEBP, সর্বোচ্চ ১MB)</label>
                        <input type="file" accept="image/*" onChange={(e) => form.setData('logo', e.target.files[0] || null)} className="text-xs" />
                        {form.errors.logo && <p className="text-xs text-red-700">{form.errors.logo}</p>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-brown-soft">ফেভিকন (PNG, সর্বোচ্চ ৫১২KB)</label>
                        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => form.setData('favicon', e.target.files[0] || null)} className="text-xs" />
                    </div>
                </Section>

                <Section title="যোগাযোগ ও সোশ্যাল">
                    {text('phone', 'ফোন', '01XXXXXXXXX')}
                    {text('whatsapp', 'হোয়াটসঅ্যাপ (ফ্লোটিং বাটনে ব্যবহৃত)', '01XXXXXXXXX')}
                    {text('email', 'ইমেইল')}
                    {text('address', 'ঠিকানা')}
                    {text('facebook', 'Facebook URL')}
                    {text('instagram', 'Instagram URL')}
                </Section>

                <Section title="ঘোষণা ও SEO">
                    {text('announcement_bar', 'ঘোষণা বার (উপরের ব্যানার)', 'যেমন: ঢাকায় আজই ডেলিভারি')}
                    {text('meta_title', 'Meta title')}
                    {text('meta_description', 'Meta description')}
                </Section>

                <Section title="ডেলিভারি ও পেমেন্ট">
                    <div>
                        <label className="mb-1 block text-xs text-brown-soft">ফ্রি ডেলিভারি সীমা (৳, ০ = বন্ধ)</label>
                        <input type="number" min="0" className={inputCls} value={form.data.free_delivery_threshold} onChange={(e) => form.setData('free_delivery_threshold', e.target.value)} />
                    </div>
                    <div className="flex flex-wrap gap-6">
                        {toggle('cod_enabled', 'ক্যাশ অন ডেলিভারি')}
                        {toggle('bkash_enabled', 'বিকাশ')}
                        {toggle('nagad_enabled', 'নগদ')}
                    </div>
                </Section>

                <button disabled={form.processing} className="bg-brown px-8 py-3 text-sm text-ivory disabled:opacity-50">সেটিংস সংরক্ষণ</button>
            </form>
        </AdminLayout>
    );
}

function Section({ title, children }) {
    return (
        <section className="border border-beige bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold text-brown">{title}</h2>
            <div className="grid gap-4 md:grid-cols-2">{children}</div>
        </section>
    );
}
