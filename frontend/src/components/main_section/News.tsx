'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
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
} from '@/src/types/finnhub';

const panel =
  'rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/20';
const pageSize = 10;

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className={panel}>
      <div className="border-b border-white/8 px-5 py-4">
        <h2 className="font-semibold text-slate-100">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function formatDate(
  value: string | number,
  options?: Intl.DateTimeFormatOptions,
) {
  const date =
    typeof value === 'number'
      ? new Date(value * 1000)
      : new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat(
        undefined,
        options ?? { month: 'short', day: 'numeric', year: 'numeric' },
      ).format(date);
}

function Stat({
  label,
  value,
  detail,
  accent = 'text-slate-100',
}: {
  label: string;
  value: string;
  detail: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-lg shadow-black/10">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold ${accent}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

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
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(0);

  useEffect(() => {
    let active = true;
    finnhubIpoCalendar()
      .then((response) => {
        if (active) setIpoCalendar(response?.data ?? []);
      })
      .catch((error) => {
        console.error('Error when fetching IPO calendar', error);
        if (active) setIpoCalendar([]);
      });
    finnhubMarketNews()
      .then((response) => {
        if (active) setMarketNews(response?.data ?? []);
      })
      .catch((error) => {
        console.error('Error when fetching market news', error);
        if (active) setMarketNews([]);
      });
    finnhubMarketHoliday()
      .then((response) => {
        if (active) setMarketHoliday(response);
      })
      .catch((error) => {
        console.error('Error when fetching market holidays', error);
        if (active) setMarketHoliday({ data: [], exchange: '', timezone: '' });
      });
    finnhubMarketStatus()
      .then((response) => {
        if (active) setMarketStatus(response);
      })
      .catch((error) => {
        console.error('Error when fetching market status', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcomingIpos = useMemo(
    () => [...(ipoCalendar ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
    [ipoCalendar],
  );
  const holidays = useMemo(() => {
    if (!marketHoliday) return [];
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - 1);
    return [...marketHoliday.data]
      .filter((item) => {
        const date = new Date(`${item.atDate}T00:00:00`);
        return !Number.isNaN(date.getTime()) && date >= cutoff;
      })
      .sort((a, b) => a.atDate.localeCompare(b.atDate));
  }, [marketHoliday]);
  const categories = useMemo(
    () => [
      'All',
      ...new Set(
        (marketNews ?? []).map((item) => item.category).filter(Boolean),
      ),
    ],
    [marketNews],
  );
  const filteredNews = useMemo(
    () =>
      (marketNews ?? [])
        .filter((item) => category === 'All' || item.category === category)
        .filter((item) =>
          `${item.headline} ${item.summary} ${item.source} ${item.related}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => b.datetime - a.datetime),
    [marketNews, category, query],
  );
  const pageCount = Math.ceil(filteredNews.length / pageSize);
  const visibleNews = filteredNews.slice(
    page * pageSize,
    (page + 1) * pageSize,
  );

  return (
    <main className="space-y-6 p-4 text-slate-200 sm:p-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
            Market intelligence
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
            News &amp; events
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            The latest market headlines, IPO activity, and exchange schedule.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          {marketStatus?.exchange ?? 'US markets'}
          {marketStatus?.timezone ? ` · ${marketStatus.timezone}` : ''}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Market session"
          value={
            marketStatus ? (marketStatus.isOpen ? 'Open' : 'Closed') : 'Loading'
          }
          detail={
            marketStatus?.holiday ||
            marketStatus?.session ||
            'Live exchange status'
          }
          accent={marketStatus?.isOpen ? 'text-emerald-400' : 'text-amber-300'}
        />
        <Stat
          label="Market headlines"
          value={marketNews ? marketNews.length.toLocaleString() : '…'}
          detail="Stories from the latest feed"
          accent="text-sky-300"
        />
        <Stat
          label="IPOs in calendar"
          value={ipoCalendar ? upcomingIpos.length.toLocaleString() : '…'}
          detail="Recent and upcoming listings"
          accent="text-violet-300"
        />
        <Stat
          label="Exchange events"
          value={marketHoliday ? holidays.length.toLocaleString() : '…'}
          detail="From the past month onward"
          accent="text-rose-300"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)]">
        <Panel
          title="Market news"
          subtitle={`${filteredNews.length.toLocaleString()} stories${marketNews ? ` · ${marketNews.length.toLocaleString()} loaded` : ''}`}
        >
          <div className="flex flex-col gap-3 border-b border-white/8 p-4 sm:flex-row">
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
              placeholder="Search headlines, companies, sources…"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-sky-400/60"
            />
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(0);
              }}
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-300 outline-none focus:border-sky-400/60"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === 'All' ? 'All categories' : item.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          {marketNews === null ? (
            <p className="p-6 text-sm text-slate-500">
              Loading market headlines…
            </p>
          ) : visibleNews.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No stories match these filters.
            </p>
          ) : (
            <div className="divide-y divide-white/5">
              {visibleNews.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-4 p-4 transition hover:bg-white/[0.025] sm:p-5"
                >
                  {item.image && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-800 sm:block"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </a>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                      <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-medium text-sky-300">
                        {(item.category || 'News').toUpperCase()}
                      </span>
                      <span>{item.source}</span>
                      <span>·</span>
                      <time
                        dateTime={new Date(item.datetime * 1000).toISOString()}
                      >
                        {formatDate(item.datetime, {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </time>
                      {item.related && (
                        <>
                          <span>·</span>
                          <span className="truncate">{item.related}</span>
                        </>
                      )}
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold leading-5 text-slate-100 hover:text-sky-300"
                    >
                      {item.headline}
                      <span className="ml-1 text-sky-400">↗</span>
                    </a>
                    {item.summary && (
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">
                        {item.summary}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between border-t border-white/8 px-4 py-3 text-xs text-slate-500">
            <span>
              {filteredNews.length
                ? `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, filteredNews.length)} of ${filteredNews.length}`
                : '0 stories'}
            </span>
            <div className="flex gap-2">
              <button
                disabled={!page}
                onClick={() => setPage((value) => Math.max(0, value - 1))}
                className="rounded-md border border-white/10 px-3 py-1.5 text-slate-300 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page + 1 >= pageCount}
                onClick={() =>
                  setPage((value) => Math.min(pageCount - 1, value + 1))
                }
                className="rounded-md border border-white/10 px-3 py-1.5 text-slate-300 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="IPO calendar" subtitle="Recent and upcoming listings">
            {ipoCalendar === null ? (
              <p className="p-5 text-sm text-slate-500">
                Loading IPO calendar…
              </p>
            ) : upcomingIpos.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No IPOs in this calendar window.
              </p>
            ) : (
              <div className="max-h-[40rem] divide-y divide-white/5 overflow-auto">
                {upcomingIpos.map((ipo, index) => (
                  <article
                    key={`${ipo.symbol}-${ipo.date}-${index}`}
                    className="p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {ipo.name || ipo.symbol}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ipo.symbol} · {ipo.exchange}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-violet-400/10 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-violet-300">
                        {ipo.status || 'Scheduled'}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-slate-600">Date</p>
                        <p className="mt-1 text-slate-300">
                          {formatDate(ipo.date)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-600">Price range</p>
                        <p className="mt-1 text-slate-300">
                          {ipo.price || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-600">Shares</p>
                        <p className="mt-1 text-slate-300">
                          {ipo.numberOfShares
                            ? ipo.numberOfShares.toLocaleString()
                            : '—'}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Exchange calendar"
            subtitle={
              marketHoliday
                ? `${marketHoliday.exchange || 'Exchange'} · ${holidays.length} events`
                : 'Upcoming holidays and sessions'
            }
          >
            {marketHoliday === null ? (
              <p className="p-5 text-sm text-slate-500">
                Loading exchange calendar…
              </p>
            ) : holidays.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No exchange events found from the past month onward.
              </p>
            ) : (
              <div className="max-h-[40rem] divide-y divide-white/5 overflow-auto">
                {holidays.map((holiday, index) => (
                  <div
                    key={`${holiday.atDate}-${holiday.eventName}-${index}`}
                    className="flex gap-3 p-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-white/10 bg-slate-950/70">
                      <span className="text-[10px] uppercase text-slate-500">
                        {formatDate(holiday.atDate, { month: 'short' })}
                      </span>
                      <span className="text-lg font-semibold leading-5 text-slate-100">
                        {new Date(`${holiday.atDate}T12:00:00`).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 py-1">
                      <p className="text-sm font-medium text-slate-200">
                        {holiday.eventName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(holiday.atDate)}
                        {holiday.tradingHour ? ` · ${holiday.tradingHour}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </main>
  );
}
