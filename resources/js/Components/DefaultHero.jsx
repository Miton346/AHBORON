import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ProductImage from './ProductImage';

const SLIDES = [
    ['New Season', 'for Every Day', 'Fresh shirts and easy everyday styles.', 'shirt', 'New Drop'],
    ['Ethnic Edit', 'Made to Celebrate', 'Panjabi, kurti and three piece collections.', 'panjabi', 'Cash on Delivery'],
    ['Accessories', 'Finishing Touches', 'Bags, watches, wallets and more.', 'bag', 'Easy Returns'],
];

export default function DefaultHero() {
    const [i, setI] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), 4500);
        return () => clearTimeout(t);
    }, [i, paused]);

    const [title, accent, sub, icon, badge] = SLIDES[i];

    return (
        <section className="mx-auto w-full max-w-7xl px-3 pt-4" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
            <div className="grid min-h-[17rem] grid-cols-[1.4fr_1fr] items-center gap-3 rounded-3xl bg-gradient-to-br from-cream to-[#F3EEFB] p-5 md:min-h-[24rem] md:p-12">
                <div>
                    <h1 className="text-2xl font-extrabold text-brown md:text-5xl">{title}</h1>
                    <p className="font-[Caveat] text-2xl text-champagne-dark md:text-4xl">{accent}</p>
                    <p className="mt-2 text-sm text-brown-soft md:text-base">{sub}</p>
                    <Link href="/products" className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#B5476A] to-[#9C3658] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5">Shop now →</Link>
                    <div className="mt-5 flex gap-2">
                        {SLIDES.map((s, n) => (
                            <button key={s[0]} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} className={`h-2 rounded-full transition-all ${n === i ? 'w-7 bg-champagne-dark' : 'w-2 bg-champagne'}`} />
                        ))}
                    </div>
                </div>
                <div className="text-center">
                    <ProductImage alt={icon} className="aspect-square w-full rounded-full !pb-0" />
                    <span className="mt-3 inline-block rounded-full bg-[#F4A37C] px-3 py-1 text-xs font-bold text-white">{badge}</span>
                </div>
            </div>
        </section>
    );
}
