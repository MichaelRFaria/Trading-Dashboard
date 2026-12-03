import HoldingsList from '@/src/components/portfolio/HoldingsList';
import StockCards from '@/src/components/portfolio/StockCards';
import { HoldingsDataItem, HoldingsPricesData } from '@/src/types/holding';
import StockTreemap from '@/src/components/portfolio/StockTreemap';

export default function Portfolio({
  holdingsData,
  priceData,
}: {
  holdingsData: HoldingsDataItem[];
  priceData: HoldingsPricesData;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-5 sm:p-8">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.22em] text-sky-400">
          Trading Dashboard
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-100">
          Portfolio
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Review your holdings and their current market value.
        </p>
      </div>
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)] xl:items-start">
        <StockTreemap holdingsData={holdingsData} priceData={priceData} />
        <HoldingsList holdingsData={holdingsData} />
      </section>
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-100">
            Price movement
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Current prices and today&#39;s change for each holding.
          </p>
        </div>
        <StockCards holdingsData={holdingsData} priceData={priceData} />
      </section>
    </div>
  );
}
