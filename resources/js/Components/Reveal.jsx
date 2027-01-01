import { useEffect, useRef, useState } from 'react';

/**
 * Fades in and slides up once, when the element scrolls into view.
 * `delay` is a step index: products in the same row appear one after another.
 * Motion is translate + opacity only (no rotation or tilt). Users who prefer reduced motion see the content at once.
 */
export default function Reveal({ children, delay = 0, className = '' }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduce || typeof IntersectionObserver === 'undefined') {
            setShown(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`reveal h-full ${shown ? 'is-visible' : ''} ${className}`}
            style={{ transitionDelay: `${Math.min(delay, 4) * 90}ms` }}
        >
            {children}
        </div>
    );
}
