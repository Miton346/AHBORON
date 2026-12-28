import { useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import StoreLayout from '../../Layouts/StoreLayout';

const field = 'w-full border border-beige bg-white px-3 py-2.5 text-sm focus:border-champagne focus:outline-none';

export default function Checkout({ districts, zones, upazilas, payment_methods }) {
    const { data, setData, post, processing, errors } = useForm({
        customer_name: '', mobile: '', alt_mobile: '', email: '',
        district_id: '', upazila_id: '', area: '',
        full_address: '', delivery_instructions: '',
        payment_method: 'cod', sender_number: '', transaction_id: '', coupon_code: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const needsMobile = data.payment_method !== 'cod';
    const zone = zones.find((z) => z.district_ids.includes(Number(data.district_id)));
    const districtUpazilas = upazilas.filter((u) => u.district_id === Number(data.district_id));

    const submit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        post('/checkout', { onFinish: () => setSubmitting(false) });
    };

    return (
        <StoreLayout>
            <ol className="flex justify-center gap-2 px-3 pt-4 text-xs font-bold">
                {['Cart', 'Delivery', 'Payment', 'Confirmation'].map((t, n) => (
                    <li key={t} className={`rounded-full px-3 py-1 ${n === 1 || n === 2 ? 'bg-champagne-dark text-white' : 'bg-cream text-brown'}`}>{n + 1}. {t}</li>
                ))}
            </ol>
            <form onSubmit={submit} className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-3">
                <div className="space-y-10 lg:col-span-2">
                    <section>
                        <h2 className="mb-5 font-serif text-xl text-brown">Your details</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Input label="Full name *" value={data.customer_name} onChange={(v) => setData('customer_name', v)} error={errors.customer_name} />
                            <Input label="Mobile number *" value={data.mobile} onChange={(v) => setData('mobile', v)} error={errors.mobile} placeholder="017XXXXXXXX" />
                            <Input label="Alternate mobile" value={data.alt_mobile} onChange={(v) => setData('alt_mobile', v)} error={errors.alt_mobile} />
                            <Input label="Email (optional)" value={data.email} onChange={(v) => setData('email', v)} error={errors.email} />
                        </div>
                    </section>

                    <section>
                        <h2 className="mb-5 font-serif text-xl text-brown">Delivery address</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs text-brown-soft">District *</label>
                                <select value={data.district_id} onChange={(e) => setData('district_id', e.target.value)} className={field}>
                                    <option value="">Select district</option>
                                    {districts.map((d) => <option key={d.id} value={d.id}>{d.name_en || d.name_bn}</option>)}
                                </select>
                                {errors.district_id && <p className="mt-1 text-xs text-red-700">{errors.district_id}</p>}
                                {data.district_id && (
                                    <p className="mt-1 text-xs text-brown-soft">
                                        {zone ? `Delivery charge: ৳${Number(zone.charge).toLocaleString('bn-BD')} (${zone.name_en || zone.name_bn})` : 'We do not deliver to this district yet.'}
                                    </p>
                                )}
                            </div>
                            {districtUpazilas.length > 0 && (
                                <div>
                                    <label className="mb-1 block text-xs text-brown-soft">Upazila / Thana</label>
                                    <select value={data.upazila_id} onChange={(e) => setData('upazila_id', e.target.value)} className={field}>
                                        <option value="">Select</option>
                                        {districtUpazilas.map((u) => <option key={u.id} value={u.id}>{u.name_en || u.name_bn}</option>)}
                                    </select>
                                </div>
                            )}
                            <Input label="Area" value={data.area} onChange={(v) => setData('area', v)} error={errors.area} />
                            <Input label="Full address *" value={data.full_address} onChange={(v) => setData('full_address', v)} error={errors.full_address} />
                            <div className="md:col-span-2">
                                <Input label="Delivery instructions (optional)" value={data.delivery_instructions} onChange={(v) => setData('delivery_instructions', v)} error={errors.delivery_instructions} />
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="mb-5 font-serif text-xl text-brown">Payment method</h2>
                        <div className="space-y-3">
                            {payment_methods.map((m) => (
                                <label key={m.key} className={`flex cursor-pointer items-start gap-3 border p-4 ${data.payment_method === m.key ? 'border-champagne bg-cream' : 'border-beige bg-white'}`}>
                                    <input type="radio" name="payment" checked={data.payment_method === m.key} onChange={() => setData('payment_method', m.key)} className="mt-1 accent-brown" />
                                    <div>
                                        <p className="text-sm text-brown">{m.label}</p>
                                        {m.key !== 'cod' && m.number && <p className="text-xs text-brown-soft">Number: {m.number} (Send Money)</p>}
                                    </div>
                                </label>
                            ))}
                        </div>
                        {needsMobile && (
                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                <Input label="Sender number *" value={data.sender_number} onChange={(v) => setData('sender_number', v)} error={errors.sender_number} />
                                <Input label="Transaction ID *" value={data.transaction_id} onChange={(v) => setData('transaction_id', v)} error={errors.transaction_id} />
                                <p className="md:col-span-2 text-xs text-brown-soft">We confirm your order after checking the payment. Until then it stays “pending verification”.</p>
                            </div>
                        )}
                    </section>

                    <section>
                        <h2 className="mb-5 font-serif text-xl text-brown">Coupon</h2>
                        <Input label="Coupon code (optional)" value={data.coupon_code} onChange={(v) => setData('coupon_code', v)} error={errors.coupon_code} />
                    </section>
                </div>

                <aside className="h-fit border border-beige bg-white p-6">
                    <p className="mb-4 font-serif text-xl text-brown">Order summary</p>
                    <p className="text-sm text-brown-soft">The final total is calculated when you place the order.</p>
                    {zone && <p className="mt-2 text-sm text-brown">Delivery: ৳{Number(zone.charge).toLocaleString('bn-BD')}</p>}
                    <button disabled={processing || submitting || !zone} className="btn-primary btn-block mt-6">
                        {submitting ? 'Placing order…' : 'Place order'}
                    </button>
                    <Link href="/cart" className="mt-4 block text-center text-sm text-champagne-dark">Back to cart</Link>
                </aside>
            </form>
        </StoreLayout>
    );
}

function Input({ label, value, onChange, error, placeholder }) {
    return (
        <div>
            <label className="mb-1 block text-xs text-brown-soft">{label}</label>
            <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={field} />
            {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
    );
}
