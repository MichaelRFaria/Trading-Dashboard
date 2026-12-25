'use client';

import { buyHolding, finnhubPriceLookup, sellHolding } from '@/src/helper/api';
import { TradeBasicResponse, TradeRequest } from '@/src/types/trade';
import React, { useEffect, useState } from 'react';
import { useNotification } from '@/src/components/common/NotificationProvider';
import FormInput from '@/src/components/common/FormInput';
import FormSelect from '@/src/components/common/FormSelect';
import { HoldingsDataItem } from '@/src/types/holding';
import ConfirmationDialog from '@/src/components/common/ConfirmationDialog';
import { formatCurrency } from '@/src/helper/currency';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';
import type { FinnhubPriceLookupResponse } from '@/src/types/finnhub';

type TradeType = 'buy' | 'sell';

type PendingTrade = {
  action: TradeType;
  request: TradeRequest;
  stockPrice: number;
};

export default function TradeForm({
  getHoldingsDataAsync,
  holdingsData,
}: {
  getHoldingsDataAsync: () => Promise<void>;
  holdingsData: HoldingsDataItem[];
}) {
  const { showNotification } = useNotification();
  const currency = useDisplayCurrency();

  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [selectedStock, setSelectedStock] = useState('');
  const [pendingTrade, setPendingTrade] = useState<PendingTrade | null>(null);
  const [isPreparingTrade, setIsPreparingTrade] = useState(false);
  const [isExecutingTrade, setIsExecutingTrade] = useState(false);

  useEffect(() => {
    // if the user no longer has holdings (they have sold their last holding), set trade type to buy
    if (holdingsData.length === 0) {
      setTradeType('buy');
      return;
    }

    // if the selectedStock state is no longer in their holdingsData (they have sold all their shares in the holding),
    // then set the selected stock to the first stock in their holdingsData
    if (!holdingsData.find((stock) => stock.stock_symbol === selectedStock)) {
      setSelectedStock(holdingsData[0].stock_symbol);
    }
  }, [holdingsData, selectedStock]);

  const selectedStockObj = holdingsData.find(
    (stock) => stock.stock_symbol === selectedStock,
  );

  const selectedStockMaxQuantity = selectedStockObj?.quantity ?? 0;

  const tradeStocksFormSubmission = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault(); // prevent page refresh

    //console.log(authenticatedUser.sub)

    //console.log("form submit")

    const formData = new FormData(event.target);

    const request: TradeRequest = {
      stock_symbol: (formData.get('stock_symbol') as string)
        .trim()
        .toUpperCase(),
      quantity: parseFloat(formData.get('quantity') as string) as number,
    };

    if (
      !request.stock_symbol ||
      !Number.isFinite(request.quantity) ||
      request.quantity <= 0
    ) {
      showNotification(
        'Enter a stock symbol and a quantity greater than zero.',
      );
      return;
    }

    if (request.quantity > selectedStockMaxQuantity && tradeType === 'sell') {
      showNotification('You cannot sell more shares than you own.');
      return;
    }

    setIsPreparingTrade(true);
    let quote: FinnhubPriceLookupResponse | null;
    try {
      quote = await finnhubPriceLookup({ stock_symbol: request.stock_symbol });
    } catch {
      showNotification(
        'Could not retrieve the current stock price. Please try again.',
      );
      return;
    } finally {
      setIsPreparingTrade(false);
    }

    if (
      !quote ||
      !('current' in quote) ||
      !Number.isFinite(quote.current) ||
      quote.current <= 0
    ) {
      showNotification(
        'Could not retrieve the current stock price. Please try again.',
      );
      return;
    }

    setPendingTrade({
      action: tradeType,
      request,
      stockPrice: quote.current,
    });
  };

  const confirmTrade = async () => {
    if (!pendingTrade || isExecutingTrade) return;

    setIsExecutingTrade(true);
    let response: TradeBasicResponse | null;
    try {
      if (pendingTrade.action === 'buy') {
        response = await buyHolding(pendingTrade.request);
      } else {
        response = await sellHolding(pendingTrade.request);
      }
    } catch {
      showNotification(
        'Error encountered while executing trade, please try again.',
      );
      return;
    } finally {
      setIsExecutingTrade(false);
    }

    if (response === null) {
      showNotification(
        'Error encountered while executing trade, please try again.',
      );
      return;
    }

    setPendingTrade(null);

    if (response.message) {
      showNotification(response.message);
    }

    await getHoldingsDataAsync();
  };

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-100">
            Place a trade
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Choose a stock, quantity, and action.
          </p>
        </div>
        <form
          className="flex flex-col gap-5"
          onSubmit={tradeStocksFormSubmission}
        >
          {tradeType === 'buy' ? (
            <FormInput
              label="Stock symbol"
              id="stock_symbol"
              name="stock_symbol"
              type="text"
            />
          ) : (
            <FormSelect
              label="Stock symbol"
              id="stock_symbol"
              name="stock_symbol"
              onChange={(e) => setSelectedStock(e.target.value)}
            >
              {holdingsData.map((item: HoldingsDataItem) => (
                <option key={item.stock_symbol} value={item.stock_symbol}>
                  {item.stock_symbol}
                </option>
              ))}
            </FormSelect>
          )}

          <FormInput
            label="Quantity"
            id="quantity"
            name="quantity"
            type="number"
            min="0.00000001"
            step="0.00000001"
          />

          <FormSelect
            label="Action"
            id="action"
            name="action"
            value={tradeType}
            onChange={(e) => setTradeType(e.target.value as TradeType)}
          >
            <option value="buy">Buy</option>
            {holdingsData.length > 0 && <option value="sell">Sell</option>}
          </FormSelect>

          <button
            className="mt-1 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-wait disabled:opacity-60"
            disabled={isPreparingTrade}
            type="submit"
          >
            {isPreparingTrade ? 'Getting quote…' : 'Review trade'}
          </button>
        </form>
      </section>
      <ConfirmationDialog
        isOpen={pendingTrade !== null}
        title="Confirm trade"
        description="Review the estimated transaction details before you execute it."
        confirmLabel={
          pendingTrade?.action === 'buy' ? 'Confirm buy' : 'Confirm sell'
        }
        isConfirming={isExecutingTrade}
        onCancel={() => setPendingTrade(null)}
        onConfirm={confirmTrade}
      >
        {pendingTrade && (
          <dl className="divide-y divide-white/5 rounded-xl border border-white/10 bg-slate-950/50 px-4">
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Stock</dt>
              <dd className="font-medium text-slate-100">
                {pendingTrade.request.stock_symbol}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Action</dt>
              <dd className="font-medium capitalize text-slate-100">
                {pendingTrade.action}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Quantity</dt>
              <dd className="font-medium text-slate-100">
                {pendingTrade.request.quantity.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Price per share</dt>
              <dd className="font-medium text-slate-100">
                {formatCurrency(pendingTrade.stockPrice, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="font-medium text-slate-200">Estimated total</dt>
              <dd className="font-semibold text-slate-100">
                {formatCurrency(
                  pendingTrade.stockPrice * pendingTrade.request.quantity,
                  currency,
                )}
              </dd>
            </div>
          </dl>
        )}
        <p className="mt-3 text-xs text-slate-500">
          The final execution price may change with the market.
        </p>
      </ConfirmationDialog>
    </>
  );
}
