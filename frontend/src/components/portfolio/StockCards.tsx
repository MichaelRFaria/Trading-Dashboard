import StockCard from '@/src/components/portfolio/StockCard';
import { HoldingsDataItem, HoldingsPricesData } from '@/src/types/holding';

export default function StockCards({
  holdingsData,
  priceData,
}: {
  holdingsData: HoldingsDataItem[];
  priceData: HoldingsPricesData;
}) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {holdingsData.map((holding) => {
        const symbol = holding.stock_symbol;
        const stockPrice = priceData[symbol];
        const currentPrice = stockPrice.current;
        const priceChange = stockPrice.change;

        const percentageChange = stockPrice.percent_change.toFixed(2);

        return (
          <StockCard
            key={holding.id}
            symbol={symbol}
            currentPrice={currentPrice}
            priceChange={priceChange}
            percentageChange={percentageChange}
          />
        );
      })}
    </div>
  );
}
