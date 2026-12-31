import { Link } from '@inertiajs/react';

/** Full-width campaign banner used on inner pages. Same 16:9 shape on mobile and desktop. */
export default function PageBanner({ n, href = '/products', alt = 'AHBORON collection', className = '' }) {
    return (
        <Link href={href} className={`mx-auto block max-w-7xl overflow-hidden rounded-2xl ${className}`}>
            <img
                src={`/assets/images/banners/banner-${n}.jpg`}
                alt={alt}
                loading="lazy"
                decoding="async"
                className="aspect-[16/9] w-full object-cover transition duration-700 hover:scale-[1.01]"
            />
        </Link>
    );
}
