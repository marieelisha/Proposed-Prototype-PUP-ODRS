'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  QrCode,
  X,
} from 'lucide-react';
import { PortalShell } from '@/components/PortalShell';
import { RequestStepper } from '@/components/RequestStepper';
import { ClaimStubModal } from '@/components/ClaimStubModal';
import { useOdrs } from '@/lib/odrs-context';
import { formatPeso } from '@/lib/odrs-data';

export default function RequestReviewPage() {
  const router = useRouter();
  const {
    requests,
    activeReviewId,
    setActiveReviewId,
    currentUser,
    advanceRequestStage,
    startFreshDraft,
  } = useOdrs();

  const [stubModalOpen, setStubModalOpen] = useState(false);
  const [showStubBanner, setShowStubBanner] = useState(false);
  const [dismissedSuccessId, setDismissedSuccessId] = useState<string | null>(
    null
  );

  const activeRequest = useMemo(() => {
    return (
      requests.find((r) => r.id === activeReviewId) || requests[0]
    );
  }, [requests, activeReviewId]);

  const primaryDocName =
    activeRequest.items.length === 1
      ? activeRequest.items[0].name
      : `${activeRequest.items[0]?.name || 'Requested Document'} (+${activeRequest.items.length - 1} more)`;

  const additionalFees =
    activeRequest.stampTax +
    activeRequest.processingFee +
    activeRequest.courierFee;

  const isSuccessVisible =
    Boolean(activeRequest.justSubmitted) &&
    dismissedSuccessId !== activeRequest.id;

  const stages = [
    {
      num: 1,
      title: 'Submitted',
      dateLabel: activeRequest.stageDates.submitted,
      description:
        'Online request filed and Student Number validated against PUP SIS.',
    },
    {
      num: 2,
      title: 'Paid',
      dateLabel: activeRequest.stageDates.paid,
      description: `Order of Payment generated (${activeRequest.orNumber}). ${
        activeRequest.currentStage > 2
          ? 'Payment verified and Official Receipt issued.'
          : 'Proceed with online payment verification.'
      }`,
    },
    {
      num: 3,
      title: 'Verifying',
      dateLabel: activeRequest.stageDates.verifying,
      description:
        activeRequest.currentStage > 3
          ? 'Registrar evaluator completed academic record audit.'
          : activeRequest.currentStage === 3
            ? 'Registrar evaluator is auditing academic records and clearance.'
            : 'Registrar evaluator will audit academic records once OR is verified.',
    },
    {
      num: 4,
      title: 'Dry Seal',
      dateLabel: activeRequest.stageDates.drySeal,
      description:
        activeRequest.currentStage > 4
          ? 'Signed by the University Registrar and stamped with official dry seal.'
          : 'Awaiting University Registrar signatory and official dry seal.',
    },
    {
      num: 5,
      title: 'Release',
      dateLabel: activeRequest.stageDates.release,
      description:
        activeRequest.status === 'claimed'
          ? `Document released and claimed (${activeRequest.claimingLocation}).`
          : activeRequest.status === 'ready'
            ? `Document is ready for claiming at ${activeRequest.claimingLocation}.`
            : `Document will be staged at ${activeRequest.claimingLocation} for claiming.`,
    },
  ];

  const getAdvanceActionLabel = () => {
    if (activeRequest.status === 'claimed') return null;
    if (activeRequest.currentStage === 2) return 'Verify OR Payment';
    if (activeRequest.currentStage === 3) return 'Complete Verification';
    if (activeRequest.currentStage === 4) return 'Mark Ready for Release';
    if (activeRequest.currentStage === 5 && activeRequest.status === 'ready') {
      return 'Confirm Document Claimed';
    }
    return null;
  };

  const advanceActionLabel = getAdvanceActionLabel();

  const handleOpenStub = () => {
    setShowStubBanner(true);
    setStubModalOpen(true);
  };

  return (
    <PortalShell title="Request Review" maxWidthClass="max-w-[1040px]">
      <RequestStepper activeStep={3} />

      {/* Success Banner */}
      {isSuccessVisible && (
        <section className="bg-success-container/60 border border-success/30 rounded-lg px-space-md py-space-sm flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm">
            <CheckCircle2
              className="w-5 h-5 text-success shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-label text-label-md text-on-success-container">
                Request {activeRequest.referenceNo} Submitted Successfully
              </p>
              <p className="font-body text-body-sm text-on-success-container">
                Your application has been queued for Registrar verification and
                Official Receipt issuance.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissedSuccessId(activeRequest.id)}
            className="text-on-success-container/80 hover:text-on-success-container cursor-pointer shrink-0 p-1"
            aria-label="Dismiss confirmation message"
          >
            <X className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Maroon Glass Request Banner */}
      <section className="maroon-glass rounded-lg p-space-md text-on-primary border border-on-primary/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
        <div className="min-w-0">
          <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed tabular-nums">
            REFERENCE NO. {activeRequest.referenceNo}
          </p>
          <h2 className="font-headline text-headline-md text-on-primary mt-0.5 truncate">
            {primaryDocName}
          </h2>
          <p className="font-body text-body-sm text-on-primary/85 mt-0.5 tabular-nums">
            Filed {activeRequest.dateFiled} • {activeRequest.claimingLocation} •
            Est. Release: {activeRequest.estRelease}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm w-full lg:w-auto">
          <select
            aria-label="Select active request"
            value={activeRequest.id}
            onChange={(e) => setActiveReviewId(e.target.value)}
            className="h-10 px-space-md rounded-md bg-[#660000] border border-on-primary/30 text-body-sm text-on-primary focus:border-tertiary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-fixed cursor-pointer max-w-full sm:max-w-[290px]"
          >
            {requests.map((req) => (
              <option
                key={req.id}
                value={req.id}
                className="text-on-surface bg-surface-container-lowest"
              >
                {req.referenceNo} — {req.items[0]?.name || 'Document Request'}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleOpenStub}
            className="inline-flex items-center gap-space-xs h-10 px-space-md rounded-md bg-surface-container-lowest text-primary hover:bg-tertiary-fixed font-label text-label-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <QrCode className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Claim Stub</span>
          </button>
        </div>
      </section>

      {/* Claim Stub Feedback Banner */}
      {showStubBanner && (
        <div className="px-space-md py-space-sm rounded-md bg-success-container text-on-success-container border border-success/30 flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm tabular-nums">
              Claim Stub #{activeRequest.referenceNo} is ready. Present your PUP
              ID at Window 4 upon release.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowStubBanner(false)}
            className="text-on-success-container cursor-pointer shrink-0 p-1"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left: Registrar Processing Timeline */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40">
          <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Registrar Processing Timeline
            </h2>
            {advanceActionLabel && (
              <button
                type="button"
                onClick={() => advanceRequestStage(activeRequest.id)}
                className="no-print inline-flex items-center gap-space-xs h-8 px-space-sm rounded-md bg-surface-container-low border border-outline-variant text-primary hover:bg-primary-fixed/40 font-label text-label-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{advanceActionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <ol className="relative flex flex-col gap-space-md">
            {stages.map((stage, idx) => {
              const isClaimedComplete =
                activeRequest.status === 'claimed' && stage.num <= 5;
              const isCompleted =
                isClaimedComplete ||
                stage.num < activeRequest.currentStage ||
                (activeRequest.status === 'ready' && stage.num < 5);
              const isActive =
                !isCompleted && stage.num === activeRequest.currentStage;
              const isLast = idx === stages.length - 1;

              return (
                <li
                  key={stage.num}
                  className="relative flex items-start gap-space-md"
                >
                  {/* Stage Circle */}
                  {isCompleted ? (
                    <div className="relative z-10 w-7 h-7 rounded-full bg-success text-on-success flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </div>
                  ) : isActive ? (
                    <div className="relative z-10 w-7 h-7 rounded-full border-2 border-primary bg-surface-container-lowest flex items-center justify-center shrink-0 mt-0.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                    </div>
                  ) : (
                    <div className="relative z-10 w-7 h-7 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant flex items-center justify-center font-label text-label-sm shrink-0 mt-0.5 tabular-nums">
                      {stage.num}
                    </div>
                  )}

                  {/* Vertical Connecting Line */}
                  {!isLast && (
                    <div
                      className={`absolute left-3.5 top-8 bottom-[-16px] w-px ${
                        isCompleted ? 'bg-success/40' : 'bg-outline-variant'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-space-sm">
                      <p
                        className={`font-label text-label-lg ${
                          isActive
                            ? 'text-primary'
                            : isCompleted
                              ? 'text-on-surface'
                              : 'text-on-surface-variant'
                        }`}
                      >
                        {stage.title}
                      </p>
                      <span
                        className={`font-body text-body-sm tabular-nums ${
                          isActive
                            ? 'text-primary font-medium'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {stage.dateLabel}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {stage.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Right Column: Requested Documents & Submitted Requirements */}
        <div className="lg:col-span-5 flex flex-col gap-space-md">
          <section className="bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 flex flex-col gap-space-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Requested Documents
            </h2>

            {activeRequest.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-space-sm pt-space-xs"
              >
                <div className="min-w-0">
                  <p className="font-label text-label-md text-on-surface">
                    {item.name}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.copies} {item.copies === 1 ? 'Copy' : 'Copies'} •{' '}
                    {item.purpose}
                  </p>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
                  {formatPeso(item.price * item.copies)}
                </span>
              </div>
            ))}

            {additionalFees > 0 && (
              <div className="flex items-center justify-between gap-space-sm pt-space-xs border-t border-outline-variant/40">
                <span className="font-body text-body-sm text-on-surface-variant">
                  {activeRequest.courierFee > 0
                    ? 'Stamp, Processing & Courier'
                    : 'Documentary Stamp & Processing'}
                </span>
                <span className="font-body text-body-sm text-on-surface tabular-nums shrink-0">
                  {formatPeso(additionalFees)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between gap-space-sm pt-space-xs border-t border-outline-variant/50">
              <span className="font-label text-label-lg text-on-surface">
                Total Paid / Due
              </span>
              <span className="font-headline text-headline-sm text-primary tabular-nums">
                {formatPeso(activeRequest.totalFee)}
              </span>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 flex flex-col gap-space-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Submitted Requirements
            </h2>

            <div className="flex flex-col gap-space-xs">
              {activeRequest.attachments.map((file) => (
                <div
                  key={file.id}
                  className="px-space-md py-space-sm rounded-md bg-surface-container-low border border-outline-variant/40 flex items-center justify-between gap-space-sm"
                >
                  <div className="flex items-center gap-space-xs min-w-0">
                    <CheckCircle2
                      className="w-4 h-4 text-success shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {file.name}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">
                    {file.sizeLabel}
                  </span>
                </div>
              ))}
            </div>

            <div className="no-print flex items-center gap-space-sm">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="flex-1 h-10 rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer whitespace-nowrap transition-colors"
              >
                Back to Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  startFreshDraft();
                  router.push('/new-request');
                }}
                className="flex-1 h-10 rounded-md bg-primary maroon-glass text-on-primary font-label text-label-md hover:brightness-110 cursor-pointer whitespace-nowrap transition-all"
              >
                New Request
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Official Claim Stub Modal */}
      <ClaimStubModal
        isOpen={stubModalOpen}
        onClose={() => setStubModalOpen(false)}
        request={activeRequest}
        user={currentUser}
      />
    </PortalShell>
  );
}
