import PageBanner from '../../../Components/PageBanner';
import { Link, router } from '@inertiajs/react';
import StoreLayout from '../../../Layouts/StoreLayout';
import ProductCard from '../../../Components/ProductCard';

export default function Index({ products, filters, categories }) {
    const update = (patch) => router.get('/products', { ...filters, ...patch }, { preserveState: true, replace: true });

    return (
        <StoreLayout>
            <div className="mx-auto max-w-7xl px-4 py-10">
                <PageBanner n={5} className="mb-8" />
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <h1 className="font-serif text-3xl text-brown">{filters.q ? `Results for "${filters.q}"` : 'All products'}</h1>
                    <div className="flex gap-3">
                        <select value={filters.sort || ''} onChange={(e) => update({ sort: e.target.value })} className="border border-beige bg-white px-3 py-2 text-sm">
                            <option value="">Newest</option>
                            <option value="price_asc">Price: low to high</option>
                            <option value="price_desc">Price: high to low</option>
                        </select>
                    </div>
                </div>

                <div className="mb-8 flex flex-wrap gap-2">
                    <Link href="/products" className={`rounded-full border px-4 py-1.5 text-sm ${!filters.category ? 'border-brown bg-brown text-ivory' : 'border-beige text-brown'}`}>All</Link>
                    {categories.map((c) => (
                        <Link key={c.slug} href={`/products?category=${c.slug}`} className={`rounded-full border px-4 py-1.5 text-sm ${filters.category === c.slug ? 'border-brown bg-brown text-ivory' : 'border-beige text-brown'}`}>
                            {c.name_en || c.name_bn}
                        </Link>
                    ))}
                </div>

                {products.data.length === 0 ? (
                    <p className="py-20 text-center text-brown-soft">No products are available right now.</p>
                ) : (
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                        {products.data.map((p) => <ProductCard key={p.id} product={p} />)}
                    </div>
                )}

                <div className="mt-12 flex justify-center gap-2">
                    {products.links.map((l, i) => (
                        <Link
                            key={i}
                            href={l.url || ''}
                            preserveScroll
                            className={`px-3 py-1 text-sm ${l.active ? 'bg-brown text-ivory' : 'text-brown'} ${!l.url ? 'pointer-events-none opacity-40' : ''}`}
                            dangerouslySetInnerHTML={{ __html: l.label }}
                        />
                    ))}
                </div>
            </div>
        </StoreLayout>
    );
}
