import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'border border-beige bg-white px-3 py-2 text-sm';

export default function Index({ staff, roles, role_descriptions }) {
    const create = useForm({ name: '', email: '', password: '', role: roles[roles.length - 1] || 'staff' });

    return (
        <AdminLayout title="স্টাফ ও রোল">
            <section className="mb-8 border border-beige bg-white p-6">
                <h2 className="mb-4 text-sm font-semibold text-brown">রোল ও তাদের ক্ষমতা</h2>
                <dl className="grid gap-3 md:grid-cols-2">
                    {Object.entries(role_descriptions).filter(([r]) => roles.includes(r) || r === 'super-admin').map(([r, d]) => (
                        <div key={r} className="text-sm"><dt className="font-mono text-xs text-champagne-dark">{r}</dt><dd className="text-brown-soft">{d}</dd></div>
                    ))}
                </dl>
            </section>

            <form onSubmit={(e) => { e.preventDefault(); create.post('/admin/staff', { onSuccess: () => create.reset('name', 'email', 'password') }); }}
                className="mb-8 grid gap-3 border border-beige bg-white p-5 md:grid-cols-5">
                <input className={inputCls} placeholder="নাম" value={create.data.name} onChange={(e) => create.setData('name', e.target.value)} />
                <input type="email" className={inputCls} placeholder="ইমেইল" value={create.data.email} onChange={(e) => create.setData('email', e.target.value)} />
                <input type="password" className={inputCls} placeholder="পাসওয়ার্ড (১২+ অক্ষর)" value={create.data.password} onChange={(e) => create.setData('password', e.target.value)} />
                <select className={inputCls} value={create.data.role} onChange={(e) => create.setData('role', e.target.value)}>
                    {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <button disabled={create.processing} className="bg-brown px-4 py-2 text-sm text-ivory disabled:opacity-50">স্টাফ যুক্ত করুন</button>
                {Object.values(create.errors).map((err, i) => <p key={i} className="text-xs text-red-700 md:col-span-5">{err}</p>)}
            </form>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft"><tr><th className="px-4 py-3">নাম</th><th>ইমেইল</th><th>রোল</th><th>স্ট্যাটাস</th><th className="pr-4 text-right">পরিবর্তন</th></tr></thead>
                    <tbody className="divide-y divide-beige">
                        {staff.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-brown-soft">কোনো স্টাফ নেই।</td></tr>}
                        {staff.map((u) => <StaffRow key={u.id} user={u} roles={roles} />)}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}

function StaffRow({ user, roles }) {
    const form = useForm({ role: user.role || 'staff', status: user.status });
    const dirty = form.data.role !== user.role || form.data.status !== user.status;

    return (
        <tr>
            <td className="px-4 py-2 text-brown">{user.name}{user.is_self && <span className="ml-2 text-xs text-champagne-dark">(আপনি)</span>}</td>
            <td className="text-brown-soft">{user.email}</td>
            <td>
                <select className={inputCls} disabled={user.is_self} value={form.data.role} onChange={(e) => form.setData('role', e.target.value)}>
                    {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
            </td>
            <td>
                <select className={inputCls} disabled={user.is_self} value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                    <option value="active">সক্রিয়</option><option value="suspended">স্থগিত</option>
                </select>
            </td>
            <td className="pr-4 text-right">
                {!user.is_self && (
                    <button disabled={!dirty || form.processing} onClick={() => form.patch(`/admin/staff/${user.id}`, { preserveScroll: true })} className="text-xs text-brown disabled:opacity-30">সংরক্ষণ</button>
                )}
            </td>
        </tr>
    );
}
