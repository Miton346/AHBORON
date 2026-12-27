import { useForm, Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });

    return (
        <StoreLayout>
            <form onSubmit={(e) => { e.preventDefault(); post('/login'); }} className="mx-auto max-w-sm space-y-4 px-4 py-20">
                <h1 className="font-serif text-2xl text-brown">Login</h1>
                <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="Email" className="w-full border border-beige bg-white px-3 py-2.5 text-sm" />
                {errors.email && <p className="text-xs text-red-700">{errors.email}</p>}
                <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} placeholder="Password" className="w-full border border-beige bg-white px-3 py-2.5 text-sm" />
                <button disabled={processing} className="btn-primary btn-block">Log in</button>
                <p className="text-center text-sm text-brown-soft">New here? <Link href="/register" className="text-champagne-dark">Register</Link></p>
            </form>
        </StoreLayout>
    );
}
