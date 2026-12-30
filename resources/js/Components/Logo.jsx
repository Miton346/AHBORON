import { Link } from '@inertiajs/react';

/**
 * The one official AHBORON logo (public/assets/images/logo-horizontal.png).
 * variant="light" puts the dark-green logo on a white card so it stays readable on burgundy.
 * Same props as before: variant, className, href, linkClass.
 */
export default function Logo({ variant = 'dark', className = 'h-10 w-auto', href = '/', linkClass = '' }) {
    const img = <img src="/assets/images/logo-horizontal.png" alt="AHBORON" className={`${className} object-contain`} decoding="async" />;
    const inner = variant === 'light'
        ? <span className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm">{img}</span>
        : img;

    return href
        ? <Link href={href} className={`inline-block ${linkClass}`} aria-label="AHBORON home">{inner}</Link>
        : inner;
}
