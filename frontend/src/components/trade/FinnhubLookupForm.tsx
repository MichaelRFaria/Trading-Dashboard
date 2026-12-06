import {
  finnhubAnalystRecommendations,
  finnhubEarningsCalendar,
  finnhubEarningsSurprises,
  finnhubStockSymbolLookup,
} from '@/src/helper/api';
import {
  StockAnalystLookupResponseSuccess,
  StockEarningsLookupResponseSuccess,
  StockEarningsSurprisesLookupResponseSuccess,
  StockSymbolLookupRequest,
  StockSymbolLookupResponseSuccess,
} from '@/src/types/stock';
import React, { useEffect, useState } from 'react';
import { useNotification } from '@/src/components/common/NotificationProvider';
import FormInput from '@/src/components/common/FormInput';

export default function FinnhubLookupForm() {
  const { showNotification } = useNotification();
  const [stockInfo, setStockInfo] = useState<StockSymbolLookupResponseSuccess>({
    description: '',
    stock_symbol: '',
    type: '',
  });
  const [analystRecommendations, setAnalystRecommendations] =
    useState<StockAnalystLookupResponseSuccess>({
      buy: 0,
      hold: 0,
      period: '',
      sell: 0,
      strongBuy: 0,
      strongSell: 0,
      symbol: '',
    });
  const [earnings, setEarnings] = useState<StockEarningsLookupResponseSuccess>({
    data: [],
  }); // revenue and eps (actual and estimate) for past month and future (1 year) use for displaying future earnings
  const [earningsSurprises, setEarningsSurprises] =
    useState<StockEarningsSurprisesLookupResponseSuccess>({
      data: [],
    }); // eps (actual and estimate) for last 4 quarters, use for displaying historical eps

  const finnhubLookupFormSubmission = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault(); // prevent page refresh

    console.log('form submit');
    const formData = new FormData(event.target);

    const request: StockSymbolLookupRequest = {
      stock_symbol: formData.get('stock_symbol') as string,
    };

    const messages: string[] = [];

    try {
      const [
        stockInfoResponse,
        analystsResponse,
        earningsResponse,
        earningsSurprisesResponse,
      ] = await Promise.all([
        finnhubStockSymbolLookup(request),
        finnhubAnalystRecommendations(request),
        finnhubEarningsCalendar(request),
        finnhubEarningsSurprises(request),
      ]);

      if (
        stockInfoResponse === null ||
        analystsResponse === null ||
        earningsResponse === null ||
        earningsSurprisesResponse === null
      ) {
        messages.push('Something went wrong, please try again');
      } else {
        if ('message' in stockInfoResponse) {
          messages.push(stockInfoResponse.message);
        } else {
          setStockInfo(stockInfoResponse);
        }

        if ('message' in analystsResponse) {
          messages.push(analystsResponse.message);
        } else {
          setAnalystRecommendations(analystsResponse);
        }

        if ('message' in earningsResponse) {
          messages.push(earningsResponse.message);
        } else {
          setEarnings(earningsResponse);
        }

        if ('message' in earningsSurprisesResponse) {
          messages.push(earningsSurprisesResponse.message);
        } else {
          setEarningsSurprises(earningsSurprisesResponse);
        }
      }
    } catch (error) {
      console.error('Error when fetching Finnhub data', error);
      messages.push('Something went wrong, please try again');
    }

    if (messages.length > 0) {
      showNotification(messages.join(' '));
    }
  };

  // testing
  useEffect(() => {
    console.log(analystRecommendations);
    console.log(stockInfo);
    console.log(earnings.data);
    console.log(earningsSurprises.data);
  }, [
    analystRecommendations,
    earnings.data,
    earningsSurprises.data,
    stockInfo,
  ]);

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-100">Stock lookup</h2>
        <p className="mt-1 text-sm text-slate-400">
          Search Finnhub for a stock symbol.
        </p>
      </div>
      <form
        className="flex flex-col gap-5"
        onSubmit={finnhubLookupFormSubmission}
      >
        <FormInput
          label="Stock symbol"
          id="stock_symbol"
          name="stock_symbol"
          type="text"
        />

        <button
          className="mt-1 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          type="submit"
        >
          Search
        </button>
      </form>
    </section>
  );
}
