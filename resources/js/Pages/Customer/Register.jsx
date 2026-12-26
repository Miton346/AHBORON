import { useForm, Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';

const field = 'w-full border border-beige bg-white px-3 py-2.5 text-sm';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({ name: '', mobile: '', email: '', password: '', password_confirmation: '' });

    return (
        <StoreLayout>
            <form onSubmit={(e) => { e.preventDefault(); post('/register'); }} className="mx-auto max-w-sm space-y-4 px-4 py-16">
                <h1 className="font-serif text-2xl text-brown">নিবন্ধন</h1>
                <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="পূর্ণ নাম" className={field} />
                {errors.name && <p className="text-xs text-red-700">{errors.name}</p>}
                <input value={data.mobile} onChange={(e) => setData('mobile', e.target.value)} placeholder="মোবাইল (017XXXXXXXX)" className={field} />
                {errors.mobile && <p className="text-xs text-red-700">{errors.mobile}</p>}
                <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="ইমেইল" className={field} />
                {errors.email && <p className="text-xs text-red-700">{errors.email}</p>}
                <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} placeholder="পাসওয়ার্ড (৮+ অক্ষর, অক্ষর ও সংখ্যা)" className={field} />
                {errors.password && <p className="text-xs text-red-700">{errors.password}</p>}
                <input type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} placeholder="পাসওয়ার্ড নিশ্চিত করুন" className={field} />
                <button disabled={processing} className="btn-primary btn-block">নিবন্ধন করুন</button>
                <p className="text-center text-sm text-brown-soft">আগে থেকেই অ্যাকাউন্ট আছে? <Link href="/login" className="text-champagne-dark">লগইন</Link></p>
            </form>
        </StoreLayout>
    );
}
