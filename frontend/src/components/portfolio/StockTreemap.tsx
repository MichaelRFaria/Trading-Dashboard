import {
  ResponsiveContainer,
  Tooltip,
  Treemap,
  type TreemapNode,
} from 'recharts';
import { HoldingsDataItem, HoldingsPricesData } from '@/src/types/holding';
import { formatCurrency } from '@/src/helper/currency';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';
import type { DisplayCurrency } from '@/src/helper/helper';

const COLORS = [
  '#0ea5e9',
  '#0284c7',
  '#0369a1',
  '#14b8a6',
  '#0f766e',
  '#2563eb',
  '#4f46e5',
];

function renderRoundedTile(
  node: TreemapNode,
  totalValue: number,
  currency: DisplayCurrency,
) {
  const fill =
    typeof node.fill === 'string'
      ? node.fill
      : COLORS[node.index % COLORS.length];
  const maxCharacters = Math.max(0, Math.floor((node.width - 20) / 8));
  const label =
    node.name.length > maxCharacters
      ? `${node.name.slice(0, Math.max(0, maxCharacters - 1))}...`
      : node.name;
  const valueLabel = formatCurrency(node.value, currency);
  const percentage = totalValue > 0 ? (node.value / totalValue) * 100 : 0;
  const percentageLabel = `(${percentage.toFixed(2)}%)`;

  return (
    <g>
      <rect
        x={node.x}
        y={node.y}
        width={node.width}
        height={node.height}
        rx={8}
        fill={fill}
      />
      {node.width > 65 && node.height > 55 && (
        <g pointerEvents="none">
          <text
            x={node.x + 10}
            y={node.y + 18}
            fill="#e0f2fe"
            fontSize={13}
            fontWeight={600}
          >
            {label}
          </text>
          <text
            x={node.x + 10}
            y={node.y + 35}
            fill="#bae6fd"
            fontSize={11}
            fontWeight={500}
            textLength={Math.min(valueLabel.length * 6, node.width - 20)}
            lengthAdjust="spacingAndGlyphs"
          >
            {valueLabel}
          </text>
          <text
            x={node.x + 10}
            y={node.y + 50}
            fill="#bae6fd"
            fontSize={10}
            fontWeight={500}
            textLength={Math.min(percentageLabel.length * 5.5, node.width - 20)}
            lengthAdjust="spacingAndGlyphs"
          >
            {percentageLabel}
          </text>
        </g>
      )}
    </g>
  );
}

export default function StockTreemap({
  holdingsData,
  priceData,
}: {
  holdingsData: HoldingsDataItem[];
  priceData: HoldingsPricesData;
}) {
  const currency = useDisplayCurrency();

  const chartData = holdingsData.map((holding, index) => ({
    name: holding.stock_symbol,
    value: holding.quantity * (priceData[holding.stock_symbol]?.current ?? 0),
    fill: COLORS[index % COLORS.length],
  }));
  const totalValue = chartData.reduce((sum, holding) => sum + holding.value, 0);

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/20">
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-100">
          Portfolio allocation
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Tile size reflects each holding&#39;s current market value.
        </p>
      </div>
      {chartData.length === 0 ? (
        <p className="p-6 text-sm text-slate-400">
          Add holdings to see your portfolio allocation.
        </p>
      ) : (
        <div className="h-80 w-full p-4 sm:h-95 sm:p-5">
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={chartData}
              dataKey="value"
              nameKey="name"
              aspectRatio={16 / 9}
              fill="#0f172a"
              nodeGap={4}
              content={(node) => renderRoundedTile(node, totalValue, currency)}
            >
              <Tooltip
                contentStyle={{
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;

                  const holding = payload[0]?.payload as
                    { name?: string; value?: number } | undefined;
                  if (!holding) return null;

                  const value = Number(holding.value ?? 0);
                  const percentage =
                    totalValue > 0 ? (value / totalValue) * 100 : 0;

                  return (
                    <div className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 shadow-2xl shadow-black/30">
                      <p className="font-semibold text-slate-100">
                        {holding.name ?? ''}
                      </p>
                      <p className="mt-1 text-sm tabular-nums text-sky-300">
                        {formatCurrency(value, currency)}
                      </p>
                      <p className="text-xs tabular-nums text-slate-400">
                        {percentage.toFixed(2)}% of portfolio
                      </p>
                    </div>
                  );
                }}
              />
            </Treemap>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
