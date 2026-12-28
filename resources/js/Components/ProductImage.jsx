/**
 * The product's own photo. Until a photo is uploaded in the admin panel, show a clean
 * neutral placeholder (soft blush with the AHBORON mark) instead of clothing icons.
 */
export default function ProductImage({ src, alt, className = '' }) {
    if (src) {
        return <img src={`/storage/${src}`} alt={alt || ''} loading="lazy" className={`object-cover ${className}`} />;
    }

    return (
        <div aria-hidden="true" className={`flex items-center justify-center bg-cream ${className}`}>
            <img src="/assets/images/logo-mark.png" alt="" loading="lazy" className="h-1/3 w-auto opacity-25" />
        </div>
    );
}
