// Lucide-style outline icons (24px grid, 1.8 stroke), inlined so no extra package is needed.
const PATHS = {
    menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
    x: ['M18 6 6 18', 'M6 6l12 12'],
    search: ['M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M21 21l-4.3-4.3'],
    heart: ['M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z'],
    bag: ['M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
    user: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'],
    home: ['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
    grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
    chevron: ['M9 18l6-6-6-6'],
    tag: ['M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z', 'M7 7h.01'],
    sparkles: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z', 'M19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z'],
    percent: ['M19 5L5 19', 'M6.5 6.5a1.5 1.5 0 1 0 0 .01z', 'M17.5 17.5a1.5 1.5 0 1 0 0 .01z'],
    layers: ['M12 2l10 5-10 5L2 7z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
    shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
    truck: ['M1 3h15v13H1z', 'M16 8h4l3 3v5h-7z', 'M5.5 16.5a2 2 0 1 0 0 .01z', 'M18.5 16.5a2 2 0 1 0 0 .01z'],
    phone: ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z'],
    mail: ['M4 4h16v16H4z', 'M22 6l-10 7L2 6'],
    headset: ['M3 14v-2a9 9 0 0 1 18 0v2', 'M21 19a2 2 0 0 1-2 2h-3v-7h3a2 2 0 0 1 2 2z', 'M3 19a2 2 0 0 0 2 2h3v-7H5a2 2 0 0 0-2 2z'],
    clock: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6v6l4 2'],
    package: ['M16.5 9.4L7.5 4.2', 'M21 16V8l-9-5-9 5v8l9 5z', 'M3.3 7L12 12l8.7-5', 'M12 22V12'],
    arrowRight: ['M5 12h14', 'M12 5l7 7-7 7'],
};

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.8 }) {
    const d = PATHS[name] || [];
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor"
            strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
            {d.map((p, i) => <path key={i} d={p} />)}
        </svg>
    );
}
