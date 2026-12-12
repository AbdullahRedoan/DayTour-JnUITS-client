import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Download,
  Eye,
  Loader2,
  LockKeyhole,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  ADMIN_UNAUTHORIZED_EVENT,
  clearAdminOpen,
  clearAdminToken,
  deleteAdminRegistration,
  fetchAdminRegistrations,
  getAdminToken,
  loginAdmin,
  setAdminOpen,
  setAdminToken,
  updateAdminRegistrationStatus,
  verifyAdminToken,
} from "../api/admin";

const EMPTY_SUMMARY = { total: 0, pending: 0, confirmed: 0, rejected: 0 };
const STATUS_OPTIONS = ["Pending", "Confirmed", "Rejected"];
const STATUS_FILTERS = ["All", ...STATUS_OPTIONS];
const PAYMENT_FILTERS = ["All", "bKash", "Nagad"];
const TSHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const BREAKDOWN_SCOPES = [
  { key: "all", label: "All registrations" },
  { key: "confirmed", label: "Confirmed only" },
];

const SURFACE_INPUT_CLASS =
  "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-ui text-sm text-[var(--text)] placeholder:text-[var(--text-soft)] transition-colors focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-70";

const PRIMARY_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-ui text-sm font-semibold text-[#06263a] shadow-[0_8px_24px_rgba(56,189,248,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#38bdf8] active:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#041a28] dark:hover:bg-[#7dd3fc]";

const GHOST_BUTTON_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 font-ui text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60";

const STATUS_BADGE_CLASS = {
  Pending:
    "border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300",
  Confirmed:
    "border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300",
  Rejected:
    "border-rose-200/80 bg-rose-50 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300",
};

const STAT_CARDS = [
  {
    key: "total",
    label: "Total",
    Icon: Users,
    iconWrap:
      "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  },
  {
    key: "pending",
    label: "Pending",
    Icon: Clock3,
    iconWrap:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  },
  {
    key: "confirmed",
    label: "Confirmed",
    Icon: CheckCircle2,
    iconWrap:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  },
  {
    key: "rejected",
    label: "Rejected",
    Icon: XCircle,
    iconWrap:
      "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  },
];

const PAYMENT_DOT = {
  bKash: "bg-[#E2136E]",
  Nagad: "bg-[#F7941D]",
};

// --------------------------------------------------------------------- helpers

function normalizeSummary(summary) {
  const read = (key) => {
    const value = Number(summary?.[key]);
    return Number.isFinite(value) ? value : 0;
  };
  return {
    total: read("total"),
    pending: read("pending"),
    confirmed: read("confirmed"),
    rejected: read("rejected"),
  };
}

function formatDate(value) {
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

function readErrorMessage(data) {
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error.trim();
  }
  return "";
}

function buildLoginError(error) {
  const response = error?.response;

  if (!response) {
    return {
      title: "Could not reach the server",
      message: "Check your internet connection and try again.",
    };
  }

  if (response.status === 401) {
    return {
      title: "Invalid credentials",
      message:
        readErrorMessage(response.data) ||
        "The email or password you entered is incorrect.",
    };
  }

  return {
    title: "Sign in failed",
    message:
      readErrorMessage(response.data) ||
      "Something went wrong while signing in. Please try again.",
  };
}

function buildDashboardError(error, title = "Something went wrong") {
  const response = error?.response;

  if (!response) {
    return {
      title: "Could not reach the server",
      message: "Check your internet connection and try again.",
    };
  }

  return {
    title,
    message:
      readErrorMessage(response.data) ||
      "The request failed. Please try again.",
  };
}

function adjustSummary(summary, fromStatus, toStatus) {
  if (!fromStatus || !toStatus || fromStatus === toStatus) return summary;
  const fromKey = fromStatus.toLowerCase();
  const toKey = toStatus.toLowerCase();
  if (summary[fromKey] == null || summary[toKey] == null) return summary;

  return {
    ...summary,
    [fromKey]: Math.max(0, summary[fromKey] - 1),
    [toKey]: summary[toKey] + 1,
  };
}

/**
 * Count T-shirt production quantities by size and sleeve.
 * Rows are filtered by scope ("all" or "confirmed"), never by table filters.
 */
function buildTShirtBreakdown(registrations, scope) {
  const rows = registrations.filter(
    (registration) =>
      scope === "all" || registration.status === "Confirmed",
  );

  const sizes = TSHIRT_SIZES.map((size) => ({
    size,
    half: 0,
    full: 0,
    total: 0,
  }));
  const bySize = new Map(sizes.map((entry) => [entry.size, entry]));

  for (const registration of rows) {
    const entry = bySize.get(registration.tShirtSize);
    if (!entry) continue;

    if (registration.tShirtSleeve === "Full Sleeve") entry.full += 1;
    else entry.half += 1;
    entry.total += 1;
  }

  const half = sizes.reduce((sum, entry) => sum + entry.half, 0);
  const full = sizes.reduce((sum, entry) => sum + entry.full, 0);

  return { sizes, half, full, total: half + full };
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

/** Download the given rows as a UTF-8 CSV that opens cleanly in Excel. */
function downloadCsv(registrations) {
  const headers = [
    "Student ID",
    "Full Name",
    "Batch",
    "Department",
    "Designation",
    "JnUITS ID",
    "T-shirt Size",
    "T-shirt Sleeve",
    "Payment Method",
    "Transaction ID",
    "Sender Phone",
    "Phone",
    "Email",
    "Status",
    "Comments",
    "Screenshot URL",
    "Submitted At",
  ];

  const rows = registrations.map((item) => [
    item.studentId,
    item.fullName,
    item.batch,
    item.department,
    item.designation,
    item.jnuitsId ?? "",
    item.tShirtSize,
    item.tShirtSleeve ?? "Half Sleeve",
    item.paymentMethod,
    item.transactionId,
    item.senderPhone,
    item.phone,
    item.email,
    item.status,
    item.comments,
    item.screenshotUrl,
    formatDate(item.createdAt),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  const blob = new Blob([`\uFEFF${csv}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `jnuits-registrations-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// --------------------------------------------------------------------- pieces

function StatusBadge({ status }) {
  const className = STATUS_BADGE_CLASS[status] ?? STATUS_BADGE_CLASS.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-ui text-[10px] font-semibold uppercase tracking-[0.12em] ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {status}
    </span>
  );
}

function FieldError({ children }) {
  return (
    <p className="mt-1.5 font-ui text-[11px] font-medium leading-relaxed text-rose-600 dark:text-rose-300">
      {children}
    </p>
  );
}

function LoginView({ onClose, notice = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError({
        title: "Missing details",
        message: "Enter your admin email and password to continue.",
      });
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const data = await loginAdmin({ email: trimmedEmail, password });
      if (!data?.token) {
        throw new Error("The server did not return a token.");
      }
      setAdminToken(data.token);
      // Let the dashboard pick up the new session through a reload-free path.
      window.dispatchEvent(
        new CustomEvent("jnuits-admin-login", {
          detail: { admin: data.admin ?? { email: trimmedEmail } },
        }),
      );
    } catch (loginError) {
      setError(buildLoginError(loginError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center py-8">
      <div className="surface-card w-full max-w-md rounded-[1.75rem] px-6 py-8 sm:px-8 sm:py-9">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300">
            <LockKeyhole size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="rounded-full border border-[var(--border)] p-2 text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 font-ui text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-strong)] sm:text-[11px]">
          Organizer access
        </p>
        <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
          Admin sign in
        </h2>
        <p className="mt-2 font-ui text-sm leading-relaxed text-[var(--text-muted)]">
          Restricted to JnUITS Day Tour organizers. Use the credentials
          configured on the server.
        </p>

        {notice && (
          <div className="mt-5 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 font-ui text-xs leading-relaxed text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/25 dark:text-amber-300">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="font-ui text-[13px] font-semibold text-[var(--text)]"
            >
              Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              autoFocus
              spellCheck={false}
              placeholder="admin@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(error)}
              className={`mt-2 ${SURFACE_INPUT_CLASS}`}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="font-ui text-[13px] font-semibold text-[var(--text)]"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(error)}
              className={`mt-2 ${SURFACE_INPUT_CLASS}`}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200/80 bg-rose-50/80 px-4 py-3 dark:border-rose-900/60 dark:bg-rose-950/25"
            >
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-300"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-ui text-xs font-semibold text-rose-800 dark:text-rose-200">
                  {error.title}
                </p>
                <p className="mt-0.5 font-ui text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                  {error.message}
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`${PRIMARY_BUTTON_CLASS} w-full`}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck size={16} aria-hidden="true" />
            )}
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

function DashboardView({ admin, onSignOut, onClose }) {
  const [registrations, setRegistrations] = useState([]);
  // Unfiltered rows power the T-shirt production breakdown independently of
  // the table's search/status/payment filters.
  const [allRegistrations, setAllRegistrations] = useState([]);
  const [breakdownScope, setBreakdownScope] = useState("all");
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [savingIds, setSavingIds] = useState(() => new Set());
  const [deletingIds, setDeletingIds] = useState(() => new Set());
  const [confirmingId, setConfirmingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const copyTimerRef = useRef(null);

  // Fetch registrations whenever a filter changes, with a small debounce so
  // typing in the search box does not fire a request per keystroke.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setListError(null);

      try {
        const hasActiveFilters =
          statusFilter !== "All" ||
          paymentFilter !== "All" ||
          search.trim() !== "";

        const [data, allData] = await Promise.all([
          fetchAdminRegistrations({
            status: statusFilter === "All" ? "" : statusFilter,
            paymentMethod: paymentFilter === "All" ? "" : paymentFilter,
            search: search.trim(),
            signal: controller.signal,
          }),
          hasActiveFilters
            ? fetchAdminRegistrations({ signal: controller.signal })
            : Promise.resolve(null),
        ]);

        const resolvedAll = allData ?? data;
        setRegistrations(
          Array.isArray(data?.registrations) ? data.registrations : [],
        );
        setAllRegistrations(
          Array.isArray(resolvedAll?.registrations)
            ? resolvedAll.registrations
            : [],
        );
        setSummary(normalizeSummary(data?.summary));
      } catch (error) {
        if (axios.isCancel(error) || error?.code === "ERR_CANCELED") return;
        if (error?.response?.status === 401) {
          setRegistrations([]);
          setAllRegistrations([]);
          setSummary(EMPTY_SUMMARY);
          return;
        }
        setListError(
          buildDashboardError(error, "Could not load registrations"),
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [statusFilter, paymentFilter, search, refreshKey]);

  // Clear the copy-feedback timer on unmount.
  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  async function handleStatusChange(registration, nextStatus) {
    if (!registration || registration.status === nextStatus) return;

    const { id, status: previousStatus } = registration;
    setSavingIds((current) => new Set(current).add(id));
    setListError(null);

    try {
      const data = await updateAdminRegistrationStatus(id, nextStatus);
      const updated = data?.registration ?? {
        ...registration,
        status: nextStatus,
      };

      setRegistrations((current) =>
        current
          .map((item) => (item.id === id ? updated : item))
          .filter(
            (item) =>
              item.id !== id ||
              statusFilter === "All" ||
              item.status === statusFilter,
          ),
      );
      setAllRegistrations((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      setSummary((current) =>
        adjustSummary(current, previousStatus, updated.status ?? nextStatus),
      );
    } catch (error) {
      if (error?.response?.status !== 401) {
        setListError(
          buildDashboardError(error, "Could not update that status"),
        );
      }
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  async function handleDelete(registration) {
    const { id, status } = registration;
    setDeletingIds((current) => new Set(current).add(id));
    setListError(null);

    try {
      await deleteAdminRegistration(id);
      setRegistrations((current) => current.filter((item) => item.id !== id));
      setAllRegistrations((current) =>
        current.filter((item) => item.id !== id),
      );
      setSummary((current) => ({
        ...current,
        total: Math.max(0, current.total - 1),
        [status.toLowerCase()]: Math.max(
          0,
          current[status.toLowerCase()] - 1,
        ),
      }));
      setConfirmingId(null);
    } catch (error) {
      if (error?.response?.status !== 401) {
        setListError(
          buildDashboardError(error, "Could not delete that registration"),
        );
      }
    } finally {
      setDeletingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  async function handleCopy(registration) {
    const value = registration.transactionId ?? "";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for browsers without the async clipboard API.
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    setCopiedId(registration.id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopiedId((current) => (current === registration.id ? null : current));
    }, 1600);
  }

  const showingFiltered =
    statusFilter !== "All" ||
    paymentFilter !== "All" ||
    search.trim() !== "";
  const activeFiltersLabel = showingFiltered
    ? "Filtered registrations"
    : "All registrations";

  const breakdown = buildTShirtBreakdown(allRegistrations, breakdownScope);

  const rowActions = (registration) => {
    const isSaving = savingIds.has(registration.id);
    const isDeleting = deletingIds.has(registration.id);

    return (
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={registration.status}
          onChange={(event) =>
            handleStatusChange(registration, event.target.value)
          }
          disabled={isSaving || isDeleting}
          aria-label={`Change status for ${registration.fullName}`}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-1.5 font-ui text-xs font-medium text-[var(--text)] transition-colors focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {isSaving && (
          <Loader2
            size={14}
            className="animate-spin text-[var(--accent-strong)]"
            aria-label="Saving status"
          />
        )}

        {confirmingId === registration.id ? (
          <span className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleDelete(registration)}
              disabled={isDeleting}
              className="inline-flex items-center gap-1 rounded-full border border-rose-300/80 bg-rose-50 px-2.5 py-1.5 font-ui text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {isDeleting ? (
                <Loader2 size={12} className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={12} aria-hidden="true" />
              )}
              Confirm Delete?
            </button>
            <button
              type="button"
              onClick={() => setConfirmingId(null)}
              disabled={isDeleting}
              className="rounded-full px-1.5 py-1 font-ui text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-60"
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingId(registration.id)}
            disabled={isSaving || isDeleting}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-2.5 py-1.5 font-ui text-[11px] font-semibold text-[var(--text-muted)] transition-colors hover:border-rose-300 hover:text-rose-600 disabled:opacity-60 dark:hover:border-rose-900 dark:hover:text-rose-300"
          >
            <Trash2 size={12} aria-hidden="true" />
            Delete
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="pb-12">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-strong)] sm:text-[11px]">
            JnUITS Day Tour 2026
          </p>
          <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            Admin dashboard
          </h2>
          <p className="mt-1.5 font-ui text-sm text-[var(--text-muted)]">
            {admin?.email ? `Signed in as ${admin.email}` : "Signed in"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={isLoading}
            className={GHOST_BUTTON_CLASS}
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => downloadCsv(registrations)}
            disabled={registrations.length === 0}
            className={GHOST_BUTTON_CLASS}
          >
            <Download size={14} aria-hidden="true" />
            Export CSV
          </button>
          <button type="button" onClick={onSignOut} className={GHOST_BUTTON_CLASS}>
            <LogOut size={14} aria-hidden="true" />
            Sign out
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin dashboard"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <section
        aria-label="Registration summary"
        className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {STAT_CARDS.map(({ key, label, Icon, iconWrap }) => (
          <div
            key={key}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-soft)]">
                {label}
              </p>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${iconWrap}`}
              >
                <Icon size={15} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 font-editorial text-2xl font-semibold text-[var(--text)]">
              {summary[key]}
            </p>
          </div>
        ))}
      </section>

      <section
        aria-label="T-shirt production breakdown"
        className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-semibold text-[var(--text)]">
              T-Shirt Breakdown
            </h3>
            <p className="mt-1 font-ui text-xs leading-relaxed text-[var(--text-muted)]">
              Production quantities by size and sleeve, independent of the
              table filters.
            </p>
          </div>

          <div
            role="group"
            aria-label="T-shirt breakdown scope"
            className="inline-flex flex-wrap gap-1 self-start rounded-full border border-[var(--border)] bg-[var(--bg-muted)] p-1"
          >
            {BREAKDOWN_SCOPES.map((scope) => {
              const active = breakdownScope === scope.key;
              return (
                <button
                  key={scope.key}
                  type="button"
                  onClick={() => setBreakdownScope(scope.key)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 font-ui text-[11px] font-semibold transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[#06263a] dark:text-[#041a28]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {scope.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border)]">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-muted)]">
                <th
                  scope="col"
                  className="w-[30%] px-2.5 py-2.5 font-ui text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-soft)] sm:px-3"
                >
                  Size
                </th>
                <th
                  scope="col"
                  className="px-1.5 py-2.5 text-center font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)] sm:px-3 sm:tracking-[0.12em]"
                >
                  <span className="sm:hidden">Half</span>
                  <span className="hidden sm:inline">Half Sleeve</span>
                </th>
                <th
                  scope="col"
                  className="px-1.5 py-2.5 text-center font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)] sm:px-3 sm:tracking-[0.12em]"
                >
                  <span className="sm:hidden">Full</span>
                  <span className="hidden sm:inline">Full Sleeve</span>
                </th>
                <th
                  scope="col"
                  className="px-1.5 py-2.5 text-center font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)] sm:px-3 sm:tracking-[0.12em]"
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {breakdown.sizes.map((entry) => (
                <tr
                  key={entry.size}
                  className="border-b border-[var(--border)] last:border-b-0"
                >
                  <th
                    scope="row"
                    className="px-2.5 py-2 font-ui text-xs font-semibold text-[var(--text)] sm:px-3"
                  >
                    {entry.size}
                  </th>
                  <td className="px-1.5 py-2 text-center font-ui text-xs tabular-nums text-[var(--text-muted)] sm:px-3">
                    {entry.half}
                  </td>
                  <td className="px-1.5 py-2 text-center font-ui text-xs tabular-nums text-[var(--text-muted)] sm:px-3">
                    {entry.full}
                  </td>
                  <td className="px-1.5 py-2 text-center font-ui text-xs font-semibold tabular-nums text-[var(--text)] sm:px-3">
                    {entry.total}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[var(--border)] bg-[var(--bg-muted)]">
                <th
                  scope="row"
                  className="px-2.5 py-2.5 font-ui text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-soft)] sm:px-3"
                >
                  Grand total
                </th>
                <td className="px-1.5 py-2.5 text-center font-ui text-xs font-semibold tabular-nums text-[var(--text)] sm:px-3">
                  {breakdown.half}
                </td>
                <td className="px-1.5 py-2.5 text-center font-ui text-xs font-semibold tabular-nums text-[var(--text)] sm:px-3">
                  {breakdown.full}
                </td>
                <td className="px-1.5 py-2.5 text-center font-ui text-xs font-semibold tabular-nums text-[var(--text)] sm:px-3">
                  {breakdown.total}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-soft)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Student ID, JnUITS ID, name, transaction ID, phone"
            aria-label="Search registrations"
            className={`${SURFACE_INPUT_CLASS} pl-10`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex flex-wrap gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] p-1"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 font-ui text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[#06263a] dark:text-[#041a28]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            aria-label="Filter by payment method"
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 font-ui text-xs font-semibold text-[var(--text)] transition-colors focus:border-[var(--accent)]"
          >
            {PAYMENT_FILTERS.map((method) => (
              <option key={method} value={method}>
                {method === "All" ? "All payments" : method}
              </option>
            ))}
          </select>
        </div>
      </div>

      {listError && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200/80 bg-rose-50/80 px-4 py-3 dark:border-rose-900/60 dark:bg-rose-950/25"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-300"
              aria-hidden="true"
            />
            <div>
              <p className="font-ui text-xs font-semibold text-rose-800 dark:text-rose-200">
                {listError.title}
              </p>
              <p className="mt-0.5 font-ui text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                {listError.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="rounded-full border border-rose-300/80 px-3 py-1.5 font-ui text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/70 dark:text-rose-300"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-soft)]">
          {activeFiltersLabel}
          <span className="ml-2 normal-case tracking-normal text-[var(--text-muted)]">
            {registrations.length}
          </span>
        </p>
        {isLoading && (
          <span className="inline-flex items-center gap-1.5 font-ui text-xs text-[var(--text-soft)]">
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            Updating…
          </span>
        )}
      </div>

      {/* Desktop table */}
      <div className="mt-3 hidden overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] md:block">
        <table className="w-full min-w-[1080px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border)]">
              {[
                "Attendee",
                "Batch & department",
                "T-shirt",
                "Payment",
                "Sender phone",
                "Screenshot",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-3.5 py-3 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {registrations.map((registration) => (
              <tr
                key={registration.id}
                className="border-b border-[var(--border)] last:border-b-0"
              >
                <td className="px-3.5 py-3.5 align-top">
                  <p className="font-ui text-sm font-semibold text-[var(--text)]">
                    {registration.fullName}
                  </p>
                  <p className="mt-0.5 font-ui text-xs font-medium text-[var(--accent-strong)]">
                    {registration.studentId}
                  </p>
                  <p className="mt-0.5 break-all font-ui text-[11px] text-[var(--text-muted)]">
                    <span className="text-[var(--text-soft)]">JnUITS ID: </span>
                    {registration.jnuitsId || "—"}
                  </p>
                  <p className="mt-0.5 break-all font-ui text-[11px] text-[var(--text-soft)]">
                    {registration.email}
                  </p>
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  <p className="font-ui text-sm text-[var(--text)]">
                    {registration.batch}
                  </p>
                  <p className="mt-0.5 font-ui text-xs text-[var(--text-muted)]">
                    {registration.department}
                  </p>
                  <p className="mt-0.5 font-ui text-[11px] text-[var(--text-soft)]">
                    {registration.designation}
                  </p>
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  <p className="font-ui text-sm font-medium text-[var(--text)]">
                    {registration.tShirtSize}
                  </p>
                  <p className="mt-0.5 font-ui text-[11px] text-[var(--text-soft)]">
                    {registration.tShirtSleeve ?? "Half Sleeve"}
                  </p>
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  <p className="inline-flex items-center gap-1.5 font-ui text-sm text-[var(--text)]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        PAYMENT_DOT[registration.paymentMethod] ??
                        "bg-[var(--accent)]"
                      }`}
                      aria-hidden="true"
                    />
                    {registration.paymentMethod}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="break-all font-ui text-[11px] text-[var(--text-muted)]">
                      {registration.transactionId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(registration)}
                      aria-label={`Copy transaction ID ${registration.transactionId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-1.5 py-0.5 font-ui text-[10px] font-semibold text-[var(--text-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                    >
                      {copiedId === registration.id ? (
                        <Check size={10} aria-hidden="true" />
                      ) : (
                        <Copy size={10} aria-hidden="true" />
                      )}
                      {copiedId === registration.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                </td>
                <td className="px-3.5 py-3.5 align-top font-ui text-sm text-[var(--text)]">
                  {registration.senderPhone}
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  {registration.screenshotUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: registration.screenshotUrl,
                          name: registration.fullName,
                        })
                      }
                      className="inline-flex items-center gap-1 font-ui text-xs font-semibold text-[var(--accent-strong)] hover:underline"
                    >
                      <Eye size={13} aria-hidden="true" />
                      View
                    </button>
                  ) : (
                    <span className="font-ui text-xs text-[var(--text-soft)]">
                      None
                    </span>
                  )}
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  <StatusBadge status={registration.status} />
                </td>
                <td className="px-3.5 py-3.5 align-top">
                  {rowActions(registration)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {registrations.length === 0 && !isLoading && (
          <div className="px-5 py-12 text-center">
            <p className="font-editorial text-lg font-semibold text-[var(--text)]">
              No registrations found
            </p>
            <p className="mt-1 font-ui text-sm text-[var(--text-muted)]">
              Try a different search or clear the filters.
            </p>
          </div>
        )}

        {registrations.length === 0 && isLoading && (
          <div className="flex items-center justify-center gap-2 px-5 py-12 font-ui text-sm text-[var(--text-muted)]">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            Loading registrations…
          </div>
        )}
      </div>

      {/* Mobile cards */}
      <div className="mt-3 space-y-3 md:hidden">
        {registrations.map((registration) => (
          <article
            key={registration.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words font-ui text-sm font-semibold text-[var(--text)]">
                  {registration.fullName}
                </p>
                <p className="mt-0.5 font-ui text-xs font-medium text-[var(--accent-strong)]">
                  {registration.studentId}
                </p>
              </div>
              <StatusBadge status={registration.status} />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Batch
                </dt>
                <dd className="mt-0.5 font-ui text-xs text-[var(--text)]">
                  {registration.batch}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  T-shirt
                </dt>
                <dd className="mt-0.5 font-ui text-xs text-[var(--text)]">
                  {registration.tShirtSize} ·{" "}
                  {registration.tShirtSleeve ?? "Half Sleeve"}
                </dd>
              </div>
              <div className="col-span-2 min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Department
                </dt>
                <dd className="mt-0.5 break-words font-ui text-xs text-[var(--text)]">
                  {registration.department}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  JnUITS ID
                </dt>
                <dd className="mt-0.5 break-all font-ui text-xs text-[var(--text)]">
                  {registration.jnuitsId || "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Designation
                </dt>
                <dd className="mt-0.5 break-words font-ui text-xs text-[var(--text)]">
                  {registration.designation}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Payment
                </dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-ui text-xs text-[var(--text)]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      PAYMENT_DOT[registration.paymentMethod] ??
                      "bg-[var(--accent)]"
                    }`}
                    aria-hidden="true"
                  />
                  {registration.paymentMethod}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Sender phone
                </dt>
                <dd className="mt-0.5 break-all font-ui text-xs text-[var(--text)]">
                  {registration.senderPhone}
                </dd>
              </div>
              <div className="col-span-2 min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Transaction
                </dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span className="break-all font-ui text-xs text-[var(--text)]">
                    {registration.transactionId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(registration)}
                    aria-label={`Copy transaction ID ${registration.transactionId}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-1.5 py-0.5 font-ui text-[10px] font-semibold text-[var(--text-soft)]"
                  >
                    {copiedId === registration.id ? (
                      <Check size={10} aria-hidden="true" />
                    ) : (
                      <Copy size={10} aria-hidden="true" />
                    )}
                    {copiedId === registration.id ? "Copied" : "Copy"}
                  </button>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Screenshot
                </dt>
                <dd className="mt-0.5">
                  {registration.screenshotUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: registration.screenshotUrl,
                          name: registration.fullName,
                        })
                      }
                      className="inline-flex items-center gap-1 font-ui text-xs font-semibold text-[var(--accent-strong)]"
                    >
                      <Eye size={12} aria-hidden="true" />
                      View
                    </button>
                  ) : (
                    <span className="font-ui text-xs text-[var(--text-soft)]">
                      None
                    </span>
                  )}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-soft)]">
                  Submitted
                </dt>
                <dd className="mt-0.5 font-ui text-xs text-[var(--text)]">
                  {formatDate(registration.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-3 border-t border-[var(--border)] pt-3">
              {rowActions(registration)}
            </div>
          </article>
        ))}

        {registrations.length === 0 && !isLoading && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-10 text-center">
            <p className="font-editorial text-lg font-semibold text-[var(--text)]">
              No registrations found
            </p>
            <p className="mt-1 font-ui text-sm text-[var(--text-muted)]">
              Try a different search or clear the filters.
            </p>
          </div>
        )}

        {registrations.length === 0 && isLoading && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-10 font-ui text-sm text-[var(--text-muted)]">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            Loading registrations…
          </div>
        )}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment screenshot preview"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/85 p-4"
        >
          <div
            className="relative flex max-h-full max-w-4xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close screenshot preview"
              className="absolute -right-2 -top-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-black"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <img
              src={lightbox.url}
              alt={`Payment screenshot for ${lightbox.name}`}
              className="max-h-[80vh] w-auto max-w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] object-contain"
            />
            <p className="mt-2 font-ui text-xs text-white/80">{lightbox.name}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------------- wrapper

export default function AdminDashboard({ onClose }) {
  const [authState, setAuthState] = useState(() =>
    getAdminToken() ? "verifying" : "unauthenticated",
  );
  const [admin, setAdmin] = useState(null);
  const [sessionNotice, setSessionNotice] = useState("");

  // Verify any stored token once when the panel opens.
  useEffect(() => {
    if (authState !== "verifying") return undefined;
    let active = true;

    (async () => {
      try {
        const data = await verifyAdminToken();
        if (!active) return;
        setAdmin(data?.admin ?? null);
        setAdminOpen();
        setAuthState("authenticated");
      } catch {
        if (!active) return;
        clearAdminToken();
        setAuthState("unauthenticated");
        setSessionNotice("Your session expired. Please sign in again.");
      }
    })();

    return () => {
      active = false;
    };
  }, [authState]);

  // Handle a token expiring while the dashboard is open.
  useEffect(() => {
    function handleUnauthorized() {
      setAdmin(null);
      setAuthState("unauthenticated");
      setSessionNotice("Your session expired. Please sign in again.");
    }

    function handleLogin(event) {
      setAdmin(event.detail?.admin ?? null);
      setSessionNotice("");
      setAdminOpen();
      setAuthState("authenticated");
    }

    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener("jnuits-admin-login", handleLogin);
    return () => {
      window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener("jnuits-admin-login", handleLogin);
    };
  }, []);

  // Lock page scrolling and support Escape to close.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function handleSignOut() {
    clearAdminToken();
    clearAdminOpen();
    setAdmin(null);
    setSessionNotice("");
    setAuthState("unauthenticated");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin dashboard"
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)]/95 backdrop-blur-sm"
    >
      <div className="relative mx-auto min-h-full w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        {authState === "verifying" && (
          <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center">
            <div className="surface-card flex items-center gap-3 rounded-2xl px-6 py-5">
              <Loader2
                size={18}
                className="animate-spin text-[var(--accent-strong)]"
                aria-hidden="true"
              />
              <p className="font-ui text-sm text-[var(--text-muted)]">
                Verifying admin session…
              </p>
            </div>
          </div>
        )}

        {authState === "unauthenticated" && (
          <LoginView onClose={onClose} notice={sessionNotice} />
        )}

        {authState === "authenticated" && (
          <DashboardView
            admin={admin}
            onSignOut={handleSignOut}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}
