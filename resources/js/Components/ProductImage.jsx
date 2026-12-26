/** Shows the product's own photo, or a neutral placeholder. Never substitutes another product's image. */
export default function ProductImage({ src, alt, className = '' }) {
    if (!src) {
        return (
            <div className={`flex items-center justify-center bg-cream text-xs text-brown-soft ${className}`}>
                ছবি শীঘ্রই আসছে
            </div>
        );
    }

    return <img src={`/storage/${src}`} alt={alt || ''} loading="lazy" className={`object-cover ${className}`} />;
}
