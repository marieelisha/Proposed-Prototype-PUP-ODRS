'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  FilePlus,
  FileText,
  Trash2,
  Upload,
  CheckCircle2,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { PortalShell } from '@/components/PortalShell';
import { RequestStepper } from '@/components/RequestStepper';
import { useOdrs } from '@/lib/odrs-context';
import {
  COURIER_DELIVERY_FEE,
  DOCUMENT_CATALOG,
  DOCUMENT_PURPOSES,
  formatPeso,
} from '@/lib/odrs-data';

export default function NewDocumentRequestPage() {
  const router = useRouter();
  const {
    draftItems,
    draftFiles,
    draftClaimMethod,
    draftCourierAddress,
    addDraftDocument,
    updateDraftCopies,
    updateDraftPurpose,
    removeDraftDocument,
    clearDraft,
    addDraftFile,
    removeDraftFile,
    setDraftClaimMethod,
    setDraftCourierAddress,
  } = useOdrs();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DOCUMENT_CATALOG;
    return DOCUMENT_CATALOG.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const docsSubtotal = useMemo(() => {
    return draftItems.reduce((sum, item) => sum + item.price * item.copies, 0);
  }, [draftItems]);

  const estimatedTotal =
    docsSubtotal +
    (draftItems.length > 0 && draftClaimMethod === 'courier'
      ? COURIER_DELIVERY_FEE
      : 0);

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    Array.from(files).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        setUploadError(`"${file.name}" exceeds the 10 MB maximum file size.`);
        return;
      }
      addDraftFile(file);
    });
  };

  const canContinue = draftItems.length > 0;

  return (
    <PortalShell title="New Document Request" maxWidthClass="max-w-[960px]">
      <RequestStepper activeStep={1} />

      {/* Simple Search-First Document Selector */}
      <section className="bg-surface-container-lowest rounded-lg p-space-md border border-outline-variant/40 flex flex-col gap-space-sm">
        <div className="flex items-start justify-between gap-space-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Find &amp; Add Academic Document
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Type a document name to add it to your request.
            </p>
          </div>
          {(draftItems.length > 0 || draftFiles.length > 0) && (
            <button
              type="button"
              onClick={clearDraft}
              className="font-label text-label-sm text-on-surface-variant hover:text-primary underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Clear Draft
            </button>
          )}
        </div>

        <div className="relative" ref={searchContainerRef}>
          <div className="relative flex items-center">
            <Search
              className="w-5 h-5 absolute left-3.5 text-primary pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search document (e.g., Transcript of Records, Good Moral, COG, Diploma)..."
              autoComplete="off"
              className="w-full h-12 pl-11 pr-space-md rounded-md bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>

          {searchOpen && (
            <div className="absolute z-30 left-0 right-0 mt-1 bg-surface-container-lowest rounded-md border border-outline-variant divide-y divide-outline-variant/40 max-h-60 overflow-y-auto shadow-lg">
              {searchMatches.length === 0 ? (
                <div className="p-space-md text-body-sm text-on-surface-variant">
                  No matching PUP document found.
                </div>
              ) : (
                searchMatches.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      addDraftDocument(doc);
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    className="w-full text-left px-space-md py-space-sm hover:bg-surface-container-low flex items-center justify-between gap-space-sm cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="font-label text-label-md text-on-surface">
                        {doc.name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {doc.eta}
                      </p>
                    </div>
                    <span className="font-label text-label-md text-primary tabular-nums whitespace-nowrap">
                      + Add (₱{doc.price})
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Selected Documents List or Empty State */}
        <div className="flex flex-col gap-space-sm pt-space-xs">
          {draftItems.length === 0 ? (
            <div className="p-space-lg rounded-md bg-surface-container-low/50 border border-dashed border-outline-variant flex flex-col items-center justify-center text-center gap-space-xs">
              <FilePlus
                className="w-6 h-6 text-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-label text-label-md text-on-surface">
                No documents added yet
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Use the search bar above to find and add a PUP academic
                document.
              </p>
            </div>
          ) : (
            draftItems.map((item) => (
              <div
                key={item.id}
                className="px-space-md py-space-sm rounded-md bg-surface-container-low/70 border border-outline-variant/50 flex flex-col md:flex-row md:items-center justify-between gap-space-md"
              >
                <div className="flex items-start gap-space-sm">
                  <FileText
                    className="w-5 h-5 text-primary mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {item.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {formatPeso(item.price)} / copy • {item.eta}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-space-md">
                  <select
                    aria-label={`Purpose for ${item.name}`}
                    value={item.purpose}
                    onChange={(e) =>
                      updateDraftPurpose(item.id, e.target.value)
                    }
                    className="h-9 px-space-sm rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer"
                  >
                    {DOCUMENT_PURPOSES.map((purpose) => (
                      <option key={purpose} value={purpose}>
                        {purpose}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center border border-outline-variant rounded-md bg-surface-container-lowest">
                    <button
                      type="button"
                      onClick={() => updateDraftCopies(item.id, -1)}
                      aria-label="Decrease copies"
                      className="w-8 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-label text-label-md text-on-surface tabular-nums">
                      {item.copies}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateDraftCopies(item.id, 1)}
                      aria-label="Increase copies"
                      className="w-8 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-label text-label-lg text-primary tabular-nums min-w-[76px] text-right">
                    {formatPeso(item.price * item.copies)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeDraftDocument(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 rounded text-outline hover:text-error hover:bg-error-container/40 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Supporting Files Upload */}
      <section className="bg-surface-container-lowest rounded-lg p-space-md border border-outline-variant/40 flex flex-col gap-space-sm">
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Upload Requirements
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Attach your valid PUP ID or Clearance Form (PDF, JPG, PNG • Max 10
            MB).
          </p>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          className={`rounded-lg border-2 border-dashed transition-colors duration-150 py-space-md px-space-lg flex flex-col items-center justify-center text-center gap-space-xs cursor-pointer ${
            dragActive
              ? 'border-primary bg-primary-fixed/15'
              : 'border-outline-variant bg-surface-container-low/50 hover:border-primary/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            multiple
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-space-xs px-space-md h-10 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary font-label text-label-md cursor-pointer"
          >
            <Upload className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Upload File</span>
          </button>
          <p className="font-body text-body-md text-on-surface font-medium">
            Choose a file or drag &amp; drop it here
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Maximum 10 MB file size
          </p>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="p-space-sm rounded-md bg-error-container text-on-error-container flex items-center gap-space-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm">{uploadError}</span>
          </div>
        )}

        {draftFiles.length > 0 && (
          <div className="flex flex-col gap-space-sm">
            {draftFiles.map((file) =>
              file.status === 'uploading' ? (
                <div
                  key={file.id}
                  className="px-space-md py-space-sm rounded-md border border-primary/40 bg-surface-container-lowest flex flex-col gap-space-sm"
                >
                  <div className="flex items-center justify-between gap-space-md">
                    <div className="flex items-center gap-space-sm min-w-0">
                      <div className="w-10 h-10 rounded-md bg-primary-fixed/50 text-primary flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-on-surface truncate">
                          {file.name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant flex items-center gap-space-xs tabular-nums">
                          <span>{file.sizeLabel}</span>
                          <span>•</span>
                          <span className="text-primary font-medium">
                            Uploading {file.progress}%
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDraftFile(file.id)}
                      aria-label={`Cancel upload for ${file.name}`}
                      className="p-1.5 rounded text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      <X className="w-[18px] h-[18px]" aria-hidden="true" />
                    </button>
                  </div>
                  <div
                    className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden"
                    role="progressbar"
                    aria-valuenow={file.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${file.progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  key={file.id}
                  className="px-space-md py-space-sm rounded-md border border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between gap-space-md"
                >
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-10 h-10 rounded-md bg-primary-fixed/50 text-primary flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">
                        {file.name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant flex items-center gap-space-xs tabular-nums">
                        <span>
                          {file.sizeLabel} / {file.sizeLabel}
                        </span>
                        <span>•</span>
                        <span className="text-success inline-flex items-center gap-1">
                          <CheckCircle2
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          Completed
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDraftFile(file.id)}
                    aria-label={`Remove ${file.name}`}
                    className="p-1.5 rounded text-outline hover:text-error cursor-pointer"
                  >
                    <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>
              )
            )}
          </div>
        )}
      </section>

      {/* Claiming Method & Footer Actions */}
      <section className="bg-surface-container-lowest rounded-lg p-space-md border border-outline-variant/40 flex flex-col gap-space-sm">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Claiming Method
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
          <label
            className={`p-space-md rounded-md flex items-start gap-space-sm cursor-pointer transition-colors ${
              draftClaimMethod === 'pickup'
                ? 'border-2 border-primary bg-primary-fixed/15'
                : 'border border-outline-variant hover:border-primary/60'
            }`}
          >
            <input
              type="radio"
              name="claim"
              value="pickup"
              checked={draftClaimMethod === 'pickup'}
              onChange={() => setDraftClaimMethod('pickup')}
              className="mt-1 text-primary focus:ring-primary cursor-pointer"
            />
            <div>
              <p className="font-label text-label-lg text-on-surface">
                Registrar Window Pick-up
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Free • PUP Sta. Mesa, South Wing Window 4
              </p>
            </div>
          </label>

          <label
            className={`p-space-md rounded-md flex items-start gap-space-sm cursor-pointer transition-colors ${
              draftClaimMethod === 'courier'
                ? 'border-2 border-primary bg-primary-fixed/15'
                : 'border border-outline-variant hover:border-primary/60'
            }`}
          >
            <input
              type="radio"
              name="claim"
              value="courier"
              checked={draftClaimMethod === 'courier'}
              onChange={() => setDraftClaimMethod('courier')}
              className="mt-1 text-primary focus:ring-primary cursor-pointer"
            />
            <div>
              <p className="font-label text-label-lg text-on-surface">
                Courier Delivery
              </p>
              <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                ₱180.00 • Metro Manila &amp; Provincial door-to-door
              </p>
            </div>
          </label>
        </div>

        {draftClaimMethod === 'courier' && (
          <label className="flex flex-col gap-space-xs pt-space-xs">
            <span className="font-label text-label-md text-on-surface">
              Complete Delivery Address
            </span>
            <input
              type="text"
              value={draftCourierAddress}
              onChange={(e) => setDraftCourierAddress(e.target.value)}
              placeholder="Unit / Street, Barangay, City, Province, Postal Code"
              className="w-full h-11 px-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>
        )}

        <div className="pt-space-sm border-t border-outline-variant/40 flex flex-col sm:flex-row items-center justify-between gap-space-md">
          <div className="flex items-baseline gap-space-sm">
            <span className="font-body text-body-md text-on-surface-variant">
              Estimated Document Total:
            </span>
            <span
              className={`font-headline text-headline-md tabular-nums ${
                canContinue ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {formatPeso(estimatedTotal)}
            </span>
          </div>

          <div className="flex items-center gap-space-sm w-full sm:w-auto">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="flex-1 sm:flex-initial h-11 px-space-lg rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-lg cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => router.push('/confirmation')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-space-sm h-11 px-space-xl rounded-md font-label text-label-lg whitespace-nowrap transition-all ${
                canContinue
                  ? 'maroon-glass text-on-primary border border-on-primary/15 hover:brightness-110 cursor-pointer'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant cursor-not-allowed'
              }`}
            >
              <span>Continue to Confirmation</span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
