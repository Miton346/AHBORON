const CASH = 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 .1 0M6 10v4M18 10v4';
const PHONE = 'M7 3h10v18H7zM11 18h2M10 8h4l-2 5';
const METHODS = [['Cash on Delivery', CASH], ['bKash', PHONE], ['Nagad', PHONE], ['Rocket', PHONE]];

export default function PaymentIcons() {
    return (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-cream px-4 py-6">
            {METHODS.map(([label, path]) => (
                <span key={label} className="flex items-center gap-2 rounded-full border border-beige bg-ivory px-4 py-2 text-sm text-brown">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={path} /></svg>
                    {label}
                </span>
            ))}
        </div>
    );
}
