'use client';

import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';
import { setDisplayCurrency } from '@/src/helper/currency';
import type { DisplayCurrency } from '@/src/helper/helper';

const currencyOptions = [
  { code: 'USD', name: 'US dollar', symbol: '$' },
  { code: 'GBP', name: 'British pound', symbol: '£' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
] as const;

export default function Settings() {
  const currency = useDisplayCurrency();

  const selectedCurrency = currencyOptions.find(
    (option) => option.code === currency,
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-5 sm:p-8">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.22em] text-sky-400">
          Trading Dashboard
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-100">
          Settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Personalise how your portfolio is displayed.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/20">
        <div className="border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 text-lg font-semibold text-sky-300">
              {selectedCurrency?.symbol}
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                Display currency
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Choose the currency you want to use across your portfolio.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div
            aria-label="Display currency"
            className="grid gap-3 sm:grid-cols-3"
            role="group"
          >
            {currencyOptions.map((option) => {
              const isSelected = currency === option.code;

              return (
                <button
                  key={option.code}
                  aria-pressed={isSelected}
                  className={`flex min-h-20 items-center gap-3 rounded-xl border px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'border-sky-400/50 bg-sky-400/10'
                      : 'border-white/10 bg-slate-950/30 hover:border-white/20 hover:bg-white/3'
                  }`}
                  onClick={() =>
                    setDisplayCurrency(option.code as DisplayCurrency)
                  }
                  type="button"
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-xl font-semibold ${
                      isSelected
                        ? 'bg-sky-400/15 text-sky-300'
                        : 'bg-white/5 text-slate-300'
                    }`}
                  >
                    {option.symbol}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-100">
                      {option.code}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-400">
                      {option.name}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${
                      isSelected ? 'bg-sky-300' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            Portfolio values are converted for display using fixed USD exchange
            rates. Stored prices and balances remain in USD.
          </p>
        </div>
      </section>
    </div>
  );
}
