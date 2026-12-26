import { formatTaka } from '../Utils/money';

export default function Price({ current, regular }) {
    const onSale = regular && Number(regular) > Number(current);
    const off = onSale ? Math.round((1 - current / regular) * 100) : 0;

    return (
        <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-brown">{formatTaka(current)}</span>
            {onSale && (
                <>
                    <span className="text-sm text-brown-soft line-through">{formatTaka(regular)}</span>
                    <span className="rounded bg-champagne/20 px-1.5 py-0.5 text-xs font-medium text-champagne-dark">-{off}%</span>
                </>
            )}
        </div>
    );
}
