import { Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import ProductCard from '../../Components/ProductCard';
import ProductImage from '../../Components/ProductImage';
import HeroCarousel from '../../Components/HeroCarousel';
import Button from '../../Components/Button';
import { ArrowIcon } from '../../Components/Icons';

const PRODUCT_SECTIONS = ['trending', 'new_arrivals', 'best_sellers', 'featured'];

/** Renders the homepage in the order and visibility the admin set in the Homepage Builder. */
const TITLES = { categories: 'Shop by category', newsletter: 'Stay updated', trending: 'Trending', new_arrivals: 'New arrivals', best_sellers: 'Best sellers', featured: 'Featured' };

export default function Home({ layout, banners, categories, sections }) {
    return (
        <StoreLayout>
            {layout.map((block) => {
                if (block.key === 'hero') return <HeroBlock key="hero" banners={banners.hero} />;
                if (block.key === 'categories') return <CategoryBlock key="categories" categories={categories} title={TITLES[block.key] || block.title} />;
                if (block.key === 'promo') return <PromoBlock key="promo" banners={banners.promo} />;
                if (block.key === 'newsletter') return <NewsletterBlock key="newsletter" title={TITLES[block.key] || block.title} />;
                if (PRODUCT_SECTIONS.includes(block.key) && sections[block.key]?.length > 0) {
                    return <ProductBlock key={block.key} title={TITLES[block.key] || block.title} products={sections[block.key]} />;
                }
                return null;
            })}
        </StoreLayout>
    );
}

function HeroBlock({ banners }) {
    return <HeroCarousel banners={banners} />;
}

function PromoBlock({ banners }) {
    if (!banners.length) return null;
    return (
        <section className="mx-auto grid max-w-7xl gap-4 px-4 py-12 md:grid-cols-2">
            {banners.map((b) => (
                <Link key={b.id} href={b.link || '/products'} className="block overflow-hidden">
                    <ProductImage src={b.image} alt={b.title} className="aspect-[16/7] w-full" />
                </Link>
            ))}
        </section>
    );
}

function CategoryBlock({ categories, title }) {
    if (!categories.length) return null;
    return (
        <section className="mx-auto max-w-7xl px-4 py-14">
            <h2 className="mb-8 text-center font-serif text-2xl text-brown">{title}</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {categories.map((c) => (
                    <Link key={c.id} href={`/products?category=${c.slug}`} className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-beige">
                        <ProductImage src={c.image} alt={(c.name_en || c.name_bn)} className="img-zoom h-full w-full" />
                        <div className="absolute inset-0 bg-gradient-to-t from-brown-dark/80 via-brown-dark/10 to-transparent opacity-80 transition duration-500 group-hover:opacity-100" />
                        <div className="absolute inset-x-0 bottom-0 p-4 text-left text-ivory">
                            <p className="font-serif text-lg leading-tight">{(c.name_en || c.name_bn)}</p>
                            <span className="mt-1 inline-flex items-center gap-1.5 text-xs tracking-wide text-champagne-light opacity-0 transition duration-500 group-hover:opacity-100">
                                Shop now <ArrowIcon width={14} height={14} />
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function ProductBlock({ title, products }) {
    return (
        <section className="mx-auto max-w-7xl px-4 py-12">
            <div className="mb-8 flex items-end justify-between">
                <h2 className="font-serif text-2xl text-brown">{title}</h2>
                <Button variant="ghost" href="/products" icon={<ArrowIcon />}>View all</Button>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
        </section>
    );
}

function NewsletterBlock({ title }) {
    return (
        <section className="bg-cream py-14 text-center">
            <p className="font-serif text-xl text-brown">{title}</p>
            <p className="mt-2 text-sm text-brown-soft">Be first to hear about new collections and offers.</p>
            <form className="mx-auto mt-6 flex max-w-md gap-2 px-4" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="Enter your email" className="flex-1 border border-beige bg-white px-4 py-2 text-sm" />
                <Button variant="primary" className="px-6">Subscribe</Button>
            </form>
        </section>
    );
}
