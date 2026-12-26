import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';
const STATUS_BN = { confirmed: 'নিশ্চিত', processing: 'প্রক্রিয়াধীন', shipped: 'পাঠানো' };

export default function Index({ zones, districts, upazila_count, queue, couriers }) {
    return (
        <AdminLayout title="ডেলিভারি ব্যবস্থাপনা">
            <section className="mb-8">
                <h2 className="mb-3 text-sm font-semibold text-brown">ডেলিভারি জোন ও চার্জ</h2>
                <p className="mb-4 text-xs text-brown-soft">জেলা সঠিক জোনে নির্বাচন করুন। চেকআউটে জেলা অনুযায়ী চার্জ স্বয়ংক্রিয়ভাবে নির্ধারিত হয়। কোনো জেলা কোনো সক্রিয় জোনে না থাকলে সেখানে অর্ডার নেওয়া হবে না।</p>
                <div className="grid gap-4 xl:grid-cols-2">
                    {zones.map((z) => <ZoneCard key={z.id} zone={z} districts={districts} />)}
                </div>
            </section>

            <section className="mb-8 border border-beige bg-white p-6">
                <h2 className="text-sm font-semibold text-brown">উপজেলা আমদানি (CSV)</h2>
                <p className="mt-1 text-xs text-brown-soft">বর্তমানে {upazila_count}টি উপজেলা আছে। CSV হেডার অবশ্যই হবে: <code>district_en,upazila_en,upazila_bn</code>। যাচাই করা তালিকা ব্যবহার করুন।</p>
                <label className="mt-4 inline-block cursor-pointer border border-brown px-4 py-2 text-sm text-brown">
                    CSV ফাইল বাছাই করুন
                    <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) router.post('/admin/delivery/upazilas/import', { file }, { forceFormData: true, preserveScroll: true });
                        e.target.value = '';
                    }} />
                </label>
            </section>

            <section className="border border-beige bg-white">
                <h2 className="border-b border-beige px-5 py-3 text-sm font-semibold text-brown">ডেলিভারি সারি (নিশ্চিত/প্রক্রিয়াধীন/পাঠানো)</h2>
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="text-left text-xs text-brown-soft"><tr><th className="px-5 py-2">অর্ডার</th><th>গ্রাহক</th><th>জেলা</th><th>স্ট্যাটাস</th><th>কুরিয়ার / ট্র্যাকিং</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {queue.length === 0 && <tr><td colSpan="5" className="px-5 py-6 text-center text-brown-soft">এখন কোনো ডেলিভারি সারি নেই।</td></tr>}
                        {queue.map((o) => (
                            <tr key={o.id}>
                                <td className="px-5 py-2"><Link href={`/admin/orders/${o.id}`} className="text-brown hover:underline">{o.order_number}</Link></td>
                                <td>{o.customer}<div className="text-xs text-brown-soft">{o.mobile}</div></td>
                                <td>{o.district}</td><td>{STATUS_BN[o.status]}</td>
                                <td className="text-xs text-brown-soft">{o.courier ? `${o.courier} · ${o.tracking || 'ট্র্যাকিং নেই'}` : 'সেট করুন'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="px-5 py-3 text-xs text-brown-soft">কুরিয়ার ও ট্র্যাকিং নম্বর অর্ডার পাতায় সেট করুন। কুরিয়ার তালিকা: {couriers.join(', ')}</p>
            </section>
        </AdminLayout>
    );
}

function ZoneCard({ zone, districts }) {
    const form = useForm({
        charge: zone.charge, estimated_days: zone.estimated_days, is_active: zone.is_active, district_ids: zone.district_ids,
    });
    const toggleDistrict = (id) => {
        const has = form.data.district_ids.includes(id);
        form.setData('district_ids', has ? form.data.district_ids.filter((x) => x !== id) : [...form.data.district_ids, id]);
    };

    return (
        <form onSubmit={(e) => { e.preventDefault(); form.patch(`/admin/delivery/zones/${zone.id}`, { preserveScroll: true }); }} className="space-y-4 border border-beige bg-white p-5">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-brown">{zone.name_bn} <span className="text-xs text-brown-soft">({zone.name})</span></h3>
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-brown" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />সক্রিয়</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div><label className="mb-1 block text-xs text-brown-soft">চার্জ (৳)</label><input type="number" min="0" className={`${inputCls} w-full`} value={form.data.charge} onChange={(e) => form.setData('charge', e.target.value)} /></div>
                <div><label className="mb-1 block text-xs text-brown-soft">আনুমানিক দিন</label><input type="number" min="0" className={`${inputCls} w-full`} value={form.data.estimated_days} onChange={(e) => form.setData('estimated_days', e.target.value)} /></div>
            </div>
            <div>
                <p className="mb-2 text-xs text-brown-soft">জেলা ({form.data.district_ids.length}টি নির্বাচিত)</p>
                <div className="grid max-h-48 grid-cols-2 gap-x-3 gap-y-1 overflow-y-auto md:grid-cols-3">
                    {districts.map((d) => (
                        <label key={d.id} className="flex items-center gap-2 text-xs text-brown">
                            <input type="checkbox" className="accent-brown" checked={form.data.district_ids.includes(d.id)} onChange={() => toggleDistrict(d.id)} />{d.name_bn}
                        </label>
                    ))}
                </div>
            </div>
            <button disabled={form.processing} className="w-full bg-brown py-2 text-sm text-ivory disabled:opacity-50">সংরক্ষণ</button>
        </form>
    );
}
