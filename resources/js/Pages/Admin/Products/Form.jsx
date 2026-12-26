import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm focus:border-champagne focus:outline-none';
const FLAGS = [
    ['is_featured', 'ফিচার্ড'], ['is_trending', 'ট্রেন্ডিং'], ['is_best_seller', 'বেস্ট সেলার'], ['is_new_arrival', 'নতুন আগমন'],
];

export default function Form({ product, categories, brands, suppliers, sizes }) {
    const isEdit = !!product;
    const form = useForm({
        name_bn: product?.name_bn ?? '',
        name_en: product?.name_en ?? '',
        sku: product?.sku ?? '',
        category_id: product?.category_id ?? categories[0]?.id ?? '',
        brand_id: product?.brand_id ?? '',
        supplier_id: product?.supplier_id ?? '',
        description_bn: product?.description_bn ?? '',
        description_en: product?.description_en ?? '',
        specifications: product?.specifications ?? [],
        regular_price: product?.regular_price ?? '',
        sale_price: product?.sale_price ?? '',
        status: product?.status ?? 'draft',
        is_featured: product?.is_featured ?? false,
        is_trending: product?.is_trending ?? false,
        is_best_seller: product?.is_best_seller ?? false,
        is_new_arrival: product?.is_new_arrival ?? false,
        meta_title: product?.meta_title ?? '',
        meta_description: product?.meta_description ?? '',
        variants: product?.variants ?? [{ size: 'M', stock_quantity: 0, low_stock_threshold: 5 }],
    });

    const imageForm = useForm({ images: [] });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) form.patch(`/admin/products/${product.id}`, { preserveScroll: true });
        else form.post('/admin/products');
    };

    const setVariant = (i, key, value) => {
        const next = [...form.data.variants];
        next[i] = { ...next[i], [key]: value };
        form.setData('variants', next);
    };
    const addVariant = () => form.setData('variants', [...form.data.variants, { size: '', stock_quantity: 0, low_stock_threshold: 5 }]);
    const removeVariant = (i) => form.setData('variants', form.data.variants.filter((_, idx) => idx !== i));

    const setSpec = (i, key, value) => {
        const next = [...form.data.specifications];
        next[i] = { ...next[i], [key]: value };
        form.setData('specifications', next);
    };
    const addSpec = () => form.setData('specifications', [...form.data.specifications, { label: '', value: '' }]);
    const removeSpec = (i) => form.setData('specifications', form.data.specifications.filter((_, idx) => idx !== i));

    const uploadImages = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        imageForm.setData('images', files);
        imageForm.post(`/admin/products/${product.id}/images`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => imageForm.reset('images'),
        });
        e.target.value = '';
    };

    return (
        <AdminLayout title={isEdit ? `সম্পাদনা: ${product.name_bn}` : 'নতুন পণ্য'}>
            <div className="mb-4"><Link href="/admin/products" className="text-sm text-brown-soft">← পণ্য তালিকা</Link></div>

            <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <Card title="পণ্যের তথ্য">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="পণ্যের নাম (বাংলা) *" error={form.errors.name_bn}><input className={inputCls} value={form.data.name_bn} onChange={(e) => form.setData('name_bn', e.target.value)} /></Field>
                            <Field label="পণ্যের নাম (English)" error={form.errors.name_en}><input className={inputCls} value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} /></Field>
                            <Field label="SKU (খালি রাখলে স্বয়ংক্রিয়)" error={form.errors.sku}><input className={inputCls} value={form.data.sku} onChange={(e) => form.setData('sku', e.target.value)} disabled={isEdit} /></Field>
                            <Field label="ক্যাটাগরি *" error={form.errors.category_id}>
                                <select className={inputCls} value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}
                                </select>
                            </Field>
                            <Field label="ব্র্যান্ড" error={form.errors.brand_id}>
                                <select className={inputCls} value={form.data.brand_id} onChange={(e) => form.setData('brand_id', e.target.value)}>
                                    <option value="">— ব্র্যান্ড নেই —</option>
                                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </Field>
                            <Field label="সরবরাহকারী" error={form.errors.supplier_id}>
                                <select className={inputCls} value={form.data.supplier_id} onChange={(e) => form.setData('supplier_id', e.target.value)}>
                                    <option value="">— নির্বাচন নেই —</option>
                                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                                </select>
                            </Field>
                            <Field label="স্ট্যাটাস" error={form.errors.status}>
                                <select className={inputCls} value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    <option value="draft">খসড়া</option><option value="active">সক্রিয় (স্টোরে দেখাবে)</option><option value="inactive">নিষ্ক্রিয়</option>
                                </select>
                            </Field>
                        </div>
                        <div className="mt-4 grid gap-4">
                            <Field label="বিবরণ (বাংলা)" error={form.errors.description_bn}><textarea rows="5" className={inputCls} value={form.data.description_bn} onChange={(e) => form.setData('description_bn', e.target.value)} /></Field>
                            <Field label="Description (English)" error={form.errors.description_en}><textarea rows="3" className={inputCls} value={form.data.description_en} onChange={(e) => form.setData('description_en', e.target.value)} /></Field>
                        </div>
                    </Card>

                    <Card title="মূল্য">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="নিয়মিত মূল্য (৳) *" error={form.errors.regular_price}><input type="number" min="1" className={inputCls} value={form.data.regular_price} onChange={(e) => form.setData('regular_price', e.target.value)} /></Field>
                            <Field label="বিক্রয় মূল্য (৳, ঐচ্ছিক)" error={form.errors.sale_price}><input type="number" min="1" className={inputCls} value={form.data.sale_price} onChange={(e) => form.setData('sale_price', e.target.value)} /></Field>
                        </div>
                    </Card>

                    <Card title="সাইজ ও স্টক" action={<button type="button" onClick={addVariant} className="text-xs text-champagne-dark">+ সাইজ যোগ</button>}>
                        <div className="space-y-3">
                            {form.data.variants.map((v, i) => (
                                <div key={i} className="grid grid-cols-12 items-end gap-3">
                                    <div className="col-span-4">
                                        <label className="mb-1 block text-xs text-brown-soft">সাইজ</label>
                                        <select className={inputCls} value={v.size || ''} onChange={(e) => setVariant(i, 'size', e.target.value)}>
                                            <option value="">একক</option>
                                            {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-span-3">
                                        <label className="mb-1 block text-xs text-brown-soft">স্টক</label>
                                        <input type="number" min="0" className={inputCls} value={v.stock_quantity} onChange={(e) => setVariant(i, 'stock_quantity', e.target.value)} />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="mb-1 block text-xs text-brown-soft">লো-স্টক সীমা</label>
                                        <input type="number" min="0" className={inputCls} value={v.low_stock_threshold} onChange={(e) => setVariant(i, 'low_stock_threshold', e.target.value)} />
                                    </div>
                                    <div className="col-span-2 text-right">
                                        {form.data.variants.length > 1 && <button type="button" onClick={() => removeVariant(i)} className="text-xs text-red-700">সরান</button>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {form.errors['variants'] && <p className="mt-2 text-xs text-red-700">{form.errors['variants']}</p>}
                        <p className="mt-3 text-xs text-brown-soft">স্টক বাড়ালে বা কমালে প্রতিটি পরিবর্তন ইনভেন্টরি হিস্ট্রিতে রেকর্ড হয়।</p>
                    </Card>

                    <Card title="স্পেসিফিকেশন" action={<button type="button" onClick={addSpec} className="text-xs text-champagne-dark">+ যোগ করুন</button>}>
                        <div className="space-y-2">
                            {form.data.specifications.length === 0 && <p className="text-sm text-brown-soft">কোনো স্পেসিফিকেশন নেই (যেমন: কাপড়, ফিট, যত্ন)।</p>}
                            {form.data.specifications.map((s, i) => (
                                <div key={i} className="grid grid-cols-12 gap-2">
                                    <input className={`${inputCls} col-span-4`} placeholder="বৈশিষ্ট্য (যেমন: কাপড়)" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} />
                                    <input className={`${inputCls} col-span-7`} placeholder="মান (যেমন: ১০০% কটন)" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
                                    <button type="button" onClick={() => removeSpec(i)} className="col-span-1 text-xs text-red-700">×</button>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card title="SEO">
                        <div className="grid gap-4">
                            <Field label="Meta title" error={form.errors.meta_title}><input className={inputCls} value={form.data.meta_title} onChange={(e) => form.setData('meta_title', e.target.value)} /></Field>
                            <Field label="Meta description" error={form.errors.meta_description}><textarea rows="2" className={inputCls} value={form.data.meta_description} onChange={(e) => form.setData('meta_description', e.target.value)} /></Field>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card title="ছবি">
                        {!isEdit && <p className="text-sm text-brown-soft">পণ্য সংরক্ষণের পর ছবি যুক্ত করা যাবে।</p>}
                        {isEdit && (
                            <>
                                <div className="grid grid-cols-3 gap-2">
                                    {product.images.map((img) => (
                                        <div key={img.id} className={`relative aspect-[3/4] overflow-hidden border ${img.is_primary ? 'border-champagne' : 'border-beige'}`}>
                                            <img src={`/storage/${img.path}`} alt="" className="h-full w-full object-cover" />
                                            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-brown/80 px-1 py-1 text-[10px] text-ivory">
                                                {!img.is_primary ? <button type="button" onClick={() => router.patch(`/admin/product-images/${img.id}/primary`, {}, { preserveScroll: true })}>প্রধান করুন</button> : <span>প্রধান</span>}
                                                <button type="button" onClick={() => { if (window.confirm('ছবিটি মুছবেন?')) router.delete(`/admin/product-images/${img.id}`, { preserveScroll: true }); }}>মুছুন</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {product.images.length === 0 && <p className="mt-2 text-sm text-brown-soft">এখনও কোনো ছবি নেই। স্টোরে “ছবি শীঘ্রই আসছে” দেখাবে।</p>}
                                <label className="mt-4 block cursor-pointer border border-dashed border-champagne p-4 text-center text-sm text-brown">
                                    ছবি বেছে নিন (JPG/PNG/WEBP, সর্বোচ্চ ৪MB, একসাথে ৮টি পর্যন্ত)
                                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadImages} className="hidden" disabled={imageForm.processing} />
                                </label>
                                {imageForm.processing && <p className="mt-2 text-xs text-brown-soft">আপলোড হচ্ছে…</p>}
                                {imageForm.errors.images && <p className="mt-2 text-xs text-red-700">{imageForm.errors.images}</p>}
                            </>
                        )}
                    </Card>

                    <Card title="হোমপেজ ও বিশেষ তালিকা">
                        <div className="space-y-2">
                            {FLAGS.map(([key, label]) => (
                                <label key={key} className="flex items-center gap-3 text-sm text-brown">
                                    <input type="checkbox" className="accent-brown" checked={form.data[key]} onChange={(e) => form.setData(key, e.target.checked)} />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </Card>

                    <Card title="প্রকাশ">
                        <button disabled={form.processing} className="w-full bg-brown py-3 text-sm text-ivory disabled:opacity-50">
                            {isEdit ? 'পরিবর্তন সংরক্ষণ' : 'পণ্য তৈরি করুন'}
                        </button>
                        {isEdit && (
                            <div className="mt-3 flex gap-2">
                                <button type="button" onClick={() => router.post(`/admin/products/${product.id}/duplicate`)} className="flex-1 border border-brown py-2 text-xs text-brown">কপি করুন</button>
                                <button type="button" onClick={() => { if (window.confirm('পণ্যটি মুছবেন?')) router.delete(`/admin/products/${product.id}`); }} className="flex-1 border border-red-300 py-2 text-xs text-red-700">মুছুন</button>
                            </div>
                        )}
                    </Card>
                </div>
            </form>
        </AdminLayout>
    );
}

function Card({ title, action, children }) {
    return (
        <section className="border border-beige bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-brown">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function Field({ label, error, children }) {
    return (
        <div>
            <label className="mb-1 block text-xs text-brown-soft">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
    );
}
