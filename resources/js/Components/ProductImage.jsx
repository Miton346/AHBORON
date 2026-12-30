const ICONS = [
    [/hood|হুডি|sweat|সোয়েট/i, '#4a5548', 'M22 12c2-8 18-8 20 0l12 8-5 14-6-3v23H21V31l-6 3-5-14zM24 13c2 10 14 10 16 0M25 44h14l3 10H22z'],
    [/t-?shirt|টি-শার্ট|polo|পোলো|top|টপ/i, '#3f5566', 'M23 11l-13 8 6 12 6-3v26h20V28l6 3 6-12-13-8c-3 7-15 7-18 0z'],
    [/panja|পাঞ্জাবি|kurt|কুর্তি|three|থ্রি|abaya|আবায়া|modest|মডেস্ট/i, '#6b3f4a', 'M26 8l-10 7-6 22 7 2 4-14-6 31h34l-6-31 4 14 7-2-6-22-10-7c-2 5-10 5-12 0zM32 13v17'],
    [/shirt|শার্ট/i, '#2f4858', 'M24 10l-12 6-5 24 8 2 4-15v28h26V27l4 15 8-2-5-24-12-6-8 8zM32 18v37M24 10l2 11 6-3 6 3 2-11'],
    [/jean|জিন্স|trouser|ট্রাউজার/i, '#35496b', 'M20 9h24l5 47H37l-5-30-5 30H15zM20 16h24'],
    [/jacket|জ্যাকেট/i, '#3b3330', 'M24 10l-12 7-5 26 8 2 4-14v24h26V31l4 14 8-2-5-26-12-7-8 6zM32 16v39M23 43h5M36 43h5'],
    [/hijab|হিজাব|scar|স্কার্ফ/i, '#5d4a6e', 'M32 8c-14 0-18 13-16 27l-6 17c10 5 34 5 44 0l-6-17C50 21 46 8 32 8zM32 17c-7 0-9 6-9 12s4 11 9 11 9-5 9-11-2-12-9-12z'],
    [/wallet|ওয়ালেট/i, '#6a4a2f', 'M10 19h40v8h6v24H10zM10 19l32-8v8M44 36h12v7H44z'],
    [/belt|বেল্ট/i, '#4d3a2a', 'M6 27h52v11H6zM22 23h16v19H22zM30 32h8'],
    [/bag|ব্যাগ/i, '#7a4f3a', 'M14 23h36l4 31H10zM23 30V18c0-11 18-11 18 0v12'],
    [/watch|ঘড়ি/i, '#2e3440', 'M32 18a14 14 0 1 0 .1 0zM24 20l2-13h12l2 13M24 44l2 13h12l2-13M32 24v8l6 4'],
];
const FALLBACK = [null, '#4a2e1f', 'M32 22c0-4 6-3 6-8a6 6 0 0 0-12 0M32 22L8 42v4h48v-4z'];

/** The product's own photo, or a category icon until one is uploaded. */
export default function ProductImage({ src, alt, className = '' }) {
    if (src) return <img src={`/storage/${src}`} alt={alt || ''} loading="lazy" className={`object-cover ${className}`} />;

    const [, color, path] = ICONS.find(([re]) => re.test(alt || '')) || FALLBACK;

    return (
        <div aria-hidden="true" className={`flex items-center justify-center pb-[12%] ${className}`}
            style={{ background: `radial-gradient(circle at 50% 35%, ${color}cc, ${color})` }}>
            <svg viewBox="0 0 64 64" className="w-1/2 max-w-[9rem]" fill="none" stroke="#f3dfb4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={path} />
            </svg>
        </div>
    );
}
