import { formatCurrency } from '@/src/helper/currency';
import { MetricFormat } from '@/src/types/misc';
import { calculatePortfolioReturnPercentage } from '@/src/helper/helper';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';

export default function MetricStat({
  text,
  stat,
  format,
  portfolioValue,
}: {
  text: string;
  stat: string | number;
  format: MetricFormat;
  portfolioValue?: number;
}) {
  const currency = useDisplayCurrency();

  switch (format) {
    case 'text':
      return (
        <tr>
          <td className="px-1 py-3 text-slate-400">{text}</td>
          <td className="px-1 py-3 text-right font-medium text-slate-100">
            {stat}
          </td>
        </tr>
      );
    case 'currency':
      return (
        <tr>
          <td className="px-1 py-3 text-slate-400">{text}</td>
          <td className="px-1 py-3 text-right font-semibold tabular-nums text-slate-100">
            {formatCurrency(stat as number, currency)}
          </td>
        </tr>
      );
    case 'gain': {
      /* case fallthrough used as these two cases are essentially the same other than the percentage section at the end. using case fallthrough gives no duplicated code */
    }
    case 'gainWithPercentage':
      const gain = stat as number;
      const positive = gain >= 0;

      return (
        <tr>
          <td className="px-1 py-3 text-slate-400">{text}</td>
          <td
            className={`px-1 py-3 text-right font-semibold tabular-nums ${
              positive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {positive ? '+' : '-'}
            {formatCurrency(Math.abs(gain), currency)}

            {format === 'gainWithPercentage' &&
              portfolioValue !== undefined && (
                <>
                  {' '}
                  ({calculatePortfolioReturnPercentage(gain, portfolioValue)}%)
                </>
              )}
          </td>
        </tr>
      );
  }
}
