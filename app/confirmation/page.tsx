'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeCheck, CheckCircle2 } from 'lucide-react';
import { PortalShell } from '@/components/PortalShell';
import { RequestStepper } from '@/components/RequestStepper';
import { useOdrs } from '@/lib/odrs-context';
import {
  COURIER_DELIVERY_FEE,
  formatPeso,
  INITIAL_DRAFT_FILES,
  INITIAL_DRAFT_ITEMS,
  ONLINE_PROCESSING_FEE,
  STAMP_TAX_FEE,
} from '@/lib/odrs-data';

export default function DocumentConfirmationPage() {
  const router = useRouter();
  const {
    currentUser,
    draftItems,
    draftFiles,
    draftClaimMethod,
    draftCourierAddress,
    submitDraftRequest,
  } = useOdrs();

  const [confirmed, setConfirmed] = useState(true);

  const itemsToConfirm =
    draftItems.length > 0 ? draftItems : INITIAL_DRAFT_ITEMS;
  const filesToConfirm =
    draftFiles.length > 0 ? draftFiles : INITIAL_DRAFT_FILES;

  const { totalCopies, docFee, courierFee, totalAmount } = useMemo(() => {
    const copies = itemsToConfirm.reduce((s, i) => s + i.copies, 0);
    const base = itemsToConfirm.reduce((s, i) => s + i.price * i.copies, 0);
    const courier =
      draftClaimMethod === 'courier' ? COURIER_DELIVERY_FEE : 0;
    return {
      totalCopies: copies,
      docFee: base,
      courierFee: courier,
      totalAmount: base + STAMP_TAX_FEE + ONLINE_PROCESSING_FEE + courier,
    };
  }, [itemsToConfirm, draftClaimMethod]);

  const handleSubmit = () => {
    if (!confirmed) return;
    submitDraftRequest();
    router.push('/review');
  };

  return (
    <PortalShell title="Document Confirmation" maxWidthClass="max-w-[1040px]">
      <RequestStepper activeStep={2} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Summary Column */}
        <div className="lg:col-span-8 flex flex-col gap-space-md">
          {/* Requester Info */}
          <section className="bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40">
            <div className="flex items-center justify-between gap-space-sm mb-space-md">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Requester Information
              </h2>
              <span className="inline-flex items-center gap-1 px-space-sm py-1 rounded bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                Record Matched
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  Full Name
                </p>
                <p className="font-body text-body-md text-on-surface font-medium">
                  {currentUser.legalName}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  PUP Student Number
                </p>
                <p className="font-body text-body-md text-on-surface font-medium tabular-nums">
                  {currentUser.studentNumber}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  Program &amp; College
                </p>
                <p className="font-body text-body-md text-on-surface">
                  {currentUser.program}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  PUP WebMail
                </p>
                <p className="font-body text-body-md text-on-surface break-all">
                  {currentUser.email}
                </p>
              </div>
            </div>
          </section>

          {/* Requested Documents */}
          <section className="bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40">
            <div className="flex items-center justify-between gap-space-sm mb-space-md">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Requested Documents
              </h2>
              <Link
                href="/new-request"
                className="font-label text-label-md text-primary hover:text-secondary underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Edit Selection
              </Link>
            </div>

            <div className="divide-y divide-outline-variant/40">
              {itemsToConfirm.map((item) => (
                <div
                  key={item.id}
                  className="py-space-sm flex items-center justify-between gap-space-md"
                >
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {item.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {item.copies} {item.copies === 1 ? 'Copy' : 'Copies'} •
                      Purpose: {item.purpose}
                    </p>
                  </div>
                  <span className="font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap">
                    {formatPeso(item.price * item.copies)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Uploaded Attachments & Claiming */}
          <section className="bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 grid grid-cols-1 sm:grid-cols-2 gap-space-lg">
            <div>
              <h3 className="font-label text-label-lg text-on-surface mb-space-xs">
                Attached Requirements
              </h3>
              <div className="flex flex-col gap-space-xs">
                {filesToConfirm.map((file) => (
                  <div
                    key={file.id}
                    className="p-space-sm rounded-md bg-surface-container-low flex items-center gap-space-xs"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-success shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {file.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-label text-label-lg text-on-surface mb-space-xs">
                Claiming Method
              </h3>
              <p className="font-body text-body-md text-on-surface">
                {draftClaimMethod === 'courier'
                  ? 'Courier Delivery'
                  : 'Registrar Window Pick-up'}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {draftClaimMethod === 'courier'
                  ? draftCourierAddress || 'Metro Manila / Provincial Door-to-Door'
                  : 'Est. Release: 5–7 working days'}
              </p>
            </div>
          </section>
        </div>

        {/* Right Fee Breakdown & Submit */}
        <aside className="lg:col-span-4 bg-surface-container-lowest rounded-lg p-space-lg border border-outline-variant/40 flex flex-col gap-space-md sticky top-24">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Fee Breakdown
          </h2>

          <div className="flex flex-col gap-space-sm pb-space-md border-b border-outline-variant/50">
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant tabular-nums">
                Document Fee ({totalCopies}{' '}
                {totalCopies === 1 ? 'copy' : 'copies'})
              </span>
              <span className="text-on-surface tabular-nums">
                {formatPeso(docFee)}
              </span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">
                Documentary Stamp Tax
              </span>
              <span className="text-on-surface tabular-nums">
                {formatPeso(STAMP_TAX_FEE)}
              </span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">
                Online Processing Fee
              </span>
              <span className="text-on-surface tabular-nums">
                {formatPeso(ONLINE_PROCESSING_FEE)}
              </span>
            </div>
            {courierFee > 0 && (
              <div className="flex justify-between text-body-md">
                <span className="text-on-surface-variant">
                  Courier Delivery Fee
                </span>
                <span className="text-on-surface tabular-nums">
                  {formatPeso(courierFee)}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="font-label text-label-lg text-on-surface">
              Total Amount Due
            </span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {formatPeso(totalAmount)}
            </span>
          </div>

          <label className="p-space-sm rounded-md bg-surface-container-low border border-outline-variant/40 flex items-start gap-space-xs cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 rounded border-outline text-primary focus:ring-primary cursor-pointer"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              I confirm all details are accurate and ready for Registrar
              verification.
            </span>
          </label>

          <button
            type="button"
            disabled={!confirmed}
            onClick={handleSubmit}
            className={`w-full inline-flex items-center justify-center gap-space-sm h-11 px-space-lg rounded-md border font-label text-label-lg whitespace-nowrap transition-all ${
              confirmed
                ? 'maroon-glass text-on-primary border-on-primary/15 hover:brightness-110 cursor-pointer'
                : 'bg-surface-container text-on-surface-variant border-outline-variant cursor-not-allowed'
            }`}
          >
            <span>Submit Request</span>
            <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => router.push('/new-request')}
            className="w-full h-10 rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer"
          >
            Back to Edit Request
          </button>
        </aside>
      </div>
    </PortalShell>
  );
}
