'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IdCard, Printer, X } from 'lucide-react';
import { DocumentRequestRecord, OdrsUser } from '@/lib/odrs-data';

interface ClaimStubModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: DocumentRequestRecord;
  user: OdrsUser;
}

export function ClaimStubModal({
  isOpen,
  onClose,
  request,
  user,
}: ClaimStubModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const docSummary = request.items
    .map(
      (item) =>
        `${item.name} • ${item.copies} ${item.copies === 1 ? 'Copy' : 'Copies'}`
    )
    .join(', ');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stub-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-space-md sm:p-space-lg"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[460px] bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden shadow-xl"
          >
            {/* Maroon Header */}
            <div className="maroon-glass px-space-lg py-space-md text-on-primary flex items-center justify-between">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed">
                  PUP Office of the Registrar
                </p>
                <h2
                  id="stub-modal-title"
                  className="font-headline text-headline-sm text-on-primary"
                >
                  Official Claim Stub
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="no-print w-8 h-8 rounded-md bg-[#660000] text-on-primary hover:bg-on-primary/25 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-space-md p-space-md rounded-md bg-surface-container-low border border-outline-variant/50">
                <div className="min-w-0">
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Reference Number
                  </p>
                  <p className="font-headline text-headline-sm text-primary tabular-nums">
                    {request.referenceNo}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
                    OR: {request.orNumber}
                  </p>
                </div>
                <div className="w-20 h-20 rounded-md bg-surface-container-lowest border border-outline-variant p-2 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 36 36"
                    className="w-full h-full text-on-surface"
                    aria-hidden="true"
                  >
                    <rect
                      x="2"
                      y="2"
                      width="10"
                      height="10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <rect x="5" y="5" width="4" height="4" fill="currentColor" />
                    <rect
                      x="24"
                      y="2"
                      width="10"
                      height="10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <rect x="27" y="5" width="4" height="4" fill="currentColor" />
                    <rect
                      x="2"
                      y="24"
                      width="10"
                      height="10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <rect x="5" y="27" width="4" height="4" fill="currentColor" />
                    <rect x="15" y="4" width="3" height="3" fill="currentColor" />
                    <rect x="15" y="10" width="6" height="3" fill="currentColor" />
                    <rect x="4" y="15" width="6" height="3" fill="currentColor" />
                    <rect x="14" y="16" width="8" height="4" fill="currentColor" />
                    <rect x="26" y="15" width="6" height="3" fill="currentColor" />
                    <rect x="15" y="24" width="4" height="4" fill="currentColor" />
                    <rect x="22" y="22" width="5" height="5" fill="currentColor" />
                    <rect x="29" y="26" width="5" height="8" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-space-sm text-body-sm">
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Requester
                  </p>
                  <p className="font-medium text-on-surface">{user.fullName}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Student Number
                  </p>
                  <p className="font-medium text-on-surface tabular-nums">
                    {user.studentNumber}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Document
                  </p>
                  <p className="font-medium text-on-surface">{docSummary}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Claiming Location
                  </p>
                  <p className="text-on-surface tabular-nums">
                    {request.claimingLocation} (Est. {request.estRelease})
                  </p>
                </div>
              </div>

              <div className="p-space-sm rounded-md bg-warning-container/70 border border-warning/30 flex items-start gap-space-xs">
                <IdCard
                  className="text-warning w-4 h-4 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-on-warning-container">
                  {request.claimMethod === 'courier'
                    ? 'Present a valid government or PUP ID to the authorized courier upon delivery.'
                    : 'Present this Claim Stub and your valid PUP ID at Window 4 upon release.'}
                </span>
              </div>

              <div className="no-print flex items-center gap-space-sm pt-space-xs">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-space-xs h-10 px-space-md rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer whitespace-nowrap transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-md bg-primary maroon-glass text-on-primary font-label text-label-md hover:brightness-110 cursor-pointer whitespace-nowrap transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
