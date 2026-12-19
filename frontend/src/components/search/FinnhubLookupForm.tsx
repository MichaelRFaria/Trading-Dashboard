'use client';

import {
  finnhubAnalystRecommendations,
  finnhubCompanyBasicFinancials,
  finnhubCompanyNews,
  finnhubCompanyPeers,
  finnhubCompanyProfile,
  finnhubEarningsCalendar,
  finnhubEarningsSurprises,
  finnhubFilings,
  finnhubFinancialsReported,
  finnhubInsiderSentiment,
  finnhubInsiderTransactions,
  finnhubStockLobbying,
  finnhubStockSymbolLookup,
  finnhubStockUsaSpending,
  finnhubStockUsptoPatent,
  twelvedataTimeSeries,
} from '@/src/helper/api';
import type {
  StockAnalystLookupResponseSuccess,
  StockCompanyBasicFinancialsLookupResponseSuccess,
  StockCompanyNewsLookupResponseSuccess,
  StockCompanyPeersLookupResponseSuccess,
  StockCompanyProfileLookupResponseSuccess,
  StockEarningsLookupResponseSuccess,
  StockEarningsSurprisesLookupResponseSuccess,
  StockFilingsLookupResponseSuccess,
  StockFinancialsReportedLookupResponseSuccess,
  StockInsiderSentimentLookupResponseSuccess,
  StockInsiderTransactionsLookupResponseSuccess,
  StockLobbyingLookupResponseSuccess,
  StockSymbolLookupRequest,
  StockSymbolLookupResponseSuccess,
  StockUsaSpendingLookupResponseSuccess,
  StockUsptoPatentLookupResponseSuccess,
} from '@/src/types/finnhub';
import React, { useState } from 'react';
import { useNotification } from '@/src/components/common/NotificationProvider';
import FormInput from '@/src/components/common/FormInput';
import SearchResults from '@/src/components/search/SearchResults';

export type FinnhubResults = {
  stockInfo: StockSymbolLookupResponseSuccess;
  analystRecommendations: StockAnalystLookupResponseSuccess;
  earnings: StockEarningsLookupResponseSuccess;
  earningsSurprises: StockEarningsSurprisesLookupResponseSuccess;
  insiderSentiment: StockInsiderSentimentLookupResponseSuccess;
  insiderTransactions: StockInsiderTransactionsLookupResponseSuccess;
  filings: StockFilingsLookupResponseSuccess;
  financialsReported: StockFinancialsReportedLookupResponseSuccess;
  companyBasicFinancials: StockCompanyBasicFinancialsLookupResponseSuccess;
  companyPeers: StockCompanyPeersLookupResponseSuccess;
  companyNews: StockCompanyNewsLookupResponseSuccess;
  companyProfile: StockCompanyProfileLookupResponseSuccess;
  stockLobbying: StockLobbyingLookupResponseSuccess;
  stockUsaSpending: StockUsaSpendingLookupResponseSuccess;
  stockUsptoPatent: StockUsptoPatentLookupResponseSuccess;
};

type InitialResults = { [K in keyof FinnhubResults]: FinnhubResults[K] | null };

function isFailure(value: unknown): value is { message: string } {
  return !!value && typeof value === 'object' && 'message' in value;
}

export default function FinnhubLookupForm() {
  const { showNotification } = useNotification();
  const [results, setResults] = useState<InitialResults | null>(null);
  const [loading, setLoading] = useState(false);

  const submitLookup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const request: StockSymbolLookupRequest = {
      stock_symbol: String(formData.get('stock_symbol') ?? '')
        .trim()
        .toUpperCase(),
    };
    if (!request.stock_symbol) {
      showNotification('Enter a stock symbol to search.');
      return;
    }

    setLoading(true);
    const endpoints = [
      ['stockInfo', finnhubStockSymbolLookup],
      ['analystRecommendations', finnhubAnalystRecommendations],
      ['earnings', finnhubEarningsCalendar],
      ['earningsSurprises', finnhubEarningsSurprises],
      ['insiderSentiment', finnhubInsiderSentiment],
      ['insiderTransactions', finnhubInsiderTransactions],
      ['filings', finnhubFilings],
      ['financialsReported', finnhubFinancialsReported],
      ['companyBasicFinancials', finnhubCompanyBasicFinancials],
      ['companyPeers', finnhubCompanyPeers],
      ['companyNews', finnhubCompanyNews],
      ['companyProfile', finnhubCompanyProfile],
      ['stockLobbying', finnhubStockLobbying],
      ['stockUsaSpending', finnhubStockUsaSpending],
      ['stockUsptoPatent', finnhubStockUsptoPatent],
    ] as const;
    try {
      const responses = await Promise.all(
        endpoints.map(([, fetcher]) => fetcher(request)),
      );
      const next = Object.fromEntries(
        endpoints.map(([key], index) => [key, responses[index]]),
      ) as InitialResults;
      setResults(next);
      const messages = responses.flatMap((response) =>
        isFailure(response) ? [response.message] : [],
      );
      const unavailableCount = responses.filter(
        (response) => response === null,
      ).length;
      if (messages.length || unavailableCount) {
        showNotification(
          messages.length
            ? messages.join(' ')
            : `${unavailableCount} data sources could not be reached.`,
        );
      }

      //temp
      const testResponse = await twelvedataTimeSeries({
        stock_symbol: request.stock_symbol,
        interval: '1day',
      });

      console.log(testResponse);
    } catch (error) {
      console.error('Error when fetching Finnhub data', error);
      showNotification(
        'Something went wrong while loading this company. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-100">
            Company lookup
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore financials, market sentiment, filings, and company activity.
          </p>
        </div>
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={submitLookup}
        >
          <div className="w-full sm:max-w-sm">
            <FormInput
              label="Ticker symbol"
              id="stock_symbol"
              name="stock_symbol"
              type="text"
              placeholder="e.g. AAPL"
              autoComplete="off"
              required
            />
          </div>
          <button
            disabled={loading}
            className="rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            type="submit"
          >
            {loading ? 'Loading company…' : 'Search company'}
          </button>
        </form>
      </section>
      {results && <SearchResults results={results} />}
    </div>
  );
}
