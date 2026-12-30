export default function Reviews({ reviews = [] }) {
    if (!reviews.length) return null;
    const average = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

    return (
        <section className="mx-auto w-full max-w-7xl px-4 py-8">
            <h2 className="text-2xl font-extrabold text-brown">Customer Reviews</h2>
            <p className="text-sm text-brown-soft">{average} out of 5 from recent reviews</p>
            <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-3">
                {reviews.map((r) => (
                    <figure key={r.id} className="w-72 shrink-0 snap-start rounded-2xl border border-beige bg-white p-4">
                        <p aria-label={`${r.rating} out of 5 stars`} className="text-[#D4A373]">{'★'.repeat(r.rating)}</p>
                        <blockquote className="my-2 text-sm text-brown-soft">{r.body}</blockquote>
                        <figcaption className="flex items-center gap-2 text-sm font-bold text-brown">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-champagne-dark">{Array.from(r.reviewer_name || '?')[0]}</span>
                            {r.reviewer_name}
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}
