'use client';

import type { FinnhubResults } from '@/src/components/search/FinnhubLookupForm';
import Image from 'next/image';
import React, { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const panel =
  'rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/20';
const tabs = [
  ['overview', 'Overview'],
  ['news', 'News'],
  ['insiders', 'Insider activity'],
  ['filings', 'Filings'],
  ['financials', 'Financials'],
  ['government', 'Government & patents'],
] as const;
type Tab = (typeof tabs)[number][0];

function fmt(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number')
    return Number.isFinite(value)
      ? value.toLocaleString(undefined, { maximumFractionDigits: 2 })
      : '—';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object')
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${key}: ${fmt(item)}`)
      .join(' · ');
  return String(value);
}

function formatDate(value: unknown): string {
  if (typeof value !== 'string') return fmt(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match
    ? `${match[3]}/${match[2]}/${match[1]}${value.slice(10)}`
    : value;
}

const dateFields =
  /^(date|ipo|transactionDate|filingDate|filedDate|acceptedDate|startDate|endDate)$/i;

function metricLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-slate-950/55 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className="mt-2 truncate text-xl font-semibold text-slate-100"
        title={value}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={panel}>
      <div className="border-b border-white/8 px-5 py-4">
        <h3 className="font-semibold text-slate-100">{title}</h3>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function DataTable({
  title,
  subtitle,
  rows,
  columns,
}: {
  title: string;
  subtitle?: string;
  rows: Record<string, unknown>[];
  columns?: string[];
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const keys =
    columns ??
    Array.from(new Set(rows.flatMap((row) => Object.keys(row)))).slice(0, 10);
  const filtered = rows.filter((row) =>
    JSON.stringify(row).toLowerCase().includes(query.toLowerCase()),
  );
  const pageCount = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
  return (
    <Panel
      title={title}
      subtitle={subtitle ?? `${rows.length.toLocaleString()} records`}
    >
      <div className="flex flex-col gap-3 border-b border-white/8 p-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          placeholder="Filter these records…"
          className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-sky-400/60 sm:max-w-xs"
        />
        <span className="text-xs text-slate-500">
          {filtered.length.toLocaleString()} matching records
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">
          No records returned for this company.
        </p>
      ) : filtered.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">
          No records match this filter.
        </p>
      ) : (
        <>
          <div className="max-h-136 overflow-auto">
            <table className="w-full min-w-180 border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-slate-950 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {keys.map((key) => (
                    <th
                      key={key}
                      className="border-b border-white/10 px-4 py-3 font-medium"
                    >
                      {metricLabel(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((row, index) => (
                  <tr
                    key={`${String(row.id ?? row.uuid ?? row.accessNumber ?? 'row')}-${page * pageSize + index}`}
                    className="border-b border-white/5 last:border-0 hover:bg-white/3"
                  >
                    {keys.map((key) => (
                      <td
                        key={key}
                        className="max-w-xs px-4 py-3 align-top text-slate-300"
                      >
                        <Cell
                          value={row[key]}
                          date={dateFields.test(key)}
                          year={key.toLowerCase() === 'year'}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-white/8 px-4 py-3 text-xs text-slate-400">
            <span>
              Page {page + 1} of {Math.max(1, pageCount)}
            </span>
            <div className="flex gap-2">
              <button
                disabled={!page}
                onClick={() => setPage(page - 1)}
                className="rounded-md border border-white/10 px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page + 1 >= pageCount}
                onClick={() => setPage(page + 1)}
                className="rounded-md border border-white/10 px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </Panel>
  );
}

function Cell({
  value,
  date = false,
  year = false,
}: {
  value: unknown;
  date?: boolean;
  year?: boolean;
}) {
  if (typeof value === 'string' && /^https?:\/\//.test(value))
    return (
      <a
        className="break-all text-sky-300 hover:text-sky-200"
        href={value}
        target="_blank"
        rel="noreferrer"
      >
        Open link ↗
      </a>
    );
  return (
    <span
      className="line-clamp-3 wrap-break-word"
      title={date ? formatDate(value) : year ? String(value) : fmt(value)}
    >
      {date ? formatDate(value) : year ? String(value) : fmt(value)}
    </span>
  );
}

function ChartPanel({
  title,
  subtitle,
  data,
  lines,
  tickFormatter,
}: {
  title: string;
  subtitle: string;
  data: Record<string, string | number>[];
  lines: { key: string; label: string; color: string }[];
  tickFormatter?: (value: string | number) => string;
}) {
  return (
    <Panel title={title} subtitle={subtitle}>
      {data.length ? (
        <div className="h-64 p-3 sm:h-72 sm:p-5">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="period"
                tickFormatter={tickFormatter}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={45}
              />
              <Tooltip
                contentStyle={{
                  background: '#020617',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  color: '#e2e8f0',
                }}
              />
              <>
                {lines.map((line) => (
                  <Line
                    key={line.key}
                    type="monotone"
                    dataKey={line.key}
                    name={line.label}
                    stroke={line.color}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    connectNulls
                  />
                ))}
              </>
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="p-6 text-sm text-slate-500">No chart data available.</p>
      )}
    </Panel>
  );
}

export default function SearchResults({
  results: r,
}: {
  results:
    FinnhubResults | { [K in keyof FinnhubResults]: FinnhubResults[K] | null };
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [activity, setActivity] = useState<'lobbying' | 'spending' | 'patents'>(
    'lobbying',
  );
  const profile = r.companyProfile;
  const ticker =
    profile?.ticker ||
    r.stockInfo?.stock_symbol ||
    r.analystRecommendations?.symbol ||
    'Company';
  const earnings = r.earnings?.data ?? [];
  const surprises = r.earningsSurprises?.data ?? [];
  const analyst = r.analystRecommendations;
  const earningsChart = [...earnings]
    .sort((a, b) => a.year - b.year || a.quarter - b.quarter)
    .map((item) => ({
      period: `${item.year} Q${item.quarter}`,
      actual: item.epsActual,
      estimate: item.epsEstimate,
    }));
  const surpriseChart = [...surprises]
    .sort((a, b) => a.year - b.year || a.quarter - b.quarter)
    .map((item) => ({
      period: item.period || `${item.year} Q${item.quarter}`,
      actual: item.actual,
      estimate: item.estimate,
    }));
  const sentimentChart = [...(r.insiderSentiment?.data ?? [])]
    .sort((a, b) => a.year - b.year || a.month - b.month)
    .slice(-36)
    .map((item) => ({
      period: `${String(item.month).padStart(2, '0')}/${item.year}`,
      mspr: item.mspr.toFixed(2),
    }));
  const activityRows =
    activity === 'lobbying'
      ? (r.stockLobbying?.data ?? [])
      : activity === 'spending'
        ? (r.stockUsaSpending?.data ?? [])
        : (r.stockUsptoPatent?.data ?? []);
  const newsRows = (r.companyNews?.data ?? [])
    .map((item) => ({
      ...item,
      published: new Date(item.datetime * 1000).toLocaleDateString(),
    }))
    .sort((a, b) => b.datetime - a.datetime);
  const financialRows = r.financialsReported?.data ?? [];
  const financialSummary = financialRows.map((record) => ({
    year: record.year,
    quarter: `Q${record.quarter}`,
    form: record.form,
    startDate: formatDate(record.startDate),
    endDate: formatDate(record.endDate),
    filedDate: formatDate(record.filedDate),
    balanceSheet: Object.keys(record.report.bs ?? {}).length,
    incomeStatement: Object.keys(record.report.ic ?? {}).length,
    cashFlow: Object.keys(record.report.cf ?? {}).length,
  }));
  const insiderRows = r.insiderTransactions?.data ?? [];
  const filingRows = r.filings?.data ?? [];
  const peers = r.companyPeers?.data ?? [];

  return (
    <div className="space-y-5">
      <section className={`${panel} overflow-hidden`}>
        <div className="bg-linear-to-r from-sky-500/10 via-slate-900 to-indigo-500/10 p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {profile?.logo && (
                <Image
                  src={profile.logo}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 rounded-xl bg-white/5 object-contain p-1"
                />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold tracking-tight text-white">
                    {profile?.name || r.stockInfo?.description || ticker}
                  </h2>
                  <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2 py-1 text-xs font-semibold text-sky-300">
                    {ticker}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {[
                    profile?.finnhubIndustry,
                    profile?.exchange,
                    profile?.country,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Company profile'}
                </p>
              </div>
            </div>
            {profile?.weburl && (
              <a
                href={profile.weburl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-sky-300 hover:text-sky-200"
              >
                Company website ↗
              </a>
            )}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat
              label="Market cap"
              value={
                profile?.marketCapitalization
                  ? `${fmt(profile.marketCapitalization)} ${profile.currency || ''}`
                  : '—'
              }
              hint="Finnhub reported"
            />
            <Stat
              label="Shares outstanding"
              value={fmt(profile?.shareOutstanding)}
            />
            <Stat label="IPO date" value={formatDate(profile?.ipo)} />
            <Stat label="Symbol type" value={fmt(r.stockInfo?.type)} />
          </div>
        </div>
      </section>
      <nav className="flex gap-2 overflow-x-auto rounded-xl border border-white/8 bg-slate-950/60 p-1.5">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition ${tab === key ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </nav>
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid gap-5 xl:grid-cols-2">
            <ChartPanel
              title="Quarterly EPS"
              subtitle="Reported earnings compared with analyst estimates"
              data={earningsChart}
              lines={[
                { key: 'actual', label: 'Actual EPS', color: '#38bdf8' },
                { key: 'estimate', label: 'Estimate', color: '#818cf8' },
              ]}
            />
            <ChartPanel
              /* Perhaps replace with pie chart */
              title="EPS Surprises"
              subtitle="Last four reported quarters · reported versus estimated EPS"
              data={surpriseChart}
              tickFormatter={(value) => formatDate(value)}
              lines={[
                { key: 'actual', label: 'Actual EPS', color: '#34d399' },
                { key: 'estimate', label: 'Estimate', color: '#fbbf24' },
              ]}
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel
              title="Analyst Recommendations"
              subtitle={
                analyst
                  ? `As of ${formatDate(analyst.period)}`
                  : 'No recommendation data returned'
              }
            >
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-5">
                {[
                  ['Strong buy', analyst?.strongBuy, 'text-emerald-300'],
                  ['Buy', analyst?.buy, 'text-green-300'],
                  ['Hold', analyst?.hold, 'text-amber-300'],
                  ['Sell', analyst?.sell, 'text-orange-300'],
                  ['Strong sell', analyst?.strongSell, 'text-rose-300'],
                ].map(([label, value, color]) => (
                  <div
                    key={String(label)}
                    className="rounded-xl bg-slate-950/70 p-3 text-center"
                  >
                    <p className={`text-2xl font-semibold ${color}`}>
                      {fmt(value)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </Panel>
            <ChartPanel
              title="Insider Sentiment · MSPR"
              subtitle="Monthly sentiment score across up to the last 36 months"
              data={sentimentChart}
              lines={[{ key: 'mspr', label: 'MSPR', color: '#c084fc' }]}
            />
          </div>
          {peers.length > 0 && (
            <Panel title="Related Companies">
              <div className="flex flex-wrap gap-2 p-4">
                {peers.map((peer) => (
                  <span
                    key={peer}
                    className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm font-medium text-slate-300"
                  >
                    {peer}
                  </span>
                ))}
              </div>
            </Panel>
          )}
          <DataTable
            title="Recent Earnings"
            subtitle="Last four quarters returned by Finnhub"
            rows={earnings.map((item) => ({
              period: `${item.year} Q${item.quarter}`,
              date: item.date,
              hour: item.hour,
              epsActual: item.epsActual,
              epsEstimate: item.epsEstimate,
              revenueActual: item.revenueActual,
              revenueEstimate: item.revenueEstimate,
            }))}
          />
        </div>
      )}
      {tab === 'news' && (
        <DataTable
          title="Company News"
          subtitle="Latest coverage · select a headline link to read the source"
          rows={newsRows as unknown as Record<string, unknown>[]}
          columns={['published', 'source', 'headline', 'summary', 'url']}
        />
      )}
      {tab === 'insiders' && (
        <div className="space-y-5">
          <ChartPanel
            title="Monthly Insider Sentiment"
            subtitle="MSPR trend · at most 36 monthly observations"
            data={sentimentChart}
            lines={[{ key: 'mspr', label: 'MSPR', color: '#c084fc' }]}
          />
          <DataTable
            title="Insider Transactions"
            rows={insiderRows as unknown as Record<string, unknown>[]}
            columns={[
              'transactionDate',
              'filingDate',
              'name',
              'transactionCode',
              'share',
              'change',
              'transactionPrice',
            ]}
          />
        </div>
      )}
      {tab === 'filings' && (
        <DataTable
          title="SEC Filings"
          subtitle="Click a filing link to view the document"
          rows={filingRows as unknown as Record<string, unknown>[]}
          columns={[
            'filedDate',
            'acceptedDate',
            'form',
            'symbol',
            'accessNumber',
            'reportUrl',
            'filingUrl',
          ]}
        />
      )}
      {tab === 'financials' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title="Reported Financial Statements"
              subtitle="Annual and quarterly filing history"
            >
              <div className="overflow-auto p-4">
                <div className="space-y-2">
                  {financialSummary.map((item, index) => (
                    <details
                      key={`${item.year}-${item.quarter}-${index}`}
                      className="rounded-xl border border-white/8 bg-slate-950/50 p-3"
                    >
                      <summary className="cursor-pointer text-sm font-medium text-slate-200">
                        {item.year} {item.quarter} · {item.form}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          · Filed {item.filedDate}
                        </span>
                      </summary>
                      <p className="mt-2 text-xs text-slate-400">
                        {item.startDate} – {item.endDate} · {item.balanceSheet}{' '}
                        balance sheet · {item.incomeStatement} income ·{' '}
                        {item.cashFlow} cash flow line items
                      </p>
                      <div className="mt-3 grid gap-3 md:grid-cols-3">
                        {(['bs', 'ic', 'cf'] as const).map((section) => (
                          <div key={section}>
                            <p className="mb-1 text-xs font-semibold uppercase text-sky-300">
                              {section === 'bs'
                                ? 'Balance sheet'
                                : section === 'ic'
                                  ? 'Income statement'
                                  : 'Cash flow'}
                            </p>
                            <div className="max-h-56 overflow-auto rounded-lg bg-slate-900">
                              <table className="w-full text-left text-[11px]">
                                <thead className="sticky top-0 bg-slate-900 text-slate-500">
                                  <tr>
                                    <th className="px-2 py-1.5 font-medium">
                                      LINE ITEM
                                    </th>
                                    <th className="px-2 py-1.5 text-right font-medium">
                                      VALUE
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {Object.entries(
                                    financialRows[index]?.report[section] ?? {},
                                  ).map(([key, item]) => (
                                    <tr
                                      key={`${key}-${item.concept}`}
                                      className="border-t border-white/5"
                                    >
                                      <td
                                        className="px-2 py-1.5 text-slate-300"
                                        title={`${item.concept} · ${item.unit}`}
                                      >
                                        <span className="block">
                                          {metricLabel(item.label || key)}
                                        </span>
                                        {/*<span className="block break-all text-[10px] text-slate-500">
                                          {item.concept}
                                        </span>*/}
                                      </td>
                                      <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums text-slate-200">
                                        {fmt(item.value)}{' '}
                                        <span className="text-slate-500">
                                          {item.unit}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            </Panel>
            <Panel
              title="Company Metrics"
              subtitle="Key metrics currently available from Finnhub"
            >
              <div className="grid grid-cols-2 gap-2 p-4">
                {Object.entries(r.companyBasicFinancials?.metric ?? {})
                  .slice(0, 40)
                  .map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-slate-950/60 p-3">
                      <p className="text-[11px] text-slate-500">
                        {metricLabel(key)}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-200">
                        {fmt(value)}
                      </p>
                    </div>
                  ))}
              </div>
            </Panel>
          </div>
          <DataTable
            title="Reported Filing Periods"
            rows={financialSummary as unknown as Record<string, unknown>[]}
          />
        </div>
      )}
      {tab === 'government' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['lobbying', 'Lobbying'],
                ['spending', 'US government awards'],
                ['patents', 'Patents'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActivity(key)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium ${activity === key ? 'border-sky-400/40 bg-sky-400/10 text-sky-200' : 'border-white/10 bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                {label}
                <span className="ml-2 text-xs opacity-70">
                  {key === 'lobbying'
                    ? (r.stockLobbying?.data.length ?? 0)
                    : key === 'spending'
                      ? (r.stockUsaSpending?.data.length ?? 0)
                      : (r.stockUsptoPatent?.data.length ?? 0)}
                </span>
              </button>
            ))}
          </div>
          <DataTable
            title={
              activity === 'lobbying'
                ? 'Lobbying activity'
                : activity === 'spending'
                  ? 'US government awards'
                  : 'Patent activity'
            }
            rows={activityRows as unknown as Record<string, unknown>[]}
          />
        </div>
      )}
    </div>
  );
}
