import { Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import ProductCard from '../../Components/ProductCard';
import HeroCarousel from '../../Components/HeroCarousel';

/** Top-level collection page: Men, Women, Lifestyle, New Arrivals. */
export default function Collection({ title, description, hero, products }) {
    return (
        <StoreLayout>
            <HeroCarousel banners={hero} />

            <section className="mx-auto max-w-7xl px-4 py-10">
                <div className="mb-8">
                    <h1 className="font-serif text-3xl text-brown md:text-4xl">{title}</h1>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-brown-soft">{description}</p>
                </div>

                {products.data.length === 0 ? (
                    <p className="py-20 text-center text-brown-soft">New products for {title} are coming soon.</p>
                ) : (
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                        {products.data.map((p, i) => <ProductCard key={p.id} product={p} delay={i % 4} />)}
                    </div>
                )}

                {products.links?.length > 3 && (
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
                )}
            </section>
        </StoreLayout>
    );
}
