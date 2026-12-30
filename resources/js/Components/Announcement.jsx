import { useState } from 'react';

export default function Announcement({ text }) {
    const [closed, setClosed] = useState(false);
    if (closed) return null;

    return (
        <div className="flex items-center justify-center gap-2 bg-champagne-dark px-3 py-2 text-xs font-semibold text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 6h12v10H2zM14 10h4l4 3v3h-8M6 19h.1M18 19h.1" /></svg>
            <span className="text-center">{text || 'Cash on Delivery available all over Bangladesh'}</span>
            <button aria-label="Dismiss" onClick={() => setClosed(true)} className="ml-2 text-base leading-none">×</button>
        </div>
    );
}
