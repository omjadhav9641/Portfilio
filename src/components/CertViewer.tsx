"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import type { CertificateContent } from "@/lib/content";

interface CertViewerProps {
  certificates: CertificateContent[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function CertViewer({
  certificates,
  activeIndex,
  onChangeIndex,
  onClose,
}: CertViewerProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [loadedCertId, setLoadedCertId] = useState<string | null>(null);

  const activeCert =
    activeIndex !== null ? certificates[activeIndex] ?? null : null;
  const imageLoaded = Boolean(activeCert && loadedCertId === activeCert.id);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowLeft" && certificates.length > 1) {
        onChangeIndex(
          (activeIndex - 1 + certificates.length) % certificates.length
        );
      } else if (e.key === "ArrowRight" && certificates.length > 1) {
        onChangeIndex((activeIndex + 1) % certificates.length);
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, certificates.length, onChangeIndex, onClose]);

  if (activeIndex === null || !activeCert || typeof document === "undefined") {
    return null;
  }

  const hasMultiple = certificates.length > 1;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-0 backdrop-blur-[2px] md:items-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-viewer-title"
        className="modal-enter glass flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[20px] md:rounded-[20px]"
      >
        <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-current/20" />
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/90 px-5 py-3.5 md:px-6">
          <div className="min-w-0 flex-1">
            <h3
              id="cert-viewer-title"
              className="break-words text-base font-semibold text-text sm:text-lg"
            >
              {activeCert.title}
            </h3>
            <p className="font-mono text-xs text-muted">
              {activeCert.issuer}
              {activeCert.date ? ` · ${activeCert.date}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeCert.fileUrl ? (
              <a
                href={activeCert.fileUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-11 items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:border-border-hover hover:text-accent-ink md:inline-flex"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download</span>
              </a>
            ) : null}

            {activeCert.verifyUrl ? (
              <a
                href={activeCert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
              >
                <span>Verify</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-border bg-surface text-muted transition-colors duration-150 hover:border-border-hover hover:text-text active:scale-[0.98]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative z-10 flex-1 overflow-auto overscroll-contain bg-surface-2/95 p-5 md:p-6">
          {activeCert.fileType === "pdf" ? (
            <>
              <div className="card-surface flex flex-col items-center justify-center gap-4 p-6 text-center md:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-border bg-surface-2 text-accent-ink">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-semibold text-text">
                    PDF Certificate
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Open in your device viewer or download directly.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3">
                  <a
                    href={activeCert.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-btn-primary px-4 text-sm font-medium text-btn-primary-fg transition duration-150 active:scale-[0.98]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Open PDF</span>
                  </a>
                  <a
                    href={activeCert.fileUrl}
                    download
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-border-hover bg-surface px-4 text-sm font-medium text-text transition duration-150 active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
              </div>

              <div className="hidden h-[65vh] min-h-[360px] w-full flex-col overflow-hidden rounded-[12px] border border-border bg-surface md:flex">
                <iframe
                  src={activeCert.fileUrl}
                  title={activeCert.title}
                  className="h-full w-full flex-1 border-0"
                />
                <div className="flex items-center justify-between border-t border-border bg-surface-2 px-4 py-2 text-xs text-muted">
                  <span>If the PDF preview does not load in your browser:</span>
                  <a
                    href={activeCert.fileUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-accent-ink hover:underline"
                  >
                    Open / Download PDF
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="relative mx-auto aspect-[4/3] max-h-[68svh] w-full touch-pinch-zoom overflow-auto rounded-[12px] border border-border bg-surface">
              {!imageLoaded ? (
                <div
                  aria-hidden="true"
                  className="skeleton-shimmer absolute inset-0"
                />
              ) : null}
              <Image
                src={activeCert.fileUrl}
                alt={activeCert.title}
                fill
                sizes="(max-width: 1024px) 100vw, 860px"
                onLoad={() => setLoadedCertId(activeCert.id)}
                className={`object-contain transition-opacity duration-200 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>
          )}
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 border-t border-border bg-surface/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          {hasMultiple ? (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex(
                    (activeIndex - 1 + certificates.length) % certificates.length
                  )
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-text transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <span className="font-mono text-xs text-muted">
                {activeIndex + 1} / {certificates.length}
              </span>

              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex + 1) % certificates.length)
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-text transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="flex w-full justify-end md:hidden">
              <a
                href={activeCert.fileUrl}
                download
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-4 text-sm font-medium text-text active:scale-[0.98]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
