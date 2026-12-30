import { Link } from '@inertiajs/react';
import { useState } from 'react';

export default function FloatingActions({ showTop, progress, whatsapp }) {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');

    return (
        <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6">
            {showTop && (
                <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })} className="h-12 w-12 rounded-full p-[3px] shadow-lg"
                    style={{ background: `conic-gradient(#18181B ${progress * 360}deg, #f3dbe2 0)` }}>
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-champagne-dark">↑</span>
                </button>
            )}
            {open && (
                <div className="w-72 rounded-2xl border border-beige bg-white p-4 shadow-2xl">
                    <p className="text-sm font-bold text-brown">Hello! How can we help?</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <Link href="/products" className="rounded-full bg-cream px-3 py-1">Browse products</Link>
                        <Link href="/contact" className="rounded-full bg-cream px-3 py-1">Contact us</Link>
                        <a href="mailto:support@ahboron.com" className="rounded-full bg-cream px-3 py-1">Email support</a>
                    </div>
                    {whatsapp && (
                        <div className="mt-3 flex gap-2">
                            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" className="min-w-0 flex-1 rounded-full border border-beige px-3 py-2 text-sm" />
                            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="rounded-full bg-champagne-dark px-3 py-2 text-sm text-white">Send</a>
                        </div>
                    )}
                </div>
            )}
            <button aria-label="Chat" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-14 w-14 items-center justify-center rounded-full bg-champagne-dark text-white shadow-lg">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" /></svg>
            </button>
        </div>
    );
}
