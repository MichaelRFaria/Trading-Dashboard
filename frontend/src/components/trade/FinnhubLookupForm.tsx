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
} from '@/src/helper/api';
import {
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
  const [insiderSentiment, setInsiderSentiment] =
    useState<StockInsiderSentimentLookupResponseSuccess>({
      data: [],
      symbol: '',
    }); // insider sentiment (Monthly Share Purchase Ratio (MSPR)) - configured for the last 3 years for now
  const [insiderTransactions, setInsiderTransactions] =
    useState<StockInsiderTransactionsLookupResponseSuccess>({
      data: [],
      symbol: '',
    });
  const [filings, setFilings] = useState<StockFilingsLookupResponseSuccess>({
    data: [],
  });
  const [financialsReported, setFinancialsReported] =
    useState<StockFinancialsReportedLookupResponseSuccess>({
      cik: '',
      data: [],
      symbol: '',
    });
  const [companyBasicFinancials, setCompanyBasicFinancials] =
    useState<StockCompanyBasicFinancialsLookupResponseSuccess>({
      series: {},
      metric: {},
      metricType: 'all',
      symbol: '',
    });
  const [companyPeers, setCompanyPeers] =
    useState<StockCompanyPeersLookupResponseSuccess>({ data: [] });
  const [companyNews, setCompanyNews] =
    useState<StockCompanyNewsLookupResponseSuccess>({ data: [] });
  const [companyProfile, setCompanyProfile] =
    useState<StockCompanyProfileLookupResponseSuccess>({
      country: '',
      currency: '',
      exchange: '',
      ipo: '',
      marketCapitalization: 0,
      name: '',
      phone: '',
      shareOutstanding: 0,
      ticker: '',
      weburl: '',
      logo: '',
      finnhubIndustry: '',
    });
  const [stockLobbying, setStockLobbying] =
    useState<StockLobbyingLookupResponseSuccess>({ data: [], symbol: '' });
  const [stockUsaSpending, setStockUsaSpending] =
    useState<StockUsaSpendingLookupResponseSuccess>({ data: [], symbol: '' });
  const [stockUsptoPatent, setStockUsptoPatent] =
    useState<StockUsptoPatentLookupResponseSuccess>({ data: [], symbol: '' });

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
        insiderSentimentResponse,
        insiderTransactionsResponse,
        filingsResponse,
        financialsReportedResponse,
        companyBasicFinancialsResponse,
        companyPeersResponse,
        companyNewsResponse,
        companyProfileResponse,
        stockLobbyingResponse,
        stockUsaSpendingResponse,
        stockUsptoPatentResponse,
      ] = await Promise.all([
        finnhubStockSymbolLookup(request),
        finnhubAnalystRecommendations(request),
        finnhubEarningsCalendar(request),
        finnhubEarningsSurprises(request),
        finnhubInsiderSentiment(request),
        finnhubInsiderTransactions(request),
        finnhubFilings(request),
        finnhubFinancialsReported(request),
        finnhubCompanyBasicFinancials(request),
        finnhubCompanyPeers(request),
        finnhubCompanyNews(request),
        finnhubCompanyProfile(request),
        finnhubStockLobbying(request),
        finnhubStockUsaSpending(request),
        finnhubStockUsptoPatent(request),
      ]);

      if (
        stockInfoResponse === null ||
        analystsResponse === null ||
        earningsResponse === null ||
        earningsSurprisesResponse === null ||
        insiderSentimentResponse === null ||
        insiderTransactionsResponse === null ||
        filingsResponse === null ||
        financialsReportedResponse === null ||
        companyBasicFinancialsResponse === null ||
        companyPeersResponse === null ||
        companyNewsResponse === null ||
        companyProfileResponse === null ||
        stockLobbyingResponse === null ||
        stockUsaSpendingResponse === null ||
        stockUsptoPatentResponse === null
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

        if ('message' in insiderSentimentResponse) {
          messages.push(insiderSentimentResponse.message);
        } else {
          setInsiderSentiment(insiderSentimentResponse);
        }

        if ('message' in insiderTransactionsResponse) {
          messages.push(insiderTransactionsResponse.message);
        } else {
          setInsiderTransactions(insiderTransactionsResponse);
        }

        if ('message' in filingsResponse) {
          messages.push(filingsResponse.message);
        } else {
          setFilings(filingsResponse);
        }

        if ('message' in financialsReportedResponse) {
          messages.push(financialsReportedResponse.message);
        } else {
          setFinancialsReported(financialsReportedResponse);
        }

        if ('message' in companyBasicFinancialsResponse) {
          messages.push(companyBasicFinancialsResponse.message);
        } else {
          setCompanyBasicFinancials(companyBasicFinancialsResponse);
        }

        if ('message' in companyPeersResponse) {
          messages.push(companyPeersResponse.message);
        } else {
          setCompanyPeers(companyPeersResponse);
        }

        if ('message' in companyNewsResponse) {
          messages.push(companyNewsResponse.message);
        } else {
          setCompanyNews(companyNewsResponse);
        }

        if ('message' in companyProfileResponse) {
          messages.push(companyProfileResponse.message);
        } else {
          setCompanyProfile(companyProfileResponse);
        }

        if ('message' in stockLobbyingResponse) {
          messages.push(stockLobbyingResponse.message);
        } else {
          setStockLobbying(stockLobbyingResponse);
        }

        if ('message' in stockUsaSpendingResponse) {
          messages.push(stockUsaSpendingResponse.message);
        } else {
          setStockUsaSpending(stockUsaSpendingResponse);
        }

        if ('message' in stockUsptoPatentResponse) {
          messages.push(stockUsptoPatentResponse.message);
        } else {
          setStockUsptoPatent(stockUsptoPatentResponse);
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
    console.log(insiderSentiment.data);
    console.log(insiderTransactions);
    console.log(filings.data);
    console.log(financialsReported);
    console.log(companyBasicFinancials);
    console.log(companyPeers.data);
    console.log(companyNews.data);
    console.log(companyProfile);
    console.log(stockLobbying);
    console.log(stockUsaSpending);
    console.log(stockUsptoPatent);
  }, [
    analystRecommendations,
    earnings.data,
    earningsSurprises.data,
    stockInfo,
    insiderSentiment,
    insiderTransactions,
    filings.data,
    financialsReported,
    companyBasicFinancials,
    companyPeers.data,
    companyNews.data,
    companyProfile,
    stockLobbying,
    stockUsaSpending,
    stockUsptoPatent,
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
