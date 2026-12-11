import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Loader2,
  Maximize2,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { MAX_IMAGE_SIZE_BYTES, formatFileSize } from "../utils/uploadToImgbb";

const STATUS_META = {
  ready: {
    label: "Ready",
    Icon: Clock3,
    badgeClassName:
      "border-sky-200/80 bg-sky-50 text-sky-800 dark:border-sky-900/70 dark:bg-sky-950/50 dark:text-sky-300",
    iconClassName: "",
  },
  uploading: {
    label: "Uploading",
    Icon: Loader2,
    badgeClassName:
      "border-sky-200/80 bg-sky-50 text-sky-800 dark:border-sky-900/70 dark:bg-sky-950/50 dark:text-sky-300",
    iconClassName: "animate-spin",
  },
  uploaded: {
    label: "Uploaded",
    Icon: CheckCircle2,
    badgeClassName:
      "border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300",
    iconClassName: "",
  },
  failed: {
    label: "Failed",
    Icon: AlertCircle,
    badgeClassName:
      "border-rose-300/80 bg-rose-50 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300",
    iconClassName: "",
  },
};

const STATUS_MESSAGES = {
  ready: "Selected and ready to upload.",
  uploading: "Uploading to ImgBB. You can still replace or remove the image.",
  uploaded:
    "Screenshot attached. Review it above, then submit your registration.",
  failed: "",
};

const ACTION_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-ui text-[11px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] disabled:pointer-events-none disabled:opacity-50";

const DANGER_ACTION_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-rose-300/80 bg-rose-50 px-3.5 py-1.5 font-ui text-[11px] font-semibold text-rose-800 transition-colors hover:border-rose-400 disabled:pointer-events-none disabled:opacity-50 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-300";

const SKIP_ACTION_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-sky-300/80 bg-sky-50 px-3.5 py-1.5 font-ui text-[11px] font-semibold text-sky-800 transition-colors hover:border-sky-400 disabled:pointer-events-none disabled:opacity-50 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300";

function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META.ready;
  const Icon = meta.Icon;

  return (
    <span
      aria-live="polite"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] ${meta.badgeClassName}`}
    >
      <Icon
        size={12}
        className={meta.iconClassName}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}

/**
 * Optional transaction-screenshot picker with an inline preview window.
 * The parent owns the upload/state; this component only renders it and
 * manages the full-view lightbox.
 */
export default function TransactionScreenshotField({
  screenshot,
  error,
  disabled = false,
  onSelectFile,
  onRemove,
  onRetry,
  onSubmitWithoutScreenshot,
}) {
  const inputRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Close the lightbox if the image is removed while it is open.
  useEffect(() => {
    if (!screenshot.previewUrl) setIsLightboxOpen(false);
  }, [screenshot.previewUrl]);

  // Lock page scroll, focus the close button, and support Escape to close.
  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") setIsLightboxOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen]);

  const status = screenshot.status || "ready";
  const fileName = screenshot.file?.name ?? "Transaction screenshot";

  function handleInputChange(event) {
    const file = event.target.files?.[0];
    // Reset so choosing the same file again still fires a change event.
    event.target.value = "";
    if (file) onSelectFile(file);
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-ui text-[13px] font-semibold text-[var(--text)]">
          Transaction Screenshot
        </p>
        <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-muted)] px-2 py-0.5 font-ui text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--text-soft)]">
          Optional
        </span>
      </div>
      <p
        id="screenshot-help"
        className="mt-1 max-w-2xl font-ui text-[11px] leading-relaxed text-[var(--text-soft)] sm:text-xs"
      >
        Add a payment confirmation screenshot if you have one. JPG, PNG, WebP,
        or GIF up to {formatFileSize(MAX_IMAGE_SIZE_BYTES)}. Upload starts as
        soon as you choose a file.
      </p>

      <input
        ref={inputRef}
        id="screenshot"
        name="screenshot"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleInputChange}
        aria-describedby="screenshot-help"
        disabled={disabled}
      />

      {screenshot.previewUrl ? (
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)]">
          <div className="flex flex-col gap-4 p-3 sm:flex-row sm:p-4">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="group relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] sm:h-40 sm:w-56"
              aria-label={`Open larger preview of ${fileName}`}
            >
              <img
                src={screenshot.previewUrl}
                alt={`Transaction screenshot preview: ${fileName}`}
                className="h-full w-full object-contain"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#04121d]/85 px-2 py-1 font-ui text-[10px] font-semibold text-white backdrop-blur-sm transition-colors group-hover:bg-[#04121d]">
                <Maximize2 size={11} aria-hidden="true" />
                View larger
              </span>
            </button>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className="truncate font-ui text-sm font-semibold text-[var(--text)]"
                    title={fileName}
                  >
                    {fileName}
                  </p>
                  <p className="mt-0.5 font-ui text-[11px] text-[var(--text-soft)]">
                    {formatFileSize(screenshot.file?.size ?? 0)}
                  </p>
                </div>
                <StatusBadge status={status} />
              </div>

              <p className="mt-2 font-ui text-[11px] leading-relaxed text-[var(--text-muted)]">
                {status === "failed"
                  ? "The screenshot could not be uploaded. Retry, remove it, or submit without it."
                  : STATUS_MESSAGES[status]}
              </p>

              {(screenshot.error || error) && status === "failed" && (
                <p className="mt-1.5 font-ui text-[11px] leading-relaxed text-rose-600 dark:text-rose-400">
                  {screenshot.error || error}
                </p>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={disabled}
                  className={ACTION_CLASS}
                >
                  <ImagePlus size={13} aria-hidden="true" />
                  Change / Replace Image
                </button>
                <button
                  type="button"
                  onClick={onRemove}
                  disabled={disabled}
                  className={DANGER_ACTION_CLASS}
                >
                  <Trash2 size={13} aria-hidden="true" />
                  Remove Image
                </button>
                {status === "failed" && (
                  <>
                    <button
                      type="button"
                      onClick={onRetry}
                      disabled={disabled}
                      className={ACTION_CLASS}
                    >
                      <RefreshCw size={13} aria-hidden="true" />
                      Retry upload
                    </button>
                    <button
                      type="button"
                      onClick={onSubmitWithoutScreenshot}
                      disabled={disabled}
                      className={SKIP_ACTION_CLASS}
                    >
                      Submit without screenshot
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-muted)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300">
              <ImagePlus size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="font-ui text-sm font-semibold text-[var(--text)]">
                No screenshot selected
              </p>
              <p className="mt-0.5 font-ui text-[11px] leading-relaxed text-[var(--text-muted)]">
                You can skip this. It only helps the organizers verify your
                payment faster.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className={ACTION_CLASS}
          >
            <ImagePlus size={13} aria-hidden="true" />
            Choose image
          </button>
        </div>
      )}

      {error && status !== "failed" && (
        <p
          role="alert"
          className="mt-2 font-ui text-xs leading-relaxed text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      )}

      {isLightboxOpen &&
        screenshot.previewUrl &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Transaction screenshot full view"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#03111b]/85 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setIsLightboxOpen(false);
              }
            }}
          >
            <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[var(--bg-elevated)] shadow-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-ui text-sm font-semibold text-[var(--text)]">
                    {fileName}
                  </p>
                  <p className="font-ui text-[11px] text-[var(--text-soft)]">
                    {formatFileSize(screenshot.file?.size ?? 0)}
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                  aria-label="Close full preview"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-auto bg-[var(--bg-muted)] p-3 sm:p-4">
                <img
                  src={screenshot.previewUrl}
                  alt={`Transaction screenshot full view: ${fileName}`}
                  className="mx-auto max-h-[72vh] w-auto max-w-full rounded-lg object-contain"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
