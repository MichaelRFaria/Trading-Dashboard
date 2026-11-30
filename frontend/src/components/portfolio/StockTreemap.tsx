import { Tooltip, Treemap } from 'recharts';
import { HoldingsDataItem, HoldingsPricesData } from '@/src/types/holding';

export default function StockTreemap({
  holdingsData,
  priceData,
}: {
  holdingsData: HoldingsDataItem[];
  priceData: HoldingsPricesData;
}) {
  const COLORS = ['#123456', '#098765', '#ABCDEF'];

  const chartData = holdingsData.map((holding, index) => ({
    name: holding.stock_symbol,
    value: holding.quantity * priceData[holding.stock_symbol].current,
    fill: COLORS[index % COLORS.length],
  }));

  return (
    <Treemap
      width={300}
      height={300}
      data={chartData}
      dataKey="value"
      nameKey="name"
      aspectRatio={4 / 3}
      stroke="#fff"
    >
      <Tooltip />
    </Treemap>
  );
}
