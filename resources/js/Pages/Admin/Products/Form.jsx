import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const inputCls = 'w-full border border-beige bg-white px-3 py-2 text-sm focus:border-champagne focus:outline-none';
const FLAGS = [
    ['is_featured', 'Featured'], ['is_trending', 'Trending'], ['is_best_seller', 'Best seller'], ['is_new_arrival', 'New arrival'],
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
        <AdminLayout title={isEdit ? `Edit: ${product.name_bn}` : 'New product'}>
            <div className="mb-4"><Link href="/admin/products" className="text-sm text-brown-soft">← Product list</Link></div>

            <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <Card title="Product details">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Product name (Bangla) *" error={form.errors.name_bn}><input className={inputCls} value={form.data.name_bn} onChange={(e) => form.setData('name_bn', e.target.value)} /></Field>
                            <Field label="Product name (English)" error={form.errors.name_en}><input className={inputCls} value={form.data.name_en} onChange={(e) => form.setData('name_en', e.target.value)} /></Field>
                            <Field label="SKU (leave empty to generate)" error={form.errors.sku}><input className={inputCls} value={form.data.sku} onChange={(e) => form.setData('sku', e.target.value)} disabled={isEdit} /></Field>
                            <Field label="Category *" error={form.errors.category_id}>
                                <select className={inputCls} value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}
                                </select>
                            </Field>
                            <Field label="Brand" error={form.errors.brand_id}>
                                <select className={inputCls} value={form.data.brand_id} onChange={(e) => form.setData('brand_id', e.target.value)}>
                                    <option value="">— No brand —</option>
                                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </Field>
                            <Field label="Supplier" error={form.errors.supplier_id}>
                                <select className={inputCls} value={form.data.supplier_id} onChange={(e) => form.setData('supplier_id', e.target.value)}>
                                    <option value="">— None selected —</option>
                                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                                </select>
                            </Field>
                            <Field label="Status" error={form.errors.status}>
                                <select className={inputCls} value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    <option value="draft">Draft</option><option value="active">Active (shown in store)</option><option value="inactive">Inactive</option>
                                </select>
                            </Field>
                        </div>
                        <div className="mt-4 grid gap-4">
                            <Field label="Description (Bangla)" error={form.errors.description_bn}><textarea rows="5" className={inputCls} value={form.data.description_bn} onChange={(e) => form.setData('description_bn', e.target.value)} /></Field>
                            <Field label="Description (English)" error={form.errors.description_en}><textarea rows="3" className={inputCls} value={form.data.description_en} onChange={(e) => form.setData('description_en', e.target.value)} /></Field>
                        </div>
                    </Card>

                    <Card title="Price">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Regular price (৳) *" error={form.errors.regular_price}><input type="number" min="1" className={inputCls} value={form.data.regular_price} onChange={(e) => form.setData('regular_price', e.target.value)} /></Field>
                            <Field label="Sale price (৳, optional)" error={form.errors.sale_price}><input type="number" min="1" className={inputCls} value={form.data.sale_price} onChange={(e) => form.setData('sale_price', e.target.value)} /></Field>
                        </div>
                    </Card>

                    <Card title="Sizes and stock" action={<button type="button" onClick={addVariant} className="text-xs text-champagne-dark">+ Add size</button>}>
                        <div className="space-y-3">
                            {form.data.variants.map((v, i) => (
                                <div key={i} className="grid grid-cols-12 items-end gap-3">
                                    <div className="col-span-4">
                                        <label className="mb-1 block text-xs text-brown-soft">Size</label>
                                        <select className={inputCls} value={v.size || ''} onChange={(e) => setVariant(i, 'size', e.target.value)}>
                                            <option value="">One size</option>
                                            {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-span-3">
                                        <label className="mb-1 block text-xs text-brown-soft">Stock</label>
                                        <input type="number" min="0" className={inputCls} value={v.stock_quantity} onChange={(e) => setVariant(i, 'stock_quantity', e.target.value)} />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="mb-1 block text-xs text-brown-soft">Low stock limit</label>
                                        <input type="number" min="0" className={inputCls} value={v.low_stock_threshold} onChange={(e) => setVariant(i, 'low_stock_threshold', e.target.value)} />
                                    </div>
                                    <div className="col-span-2 text-right">
                                        {form.data.variants.length > 1 && <button type="button" onClick={() => removeVariant(i)} className="text-xs text-red-700">Remove</button>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {form.errors['variants'] && <p className="mt-2 text-xs text-red-700">{form.errors['variants']}</p>}
                        <p className="mt-3 text-xs text-brown-soft">Every stock change is recorded in inventory history.</p>
                    </Card>

                    <Card title="Specifications" action={<button type="button" onClick={addSpec} className="text-xs text-champagne-dark">+ Add</button>}>
                        <div className="space-y-2">
                            {form.data.specifications.length === 0 && <p className="text-sm text-brown-soft">No specifications (for example fabric, fit, care).</p>}
                            {form.data.specifications.map((s, i) => (
                                <div key={i} className="grid grid-cols-12 gap-2">
                                    <input className={`${inputCls} col-span-4`} placeholder="Feature (for example Fabric)" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} />
                                    <input className={`${inputCls} col-span-7`} placeholder="Value (for example 100% cotton)" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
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
                    <Card title="Images">
                        {!isEdit && <p className="text-sm text-brown-soft">Images can be added after saving the product.</p>}
                        {isEdit && (
                            <>
                                <div className="grid grid-cols-3 gap-2">
                                    {product.images.map((img) => (
                                        <div key={img.id} className={`relative aspect-[3/4] overflow-hidden border ${img.is_primary ? 'border-champagne' : 'border-beige'}`}>
                                            <img src={`/storage/${img.path}`} alt="" className="h-full w-full object-cover" />
                                            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-brown/80 px-1 py-1 text-[10px] text-ivory">
                                                {!img.is_primary ? <button type="button" onClick={() => router.patch(`/admin/product-images/${img.id}/primary`, {}, { preserveScroll: true })}>Make primary</button> : <span>Primary</span>}
                                                <button type="button" onClick={() => { if (window.confirm('Delete this image?')) router.delete(`/admin/product-images/${img.id}`, { preserveScroll: true }); }}>Delete</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {product.images.length === 0 && <p className="mt-2 text-sm text-brown-soft">No images yet. The store shows a placeholder.</p>}
                                <label className="mt-4 block cursor-pointer border border-dashed border-champagne p-4 text-center text-sm text-brown">
                                    Choose images (JPG/PNG/WEBP, up to 4MB, 8 at a time)
                                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadImages} className="hidden" disabled={imageForm.processing} />
                                </label>
                                {imageForm.processing && <p className="mt-2 text-xs text-brown-soft">Uploading…</p>}
                                {imageForm.errors.images && <p className="mt-2 text-xs text-red-700">{imageForm.errors.images}</p>}
                            </>
                        )}
                    </Card>

                    <Card title="Homepage and special lists">
                        <div className="space-y-2">
                            {FLAGS.map(([key, label]) => (
                                <label key={key} className="flex items-center gap-3 text-sm text-brown">
                                    <input type="checkbox" className="accent-brown" checked={form.data[key]} onChange={(e) => form.setData(key, e.target.checked)} />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </Card>

                    <Card title="Publish">
                        <button disabled={form.processing} className="w-full bg-brown py-3 text-sm text-ivory disabled:opacity-50">
                            {isEdit ? 'Save changes' : 'Create product'}
                        </button>
                        {isEdit && (
                            <div className="mt-3 flex gap-2">
                                <button type="button" onClick={() => router.post(`/admin/products/${product.id}/duplicate`)} className="flex-1 border border-brown py-2 text-xs text-brown">Duplicate</button>
                                <button type="button" onClick={() => { if (window.confirm('Delete this product?')) router.delete(`/admin/products/${product.id}`); }} className="flex-1 border border-red-300 py-2 text-xs text-red-700">Delete</button>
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
