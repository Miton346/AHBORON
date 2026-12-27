import { Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatTaka } from '../../Utils/money';

const PAYMENT = { cod: 'ক্যাশ অন ডেলিভারি', bkash: 'বিকাশ', nagad: 'নগদ' };
const PAY_STATUS = { unpaid: 'অপরিশোধিত', pending_verification: 'যাচাই অপেক্ষমাণ', paid: 'পরিশোধিত', failed: 'ব্যর্থ', refunded: 'ফেরত দেওয়া হয়েছে' };
const ORDER_STATUS = { pending: 'অপেক্ষমাণ', confirmed: 'নিশ্চিত', processing: 'প্রক্রিয়াধীন', shipped: 'পাঠানো হয়েছে', delivered: 'পৌঁছেছে', cancelled: 'বাতিল', returned: 'ফেরত' };

export default function Receipt({ order }) {
    return (
        <StoreLayout>
            <div className="px-4 pt-8 text-center">
                <p className="mx-auto flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</p>
                <h1 className="mt-3 text-2xl font-extrabold text-brown">Thank you, {order.customer_name}!</h1>
                <a href={`/orders/${order.order_number}/receipt.pdf`} className="mt-3 inline-block rounded-full bg-champagne-dark px-5 py-2.5 text-sm font-bold text-white">Download receipt (PDF)</a>
            </div>
            <div className="mx-auto max-w-3xl px-4 py-12">
                <div className="bg-white p-8 shadow-sm print:shadow-none md:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-6 border-b border-beige pb-6">
                        <div>
                            <img src="/assets/images/logo-horizontal.png" alt="AHBORON" className="h-12 w-auto" />
                            <p className="mt-1 text-xs text-brown-soft">ইনভয়েস / অর্ডার রসিদ</p>
                        </div>
                        <div className="text-right text-sm">
                            <p><span className="text-brown-soft">অর্ডার নম্বর:</span> <span className="font-semibold text-brown">{order.order_number}</span></p>
                            <p className="text-brown-soft">{order.date}</p>
                        </div>
                    </div>

                    <div className="grid gap-6 py-6 text-sm md:grid-cols-2">
                        <div>
                            <p className="mb-2 text-xs uppercase tracking-wider text-champagne-dark">গ্রাহক</p>
                            <p className="text-brown">{order.customer_name}</p>
                            <p className="text-brown-soft">{order.mobile}</p>
                            <p className="mt-2 text-brown-soft">{order.address}</p>
                            <p className="text-brown-soft">{[order.upazila, order.district].filter(Boolean).join(', ')}</p>
                        </div>
                        <div className="md:text-right">
                            <p className="mb-2 text-xs uppercase tracking-wider text-champagne-dark">পেমেন্ট ও স্ট্যাটাস</p>
                            <p>{PAYMENT[order.payment_method] ?? order.payment_method}</p>
                            <p className="text-brown-soft">পেমেন্ট: {PAY_STATUS[order.payment_status]}</p>
                            <p className="text-brown-soft">অর্ডার: {ORDER_STATUS[order.status]}</p>
                        </div>
                    </div>

                    <table className="w-full text-sm">
                        <thead className="border-y border-beige text-left text-xs text-brown-soft">
                            <tr>
                                <th className="py-2">পণ্য</th><th>SKU</th><th>সাইজ</th><th className="text-right">পরিমাণ</th><th className="text-right">দাম</th><th className="text-right">মোট</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-beige">
                            {order.items.map((i, idx) => (
                                <tr key={idx}>
                                    <td className="py-3 text-brown">{i.name}</td>
                                    <td className="text-brown-soft">{i.sku}</td>
                                    <td>{i.size || '—'}</td>
                                    <td className="text-right">{i.quantity}</td>
                                    <td className="text-right">{formatTaka(i.unit_price)}</td>
                                    <td className="text-right">{formatTaka(i.line_total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <dl className="ml-auto mt-6 w-full max-w-xs space-y-2 text-sm">
                        <div className="flex justify-between"><dt className="text-brown-soft">সাবটোটাল</dt><dd>{formatTaka(order.subtotal)}</dd></div>
                        {order.discount > 0 && <div className="flex justify-between"><dt className="text-brown-soft">ছাড়</dt><dd>-{formatTaka(order.discount)}</dd></div>}
                        <div className="flex justify-between"><dt className="text-brown-soft">ডেলিভারি চার্জ</dt><dd>{formatTaka(order.delivery_charge)}</dd></div>
                        <div className="flex justify-between border-t border-beige pt-3 text-base font-semibold"><dt>মোট</dt><dd>{formatTaka(order.total)}</dd></div>
                    </dl>

                    {order.history.length > 0 && (
                        <div className="mt-10 border-t border-beige pt-6">
                            <p className="mb-3 text-xs uppercase tracking-wider text-champagne-dark">অর্ডার ট্র্যাকিং</p>
                            <ol className="space-y-2 text-sm">
                                {order.history.map((h, i) => (
                                    <li key={i} className="flex justify-between text-brown">
                                        <span>{ORDER_STATUS[h.status] ?? h.status}</span>
                                        <span className="text-brown-soft">{h.at}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
                    <button onClick={() => window.print()} className="btn-outline">প্রিন্ট করুন</button>
                    <Link href="/products" className="btn-primary">আরও কেনাকাটা করুন</Link>
                </div>
            </div>
        </StoreLayout>
    );
}
