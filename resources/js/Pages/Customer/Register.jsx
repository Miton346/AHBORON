import { useForm, Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';

const field = 'w-full border border-beige bg-white px-3 py-2.5 text-sm';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({ name: '', mobile: '', email: '', password: '', password_confirmation: '' });

    return (
        <StoreLayout>
            <form onSubmit={(e) => { e.preventDefault(); post('/register'); }} className="mx-auto max-w-sm space-y-4 px-4 py-16">
                <h1 className="font-serif text-2xl text-brown">Register</h1>
                <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Full name" className={field} />
                {errors.name && <p className="text-xs text-red-700">{errors.name}</p>}
                <input value={data.mobile} onChange={(e) => setData('mobile', e.target.value)} placeholder="Mobile (017XXXXXXXX)" className={field} />
                {errors.mobile && <p className="text-xs text-red-700">{errors.mobile}</p>}
                <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="Email" className={field} />
                {errors.email && <p className="text-xs text-red-700">{errors.email}</p>}
                <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} placeholder="Password (8+ characters, letters and numbers)" className={field} />
                {errors.password && <p className="text-xs text-red-700">{errors.password}</p>}
                <input type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} placeholder="Confirm password" className={field} />
                <button disabled={processing} className="btn-primary btn-block">Register</button>
                <p className="text-center text-sm text-brown-soft">Already have an account? <Link href="/login" className="text-champagne-dark">Login</Link></p>
            </form>
        </StoreLayout>
    );
}
