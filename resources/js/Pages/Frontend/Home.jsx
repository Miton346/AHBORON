import { Link } from '@inertiajs/react';
import StoreLayout from '../../Layouts/StoreLayout';
import ProductCard from '../../Components/ProductCard';
import ProductImage from '../../Components/ProductImage';
import Reviews from '../../Components/Reviews';
import HomeShowcase from '../../Components/HomeShowcase';
import HeroCarousel from '../../Components/HeroCarousel';
import Button from '../../Components/Button';
import { ArrowIcon } from '../../Components/Icons';

/** Storefront banners used until campaign banners are uploaded in the admin panel. */
const HERO_FALLBACK = [1, 2, 4, 6].map((n) => ({ id: `fallback-${n}`, image: `/assets/images/banners/banner-${n}.jpg`, plain: true, link: '/products', title: 'AHBORON collection' }));

const PRODUCT_SECTIONS = ['trending', 'new_arrivals', 'best_sellers', 'featured'];

/** Renders the homepage in the order and visibility the admin set in the Homepage Builder. */
const TITLES = { categories: 'Shop by category', newsletter: 'Stay updated', trending: 'Trending', new_arrivals: 'New arrivals', best_sellers: 'Best sellers', featured: 'Featured' };

export default function Home({ layout, banners, categories, sections, themed, reviews }) {
    return (
        <StoreLayout>
            {layout.map((block) => {
                if (block.key === 'hero') return <HeroBlock key="hero" banners={banners.hero} />;
                if (block.key === 'categories') return <CategoryBlock key="categories" categories={categories} title={TITLES[block.key] || block.title} />;
                if (block.key === 'promo') return <PromoBlock key="promo" banners={banners.promo} />;
                if (PRODUCT_SECTIONS.includes(block.key) && sections[block.key]?.length > 0) {
                    return <ProductBlock key={block.key} title={TITLES[block.key] || block.title} products={sections[block.key]} />;
                }
                return null;
            })}
            <HomeShowcase themed={themed} />
            <Reviews reviews={reviews} />
        </StoreLayout>
    );
}

function HeroBlock({ banners }) {
    return (
        <>
            <HeroCarousel banners={banners.length ? banners : HERO_FALLBACK} />
            <ul className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-3 px-3 pt-4 md:grid-cols-4">
                {['Cash on Delivery', '7-Day Easy Returns', 'Authentic Products', 'Fast Delivery'].map((t) => (
                    <li key={t} className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white p-3 text-xs font-bold text-brown shadow-sm">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-champagne-dark">✓</span>
                        {t}
                    </li>
                ))}
            </ul>
        </>
    );
}

function PromoBlock({ banners }) {
    if (!banners.length) {
        return (
            <section className="mx-auto max-w-7xl px-4 py-12">
                <Link href="/products" className="block overflow-hidden rounded-2xl">
                    <img src="/assets/images/banners/banner-3.jpg" alt="Step into style with AHBORON" loading="lazy" className="aspect-[2.67/1] w-full object-cover" />
                </Link>
            </section>
        );
    }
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
        <section className="mx-auto w-full max-w-7xl py-8">
            <div className="mb-5 px-4"><h2 className="font-serif text-2xl text-brown">{title}</h2><span aria-hidden="true" className="mt-2 block h-px w-12 bg-champagne" /></div>
            <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-3">
                {categories.map((c) => (
                    <Link key={c.id} href={`/products?category=${c.slug}`} className="group w-24 shrink-0 snap-start text-center md:w-36">
                        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-beige">
                            <ProductImage src={c.image} alt={(c.name_en || c.name_bn)} className="img-zoom h-full w-full" />
                        </div>
                        <p className="mt-2 text-xs font-semibold text-brown md:text-sm">{c.name_en || c.name_bn}</p>
                    </Link>
                ))}
                <Link href="/products?sale=1" className="w-24 shrink-0 snap-start md:w-36">
                    <span className="flex aspect-[4/5] flex-col items-center justify-center rounded-2xl bg-[#111214] text-center text-white">
                        <b className="text-xl">SALE</b>
                        <span className="text-xs">Deals now</span>
                    </span>
                </Link>
            </div>
        </section>
    );
}

function ProductBlock({ title, products }) {
    return (
        <section className="mx-auto max-w-7xl px-4 py-12">
            <div className="mb-8 flex items-end justify-between">
                <div><h2 className="font-serif text-2xl text-brown">{title}</h2><span aria-hidden="true" className="mt-2 block h-px w-12 bg-champagne" /></div>
                <Button variant="ghost" href="/products" icon={<ArrowIcon />}>View all</Button>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                {products.map((p, i) => <ProductCard key={p.id} product={p} delay={i % 4} />)}
            </div>
        </section>
    );
}

