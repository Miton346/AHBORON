import { Link } from '@inertiajs/react';
import { useState } from 'react';
import ProductCard from './ProductCard';
import ProductImage from './ProductImage';

const PROMOS = [
    ['NEW SEASON', 'Winter Edit', 'from-[#F1F2F4] to-[#E5E7EB]', 'hoodie'],
    ['LIMITED TIME', 'Style Week', 'from-[#F1F2F4] to-[#E5E7EB]', 'bag'],
];
const GROUP_NAMES = { men: 'Men', women: 'Women', lifestyle: 'Lifestyle' };
const label = (g) => GROUP_NAMES[g] || String(g).replace(/^./, (c) => c.toUpperCase());

export default function HomeShowcase({ themed = [] }) {
    const [chip, setChip] = useState('all');
    const rows = themed.filter((r) => r.products.length);
    const trending = chip === 'all' ? rows.flatMap((r) => r.products.slice(0, 3)) : rows.find((r) => r.group === chip)?.products || [];

    return (
        <div className="mx-auto w-full max-w-7xl px-3">
            <div className="grid grid-cols-2 gap-3 py-6">
                {PROMOS.map(([tag, title, bg, icon]) => (
                    <Link key={title} href="/products" className={`rounded-3xl bg-gradient-to-br ${bg} p-4 md:p-8`}>
                        <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-brown">{tag}</span>
                        <p className="mt-3 text-xl font-extrabold text-brown md:text-3xl">{title}</p>
                        <ProductImage alt={icon} className="my-3 aspect-video w-full rounded-2xl !pb-0 [&>svg]:!w-1/4" />
                        <span className="inline-block rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brown">Shop Now →</span>
                    </Link>
                ))}
            </div>

            {rows.length > 0 && (
                <section className="py-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-extrabold text-brown">Trending Now</h2>
                        <Link href="/products" className="text-sm font-bold text-champagne-dark">View All →</Link>
                    </div>
                    <div className="flex gap-2 overflow-x-auto py-3">
                        {['all', ...rows.map((r) => r.group)].map((g) => (
                            <button key={g} onClick={() => setChip(g)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${chip === g ? 'bg-champagne-dark text-white' : 'bg-gray-100 text-gray-600'}`}>
                                {g === 'all' ? 'All' : label(g)}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                        {trending.map((p, i) => <ProductCard key={p.id} product={p} delay={i % 4} />)}
                    </div>
                </section>
            )}

            {rows.map((r) => (
                <section key={r.group} className="py-4">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-lg font-extrabold text-brown">{label(r.group)} Collection</h2>
                        <Link href="/products" className="rounded-full border border-beige px-4 py-1.5 text-xs font-bold text-champagne-dark">See All</Link>
                    </div>
                    <div className="flex snap-x gap-3 overflow-x-auto pb-3">
                        {r.products.map((p) => (
                            <div key={p.id} className="w-40 shrink-0 snap-start md:w-60"><ProductCard product={p} /></div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
