import { Link } from '@inertiajs/react';
import Price from './Price';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
    return (
        <Link href={`/products/${product.slug}`} className="group card-lift block rounded-lg">
            <div className="aspect-[3/4] overflow-hidden rounded-lg bg-cream">
                <ProductImage src={product.image} alt={product.name} className="img-zoom h-full w-full" />
            </div>
            <h3 className="mt-3 line-clamp-2 text-sm text-brown">{product.name}</h3>
            <div className="mt-1">
                <Price current={product.price} regular={product.regular_price} />
            </div>
            {!product.in_stock && <p className="mt-1 text-xs text-brown-soft">স্টক শেষ</p>}
        </Link>
    );
}
