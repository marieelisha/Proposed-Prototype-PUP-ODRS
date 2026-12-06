'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Search, CheckCircle2, Clock, PackageCheck } from 'lucide-react';
import { PortalShell } from '@/components/PortalShell';
import { useOdrs } from '@/lib/odrs-context';
import { formatPeso, RequestStatus } from '@/lib/odrs-data';

type FilterTab = 'all' | 'processing' | 'ready' | 'claimed';

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, requests, setActiveReviewId } = useOdrs();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const claimed = requests.filter((r) => r.status === 'claimed').length;
    const processing = requests.filter((r) => r.status === 'processing').length;
    const ready = requests.filter((r) => r.status === 'ready').length;
    return {
      total: requests.length,
      claimed,
      processing,
      ready,
    };
  }, [requests]);

  const latestActive = useMemo(() => {
    return (
      requests.find((r) => r.status === 'processing') ||
      requests.find((r) => r.status === 'ready') ||
      requests[0]
    );
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (!q) return true;
      const docMatch = r.items.some((i) => i.name.toLowerCase().includes(q));
      return (
        r.referenceNo.toLowerCase().includes(q) ||
        docMatch ||
        r.dateFiled.toLowerCase().includes(q)
      );
    });
  }, [requests, filter, searchQuery]);

  // Donut chart geometry (radius = 44, circumference = 2 * pi * 44 = 276.46)
  const circumference = 276.46;
  const totalSafe = Math.max(1, counts.total);
  const claimedDash = (counts.claimed / totalSafe) * circumference;
  const processingDash = (counts.processing / totalSafe) * circumference;
  const readyDash = (counts.ready / totalSafe) * circumference;

  // Pipeline progress width (stage 1..5 -> x positions 44, 162, 280, 398, 516)
  const stageWidthMap: Record<number, number> = {
    1: 0,
    2: 118,
    3: 236,
    4: 354,
    5: 472,
  };

  const handleOpenReview = (requestId: string) => {
    setActiveReviewId(requestId);
    router.push('/review');
  };

  const renderStatusBadge = (status: RequestStatus) => {
    if (status === 'processing') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded bg-warning-container text-on-warning-container whitespace-nowrap"
        >
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm">Processing</span>
        </span>
      );
    }
    if (status === 'ready') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded bg-success-container text-on-success-container whitespace-nowrap"
        >
          <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm">Ready for Release</span>
        </span>
      );
    }
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded bg-surface-container text-on-surface-variant whitespace-nowrap"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="font-label text-label-sm">Claimed</span>
      </span>
    );
  };

  const latestStage = latestActive ? latestActive.currentStage : 3;
  const pipelineStages = [
    {
      num: 1,
      x: 44,
      title: 'Submitted',
      sub: latestActive?.stageDates.submitted.split('•')[0].trim() || 'Nov 27',
    },
    {
      num: 2,
      x: 162,
      title: 'Paid',
      sub: latestActive?.stageDates.paid || 'OR Verified',
    },
    {
      num: 3,
      x: 280,
      title: 'Verifying',
      sub: latestActive?.stageDates.verifying || 'In Progress',
    },
    {
      num: 4,
      x: 398,
      title: 'Dry Seal',
      sub: latestActive?.stageDates.drySeal || 'Pending',
    },
    {
      num: 5,
      x: 516,
      title: 'Release',
      sub: latestActive?.stageDates.release || 'Est. Dec 9',
    },
  ];

  return (
    <PortalShell title="Dashboard" maxWidthClass="max-w-[1160px]">
      {/* Maroon Glass Welcome Banner */}
      <section className="maroon-glass rounded-xl p-space-lg text-on-primary border border-on-primary/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed">
            Office of the University Registrar
          </p>
          <h2 className="font-headline text-headline-md text-on-primary mt-space-xs text-balance">
            Mabuhay, {currentUser.fullName}
          </h2>
          <p className="font-body text-body-md text-on-primary/85 mt-space-xs">
            Request official academic records or track your active registrar
            clearances below.
          </p>
        </div>

        <Link
          href="/new-request"
          className="shrink-0 inline-flex items-center justify-center gap-space-sm h-11 px-space-lg rounded-md bg-surface-container-lowest text-primary hover:bg-tertiary-fixed transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="font-label text-label-lg">New Document Request</span>
        </Link>
      </section>

      {/* Visual Request Overview (Pipeline Graphic + Distribution Chart) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-stretch">
        {/* Left: Active Request Stage Graphic */}
        <article className="lg:col-span-7 h-full bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 flex flex-col justify-between gap-space-md">
          <header className="flex items-center justify-between gap-space-sm">
            <div className="min-w-0">
              <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                Latest Active Request
              </p>
              <h3 className="font-headline text-headline-sm text-on-surface truncate tabular-nums">
                {latestActive
                  ? `${latestActive.referenceNo} • ${
                      latestActive.items[0]?.name.split('(')[0].trim() ||
                      'Academic Document'
                    }`
                  : 'No active requests'}
              </h3>
            </div>
            {latestActive && (
              <button
                type="button"
                onClick={() => handleOpenReview(latestActive.id)}
                className="font-label text-label-md text-primary hover:text-secondary underline underline-offset-4 cursor-pointer shrink-0 whitespace-nowrap"
              >
                Track Details
              </button>
            )}
          </header>

          {/* Inline SVG 5-Stage Pipeline Graphic */}
          <div className="w-full py-space-sm">
            <svg
              viewBox="0 0 560 92"
              className="w-full h-auto"
              role="img"
              aria-label={`Request progress: Stage ${latestStage} of 5`}
            >
              {/* Background track */}
              <rect
                x="44"
                y="26"
                width="472"
                height="4"
                rx="2"
                fill="#e4e2e1"
              />
              {/* Completed track */}
              <rect
                x="44"
                y="26"
                width={stageWidthMap[latestStage] ?? 236}
                height="4"
                rx="2"
                fill="#800000"
              />

              {pipelineStages.map((stage) => {
                const isDone = stage.num < latestStage;
                const isActive = stage.num === latestStage;
                return (
                  <g key={stage.num}>
                    {isDone ? (
                      <>
                        <circle cx={stage.x} cy="28" r="14" fill="#15803d" />
                        <path
                          d={`M${stage.x - 6} 28l4 4 8-8`}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    ) : isActive ? (
                      <>
                        <circle cx={stage.x} cy="28" r="16" fill="#ffdad4" />
                        <circle cx={stage.x} cy="28" r="12" fill="#800000" />
                        <circle cx={stage.x} cy="28" r="4" fill="#ffffff" />
                      </>
                    ) : (
                      <>
                        <circle
                          cx={stage.x}
                          cy="28"
                          r="13"
                          fill="#f0eded"
                          stroke="#e2bfb9"
                          strokeWidth="1.5"
                        />
                        <text
                          x={stage.x}
                          y="32"
                          textAnchor="middle"
                          fill="#5a413d"
                          fontSize="11"
                          fontWeight="600"
                        >
                          {stage.num}
                        </text>
                      </>
                    )}

                    <text
                      x={stage.x}
                      y="64"
                      textAnchor="middle"
                      fill={isActive ? '#570000' : isDone ? '#1b1c1c' : '#5a413d'}
                      fontSize="11"
                      fontWeight={isActive ? '700' : isDone ? '600' : '500'}
                    >
                      {stage.title}
                    </text>
                    <text
                      x={stage.x}
                      y="80"
                      textAnchor="middle"
                      fill="#5a413d"
                      fontSize="10"
                    >
                      {stage.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </article>

        {/* Right: Request Status Distribution Graphic */}
        <article className="lg:col-span-5 h-full bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 flex flex-col justify-between gap-space-md">
          <header>
            <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              AY 2025–2026 Summary
            </p>
            <h3 className="font-headline text-headline-sm text-on-surface">
              Request Distribution
            </h3>
          </header>

          <div className="flex items-center gap-space-lg">
            {/* Inline SVG Donut Chart */}
            <svg
              viewBox="0 0 120 120"
              className="w-28 h-28 shrink-0"
              role="img"
              aria-label={`${counts.total} total requests: ${counts.claimed} claimed, ${counts.processing} processing, ${counts.ready} ready`}
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#f0eded"
                strokeWidth="14"
              />
              {counts.claimed > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#800000"
                  strokeWidth="14"
                  strokeDasharray={`${claimedDash} ${circumference}`}
                  transform="rotate(-90 60 60)"
                />
              )}
              {counts.processing > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="14"
                  strokeDasharray={`${processingDash} ${circumference}`}
                  strokeDashoffset={-claimedDash}
                  transform="rotate(-90 60 60)"
                />
              )}
              {counts.ready > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#15803d"
                  strokeWidth="14"
                  strokeDasharray={`${readyDash} ${circumference}`}
                  strokeDashoffset={-(claimedDash + processingDash)}
                  transform="rotate(-90 60 60)"
                />
              )}
              <text
                x="60"
                y="57"
                textAnchor="middle"
                fill="#1b1c1c"
                fontSize="20"
                fontWeight="700"
              >
                {counts.total}
              </text>
              <text
                x="60"
                y="73"
                textAnchor="middle"
                fill="#5a413d"
                fontSize="10"
                fontWeight="500"
              >
                Requests
              </text>
            </svg>

            <ul className="flex-1 flex flex-col gap-space-sm">
              <li className="flex items-center justify-between text-body-sm">
                <span className="flex items-center gap-space-xs text-on-surface">
                  <span
                    className="w-2.5 h-2.5 rounded-sm bg-primary-container inline-block"
                    aria-hidden="true"
                  />
                  <span>Claimed</span>
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {counts.claimed}
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="flex items-center gap-space-xs text-on-surface">
                  <span
                    className="w-2.5 h-2.5 rounded-sm bg-warning inline-block"
                    aria-hidden="true"
                  />
                  <span>Processing</span>
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {counts.processing}
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="flex items-center gap-space-xs text-on-surface">
                  <span
                    className="w-2.5 h-2.5 rounded-sm bg-success inline-block"
                    aria-hidden="true"
                  />
                  <span>Ready for Pickup</span>
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {counts.ready}
                </span>
              </li>
            </ul>
          </div>
        </article>
      </section>

      {/* Recent Requests Table */}
      <section className="flex flex-col gap-space-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Your Document Requests
          </h2>

          <div className="flex flex-wrap items-center gap-space-sm">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 absolute left-3 text-outline pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by ref or document..."
                aria-label="Filter document requests"
                className="h-10 pl-9 pr-space-sm rounded-md bg-surface-container-lowest border border-outline-variant/60 text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none w-52"
              />
            </div>

            <div className="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-md border border-outline-variant/40">
              {(
                [
                  { id: 'all', label: `All (${counts.total})` },
                  { id: 'processing', label: 'Processing' },
                  { id: 'ready', label: 'Ready' },
                  { id: 'claimed', label: 'Claimed' },
                ] as { id: FilterTab; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-space-md h-8 rounded font-label text-label-sm cursor-pointer whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-surface-container-lowest text-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/50 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant/60">
                <th scope="col" className="py-space-sm px-space-md">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Reference No.
                  </span>
                </th>
                <th scope="col" className="py-space-sm px-space-md">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Document Requested
                  </span>
                </th>
                <th scope="col" className="py-space-sm px-space-md">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Date Filed
                  </span>
                </th>
                <th scope="col" className="py-space-sm px-space-md">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Fee
                  </span>
                </th>
                <th scope="col" className="py-space-sm px-space-md">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Status
                  </span>
                </th>
                <th scope="col" className="py-space-sm px-space-md text-right">
                  <span className="font-label text-label-md text-on-surface-variant uppercase">
                    Action
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-space-xl px-space-md text-center text-body-md text-on-surface-variant"
                  >
                    No document requests match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const primaryItem = req.items[0];
                  const extraCount = req.items.length - 1;
                  const totalCopies = req.items.reduce(
                    (s, i) => s + i.copies,
                    0
                  );
                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-surface-container-low/60 transition-colors duration-150"
                    >
                      <td className="py-space-md px-space-md whitespace-nowrap">
                        <span className="font-label text-label-md text-primary tabular-nums">
                          {req.referenceNo}
                        </span>
                      </td>
                      <td className="py-space-md px-space-md">
                        <p className="font-body text-body-md text-on-surface font-medium">
                          {primaryItem?.name || 'Academic Record'}
                          {extraCount > 0 ? ` (+${extraCount} more)` : ''}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {totalCopies} {totalCopies === 1 ? 'Copy' : 'Copies'} •{' '}
                          {primaryItem?.purpose || 'Official Use'}
                        </p>
                      </td>
                      <td className="py-space-md px-space-md whitespace-nowrap">
                        <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                          {req.dateFiled}
                        </span>
                      </td>
                      <td className="py-space-md px-space-md whitespace-nowrap">
                        <span className="font-body text-body-md text-on-surface tabular-nums">
                          {formatPeso(req.totalFee)}
                        </span>
                      </td>
                      <td className="py-space-md px-space-md whitespace-nowrap">
                        {renderStatusBadge(req.status)}
                      </td>
                      <td className="py-space-md px-space-md text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenReview(req.id)}
                          className="px-space-md h-8 rounded bg-surface-container-low hover:bg-primary-fixed/50 text-primary font-label text-label-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
