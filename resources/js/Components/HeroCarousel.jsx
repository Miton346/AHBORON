import { Link } from '@inertiajs/react';
import { useEffect, useState, useCallback } from 'react';
import ProductImage from './ProductImage';
import Button from './Button';
import { ChevronLeft, ChevronRight, ArrowIcon } from './Icons';

const INTERVAL_MS = 6000;
const TILES = [['Shirts', 'shirt', 'premium-shirts'], ['Panjabi', 'panjabi', 'panjabi'], ['Hijab', 'hijab', 'hijab'], ['Bags', 'bag', 'bags']];

/**
 * Automatic campaign slider. Slides come only from banners uploaded in the admin panel.
 * With no banners, it shows the brand panel instead of a stock or unrelated photo.
 */
export default function HeroCarousel({ banners }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = banners.length;

    const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
    const prev = () => setIndex((i) => (i - 1 + count) % count);

    useEffect(() => {
        if (count < 2 || paused) return undefined;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduce) return undefined;
        const id = setInterval(next, INTERVAL_MS);
        return () => clearInterval(id);
    }, [count, paused, next]);

    if (count === 0) {
        return (
            <section className="bg-brown px-4 py-14 text-center text-ivory md:py-24">
                <h1 className="mx-auto max-w-xl font-serif text-3xl leading-snug md:text-5xl">Fashion made for Bangladesh</h1>
                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-beige">Shirts, panjabi, women’s wear and everyday accessories.</p>
                <Button variant="gold" href="/products" className="mt-7" icon={<ArrowIcon />}>Shop now</Button>
                <div className="mx-auto mt-10 grid max-w-2xl grid-cols-4 gap-3">
                    {TILES.map(([label, icon, slug]) => (
                        <Link key={label} href={`/products?category=${slug}`} className="text-xs text-beige">
                            <ProductImage alt={icon} className="mb-2 aspect-square w-full rounded-full ring-1 ring-champagne-light/40 !pb-0" />
                            {label}
                        </Link>
                    ))}
                </div>
            </section>
        );
    }

    return (
        <section
            className="group relative aspect-[16/9] w-full overflow-hidden bg-brown"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            aria-roledescription="carousel"
            aria-label="Campaign slider"
        >
            {banners.map((b, i) => (
                <div
                    key={b.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                    aria-hidden={i !== index}
                >
                    <ProductImage src={b.image} alt={b.title || 'Campaign'} className="h-full w-full" />
                    {b.plain && <Link href={b.link || '/products'} aria-label={b.title || 'Shop collection'} className="absolute inset-0" tabIndex={i === index ? 0 : -1} />}
                    {!b.plain && <div className="absolute inset-0 bg-gradient-to-r from-brown-dark/70 via-brown-dark/20 to-transparent" />}
                    {!b.plain && (b.title || b.link) && (
                        <div className="absolute bottom-16 left-6 max-w-lg text-ivory md:bottom-24 md:left-16">
                            {b.title && <h2 className="font-serif text-3xl leading-tight md:text-5xl">{b.title}</h2>}
                            {b.link && (
                                <Button variant="gold" href={b.link} className="mt-6" icon={<ArrowIcon />} tabIndex={i === index ? 0 : -1}>
                                    Shop now
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            ))}

            {count > 1 && (
                <>
                    <button onClick={prev} aria-label="Previous slide" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-ivory/80 p-2 text-brown opacity-0 transition group-hover:opacity-100 hover:bg-ivory">
                        <ChevronLeft />
                    </button>
                    <button onClick={next} aria-label="Next slide" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-ivory/80 p-2 text-brown opacity-0 transition group-hover:opacity-100 hover:bg-ivory">
                        <ChevronRight />
                    </button>
                    <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
                        {banners.map((b, i) => (
                            <button
                                key={b.id}
                                onClick={() => setIndex(i)}
                                aria-label={`Slide ${i + 1}`}
                                className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-8 bg-champagne' : 'w-3 bg-ivory/60 hover:bg-ivory'}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
