import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatTaka } from '../../../Utils/money';

const STATUS_BN = { draft: 'Draft', active: 'Active', inactive: 'Inactive' };

export default function Index({ products, filters, categories }) {
    const apply = (patch) => router.get('/admin/products', { ...filters, ...patch }, { preserveState: true, replace: true });
    const remove = (p) => {
        if (window.confirm(`“${p.name}” Delete this product?`)) router.delete(`/admin/products/${p.id}`);
    };
    const duplicate = (p) => router.post(`/admin/products/${p.id}/duplicate`);

    return (
        <AdminLayout title="Product">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3">
                    <input defaultValue={filters.q || ''} onKeyDown={(e) => { if (e.key === 'Enter') apply({ q: e.currentTarget.value }); }}
                        placeholder="Name / SKU (Enter)" className="w-64 border border-beige bg-white px-3 py-2 text-sm" />
                    <select value={filters.status || ''} onChange={(e) => apply({ status: e.target.value })} className="border border-beige bg-white px-3 py-2 text-sm">
                        <option value="">All statuses</option>
                        {Object.entries(STATUS_BN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={filters.category_id || ''} onChange={(e) => apply({ category_id: e.target.value })} className="border border-beige bg-white px-3 py-2 text-sm">
                        <option value="">All categories</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}
                    </select>
                </div>
                <Link href="/admin/products/create" className="bg-brown px-5 py-2 text-sm text-ivory">+ New product</Link>
            </div>

            <div className="overflow-x-auto border border-beige bg-white">
                <table className="w-full min-w-[760px] text-sm">
                    <thead className="border-b border-beige text-left text-xs text-brown-soft">
                        <tr><th className="px-4 py-3">Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-right pr-4">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                        {products.data.length === 0 && <tr><td colSpan="7" className="px-4 py-10 text-center text-brown-soft">No products yet. Start with New product.</td></tr>}
                        {products.data.map((p) => (
                            <tr key={p.id} className="hover:bg-cream/60">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-10 overflow-hidden bg-cream">{p.image && <img src={`/storage/${p.image}`} alt="" className="h-full w-full object-cover" />}</div>
                                        <Link href={`/admin/products/${p.id}/edit`} className="text-brown hover:underline">{p.name}</Link>
                                    </div>
                                </td>
                                <td className="text-xs text-brown-soft">{p.sku}</td>
                                <td>{p.category}</td>
                                <td>{p.sale_price ? <><span className="line-through text-brown-soft">{formatTaka(p.price)}</span> {formatTaka(p.sale_price)}</> : formatTaka(p.price)}</td>
                                <td className={p.stock <= 5 ? 'text-red-700' : ''}>{p.stock}</td>
                                <td>{STATUS_BN[p.status]}{p.is_featured && <span className="ml-2 text-xs text-champagne-dark">★ Featured</span>}</td>
                                <td className="pr-4 text-right whitespace-nowrap">
                                    <button onClick={() => duplicate(p)} className="mr-3 text-xs text-brown-soft hover:text-brown">Copy</button>
                                    <Link href={`/admin/products/${p.id}/edit`} className="mr-3 text-xs text-brown">Edit</Link>
                                    <button onClick={() => remove(p)} className="text-xs text-red-700">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {products.links.map((l, i) => (
                    <Link key={i} href={l.url || ''} preserveScroll className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: l.label }} />
                ))}
            </div>
        </AdminLayout>
    );
}
