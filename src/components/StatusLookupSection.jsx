import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { lookupRegistrationStatus } from "../api/registrations";

const PRIMARY_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-ui text-sm font-semibold text-[#06263a] shadow-[0_8px_24px_rgba(56,189,248,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#38bdf8] hover:shadow-[0_10px_28px_rgba(56,189,248,0.3)] active:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#041a28] dark:hover:bg-[#7dd3fc]";

const SECONDARY_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-transparent px-5 py-3 font-ui text-sm font-semibold text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60";

const INPUT_BASE_CLASS =
  "w-full rounded-xl border bg-[var(--bg-elevated)] px-3.5 py-3 font-ui text-sm text-[var(--text)] placeholder:text-[var(--text-soft)] transition-colors disabled:cursor-not-allowed disabled:opacity-70";

/** Visual treatment + helper copy for each registration status. */
const STATUS_META = {
  Pending: {
    Icon: Clock3,
    note: "Your registration has been received. Payment verification is in progress.",
    badge:
      "border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300",
    panel:
      "border-amber-200/80 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20",
    iconWrap:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  Confirmed: {
    Icon: CheckCircle2,
    note: "Your payment is verified and your seat on the tour is confirmed.",
    badge:
      "border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300",
    panel:
      "border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20",
    iconWrap:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  Rejected: {
    Icon: XCircle,
    note: "This registration was not approved. Please contact the organizers if you believe this is a mistake.",
    badge:
      "border-rose-200/80 bg-rose-50 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300",
    panel:
      "border-rose-200/80 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20",
    iconWrap:
      "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

const FALLBACK_STATUS_META = {
  Icon: Clock3,
  note: "Your registration is on file.",
  badge:
    "border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--text)]",
  panel: "border-[var(--border)] bg-[var(--bg-muted)]",
  iconWrap: "bg-[var(--bg-elevated)] text-[var(--accent-strong)]",
  dot: "bg-[var(--accent)]",
};

const PAYMENT_DOT = {
  bKash: "bg-[#E2136E]",
  Nagad: "bg-[#F7941D]",
};

/** Format an ISO timestamp into a readable local date/time. */
function formatSubmittedDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Turn an axios failure into a friendly, actionable message. */
function buildLookupError(error) {
  const response = error?.response;

  if (!response) {
    return {
      title: "Could not reach the server",
      message:
        "Check your internet connection and try again. Your Student ID is still here.",
    };
  }

  const data = response.data ?? {};
  const message =
    typeof data.message === "string" && data.message.trim()
      ? data.message.trim()
      : typeof data.error === "string" && data.error.trim()
        ? data.error.trim()
        : "";

  if (response.status === 400) {
    return {
      title: "Check your Student ID",
      message: message || "Please enter a valid Student ID.",
    };
  }

  if (response.status === 404) {
    return {
      title: "No registration found",
      message:
        message ||
        "No registration found for this Student ID. Double-check the ID or register first.",
    };
  }

  if (response.status >= 500) {
    return {
      title: "Server error",
      message:
        message ||
        "Something went wrong while checking your status. Please try again in a moment.",
    };
  }

  return {
    title: "Could not check status",
    message: message || "Please try again.",
  };
}

function DetailItem({ label, value, className = "" }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-soft)]">
        {label}
      </dt>
      <dd className="mt-1 break-words font-ui text-sm font-medium text-[var(--text)]">
        {value}
      </dd>
    </div>
  );
}

export default function StatusLookupSection() {
  const [studentId, setStudentId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const hasFeedback = Boolean(result || error);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLoading) return;

    const trimmedId = studentId.trim();

    if (!trimmedId) {
      setResult(null);
      setError({
        title: "Student ID required",
        message: "Please enter your Student ID to check your status.",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const data = await lookupRegistrationStatus(trimmedId);
      const registration =
        data?.registration ?? data?.data?.registration ?? null;

      if (!registration) {
        setError({
          title: "No registration found",
          message: "No registration found for this Student ID.",
        });
      } else {
        setResult(registration);
      }
    } catch (lookupError) {
      setError(buildLookupError(lookupError));
    } finally {
      setIsLoading(false);
    }
  }

  function handleClear() {
    setStudentId("");
    setResult(null);
    setError(null);
  }

  const meta = result
    ? (STATUS_META[result.status] ?? FALLBACK_STATUS_META)
    : FALLBACK_STATUS_META;
  const StatusIcon = meta.Icon;

  return (
    <section
      id="status-section"
      className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:px-10"
    >
      <div className="surface-card mx-auto max-w-4xl rounded-[1.75rem] px-5 py-9 sm:px-9 sm:py-11 lg:px-12">
        <header className="flex items-start gap-4">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300 sm:flex">
            <Search size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-strong)] sm:text-[11px]">
              Registration status
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Check Booking Status
            </h2>
            <p className="mt-2 max-w-2xl font-ui text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
              Enter your Student ID to check your registration and payment
              status.
            </p>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-7"
          aria-busy={isLoading}
        >
          <label
            htmlFor="status-student-id"
            className="font-ui text-[13px] font-semibold text-[var(--text)]"
          >
            Student ID
          </label>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="status-student-id"
              name="studentId"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. 202112345"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              aria-describedby="status-student-id-hint"
              className={`${INPUT_BASE_CLASS} sm:flex-1 ${
                error
                  ? "border-rose-400/80 dark:border-rose-500/60"
                  : "border-[var(--border-strong)] focus:border-[var(--accent)]"
              }`}
            />
            <div className="flex gap-2.5">
              <button
                type="submit"
                disabled={isLoading}
                className={`${PRIMARY_BUTTON_CLASS} flex-1 whitespace-nowrap sm:flex-none`}
              >
                {isLoading ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Search size={16} aria-hidden="true" />
                )}
                {isLoading ? "Checking…" : "Check Status"}
              </button>
              {hasFeedback && (
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading}
                  className={SECONDARY_BUTTON_CLASS}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <p
            id="status-student-id-hint"
            className="mt-2 font-ui text-[11px] leading-relaxed text-[var(--text-soft)]"
          >
            Spaces and letter case are ignored.
          </p>
        </form>

        {result && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 rounded-2xl border p-5 sm:p-6 ${meta.panel}`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.iconWrap}`}
              >
                <StatusIcon size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-soft)]">
                  Booking status
                </p>
                <span
                  className={`mt-1.5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-ui text-xs font-semibold uppercase tracking-[0.14em] ${meta.badge}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                    aria-hidden="true"
                  />
                  {result.status}
                </span>
              </div>
            </div>

            <p className="mt-3 font-ui text-sm leading-relaxed text-[var(--text-muted)]">
              {meta.note}
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
              <DetailItem label="Full name" value={result.fullName} />
              <DetailItem label="Student ID" value={result.studentId} />
              <DetailItem label="Batch" value={result.batch} />
              <DetailItem label="Department" value={result.department} />
              <DetailItem label="T-shirt size" value={result.tShirtSize} />
              <DetailItem
                label="Payment method"
                value={
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        PAYMENT_DOT[result.paymentMethod] ??
                        "bg-[var(--accent)]"
                      }`}
                      aria-hidden="true"
                    />
                    {result.paymentMethod}
                  </span>
                }
              />
              <DetailItem
                label="Transaction ID"
                value={<span className="break-all">{result.transactionId}</span>}
              />
              <DetailItem
                label="Submitted date"
                value={formatSubmittedDate(result.createdAt)}
              />
            </dl>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-200/80 bg-rose-50/70 p-5 sm:p-6 dark:border-rose-900/60 dark:bg-rose-950/25"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                <AlertCircle size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-editorial text-lg font-semibold text-[var(--text)] sm:text-xl">
                  {error.title}
                </h3>
                <p className="mt-1 font-ui text-sm leading-relaxed text-[var(--text-muted)]">
                  {error.message}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
