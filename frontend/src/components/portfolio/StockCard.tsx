import { formatCurrency } from '@/src/helper/currency';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';

export default function StockCard({
  symbol,
  currentPrice,
  priceChange,
  percentageChange,
}: {
  symbol: string;
  currentPrice: number;
  priceChange: number;
  percentageChange: string;
}) {
  const currency = useDisplayCurrency();

  return (
    <article className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-slate-100 shadow-xl shadow-black/20 transition hover:border-sky-400/20">
      <p className="text-xl font-semibold tracking-tight">{symbol}</p>
      <span aria-hidden="true" />

      <div>
        <p className="text-xs text-slate-500">Current price</p>
        <p className="mt-1 text-lg font-semibold tabular-nums">
          {formatCurrency(currentPrice, currency)}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-slate-500">Daily change</p>
        <p
          className={`mt-1 text-lg font-semibold tabular-nums ${
            priceChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {priceChange >= 0 ? '+' : '-'}
          {formatCurrency(Math.abs(priceChange), currency)}
        </p>
      </div>

      <p className="text-xs text-slate-500">Change (%)</p>
      <p
        className={`text-right text-sm font-medium tabular-nums ${
          Number(percentageChange) >= 0 ? 'text-emerald-400' : 'text-rose-400'
        }`}
      >
        {percentageChange}%
      </p>
    </article>
  );
}
