import { Link } from '@inertiajs/react';

/**
 * The one official AHBORON logo. Use variant="light" on dark backgrounds.
 * The same files are used by the storefront, admin, invoices and receipts.
 */
export default function Logo({ variant = 'dark', className = 'h-10 w-auto', href = '/', linkClass = '' }) {
    const src = variant === 'light' ? '/assets/images/logo-horizontal-light.png' : '/assets/images/logo-horizontal.png';
    const img = <img src={src} alt="AHBORON" className={className} />;

    return href ? <Link href={href} className={`inline-block ${linkClass}`} aria-label="AHBORON হোম">{img}</Link> : img;
}
