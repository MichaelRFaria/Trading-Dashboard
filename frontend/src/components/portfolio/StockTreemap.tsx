import {
  ResponsiveContainer,
  Tooltip,
  Treemap,
  type TreemapNode,
} from 'recharts';
import { HoldingsDataItem, HoldingsPricesData } from '@/src/types/holding';

const COLORS = [
  '#0ea5e9',
  '#0284c7',
  '#0369a1',
  '#14b8a6',
  '#0f766e',
  '#2563eb',
  '#4f46e5',
];

function renderRoundedTile(node: TreemapNode, totalValue: number) {
  const fill =
    typeof node.fill === 'string'
      ? node.fill
      : COLORS[node.index % COLORS.length];
  const maxCharacters = Math.max(0, Math.floor((node.width - 20) / 8));
  const label =
    node.name.length > maxCharacters
      ? `${node.name.slice(0, Math.max(0, maxCharacters - 1))}...`
      : node.name;
  const valueLabel = `$${node.value.toFixed(2)}`;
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
              content={(node) => renderRoundedTile(node, totalValue)}
            >
              {/* tooltip makes sense for nodes that occupy very little space on the treemap but should generally not render for most nodes (value is rendered as text under stock ticker). refactor or remove eventually */}
              {/*<Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  color: '#f1f5f9',
                  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                }}
                itemStyle={{ color: '#7dd3fc' }}
                labelStyle={{ color: '#f1f5f9', fontWeight: 600 }}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Value']}
              />*/}
            </Treemap>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
