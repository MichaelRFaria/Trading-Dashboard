'use client';

import { useEffect, useState } from 'react';
import {
  finnhubIpoCalendar,
  finnhubMarketHoliday,
  finnhubMarketNews,
  finnhubMarketStatus,
} from '@/src/helper/api';
import type {
  StockIpoCalendarItem,
  StockMarketHolidayResponse,
  StockMarketNewsItem,
  StockMarketStatusResponse,
} from '@/src/types/stock';

export default function News() {
  const [ipoCalendar, setIpoCalendar] = useState<StockIpoCalendarItem[] | null>(
    null,
  );
  const [marketNews, setMarketNews] = useState<StockMarketNewsItem[] | null>(
    null,
  );
  const [marketHoliday, setMarketHoliday] =
    useState<StockMarketHolidayResponse | null>(null);
  const [marketStatus, setMarketStatus] =
    useState<StockMarketStatusResponse | null>(null);

  useEffect(() => {
    let active = true;
    finnhubIpoCalendar()
      .then((response) => {
        if (active) setIpoCalendar(response?.data ?? []);
      })
      .catch((error) =>
        console.error('Error when fetching IPO calendar', error),
      );
    finnhubMarketNews()
      .then((response) => {
        if (active) setMarketNews(response?.data ?? []);
      })
      .catch((error) =>
        console.error('Error when fetching market news', error),
      );
    finnhubMarketHoliday()
      .then((response) => {
        if (active) setMarketHoliday(response);
      })
      .catch((error) =>
        console.error('Error when fetching market holidays', error),
      );
    finnhubMarketStatus()
      .then((response) => {
        if (active) setMarketStatus(response);
      })
      .catch((error) =>
        console.error('Error when fetching market status', error),
      );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    console.log(ipoCalendar);
  }, [ipoCalendar]);

  useEffect(() => {
    console.log(marketNews);
  }, [marketNews]);

  useEffect(() => {
    console.log(marketHoliday);
  }, [marketHoliday]);

  useEffect(() => {
    console.log(marketStatus);
  }, [marketStatus]);

  return <p>temp</p>;
}
