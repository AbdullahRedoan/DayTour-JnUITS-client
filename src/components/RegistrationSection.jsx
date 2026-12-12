import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Copy,
  Image as ImageIcon,
  Loader2,
  Phone,
  Send,
  Smartphone,
} from "lucide-react";
import { submitRegistration } from "../api/registrations";
import TransactionScreenshotField from "./TransactionScreenshotField";
import {
  validateImageFile,
  uploadToImgbb,
} from "../utils/uploadToImgbb";

const TOUR_FEE = 350;
const PAYMENT_NUMBER = "01750261843";
const BD_MOBILE_PATTERN = /^01[3-9]\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TSHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const TSHIRT_SLEEVES = ["Half Sleeve", "Full Sleeve"];
const DESIGNATIONS = [
  "Executive",
  "Sub Executive",
  "Coordinator",
  "Junior Coordinator",
  "Member",
];
const DEPARTMENTS = [
  "Department of Bangla",
  "Department of English",
  "Department of History",
  "Department of Islamic History & Culture",
  "Department of Islamic Studies",
  "Department of Philosophy",
  "Department of Music",
  "Department of Theatre",
  "Department of Accounting & Information Systems",
  "Department of Management Studies",
  "Department of Finance",
  "Department of Marketing",
  "Department of Chemistry",
  "Department of Mathematics",
  "Department of Physics",
  "Department of Statistics",
  "Department of Computer Science & Engineering",
  "Department of Economics",
  "Department of Political Science",
  "Department of Sociology",
  "Department of Social Work",
  "Department of Anthropology",
  "Department of Mass Communication and Journalism",
  "Department of Public Administration",
  "Department of Film and Television",
  "Department of Law",
  "Department of Law and Land Administration",
  "Department of Botany",
  "Department of Geography & Environment",
  "Department of Psychology",
  "Department of Zoology",
  "Department of Microbiology",
  "Department of Pharmacy",
  "Department of Biochemistry & Molecular Biology",
  "Department of Genetic Engineering and Biotechnology",
  "Department of Drawing and Painting",
  "Department of Printmaking",
  "Department of 3D Art and Design",
  "Institute of Modern Language",
  "Institute of Education and Research",
];
const PAYMENT_METHODS = [
  { name: "bKash", dotClassName: "bg-[#E2136E]" },
  { name: "Nagad", dotClassName: "bg-[#F7941D]" },
];
const STEP_LABELS = [
  "Personal, Academic & Payment Method",
  "Payment Verification & Submission",
];

const EMPTY_FORM = {
  fullName: "",
  designation: "",
  jnuitsId: "",
  batch: "",
  department: "",
  studentId: "",
  phone: "",
  email: "",
  tShirtSize: "",
  tShirtSleeve: "",
  paymentMethod: "",
  transactionId: "",
  senderPhone: "",
  comments: "",
};

const EMPTY_SCREENSHOT = {
  file: null,
  previewUrl: "",
  status: "idle",
  url: "",
  deleteUrl: "",
  error: "",
};

const PRIMARY_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-ui text-sm font-semibold text-[#06263a] shadow-[0_8px_24px_rgba(56,189,248,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#38bdf8] hover:shadow-[0_10px_28px_rgba(56,189,248,0.3)] active:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#041a28] dark:hover:bg-[#7dd3fc]";

const SECONDARY_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-transparent px-6 py-3 font-ui text-sm font-semibold text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60";

/** Remove spaces and standardize casing before sending the Student ID. */
function normalizeStudentId(value) {
  return value.replace(/\s+/g, "").toUpperCase();
}

/** Remove spaces and standardize casing before sending the JnUITS ID. */
function normalizeJnuitsId(value) {
  return value.replace(/\s+/g, "").toUpperCase();
}

/** Accept common Bangladeshi input styles and normalize to 11 digits. */
function normalizePhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.length === 10 && digits.startsWith("1")) {
    digits = `0${digits}`;
  }
  return digits;
}

function controlClass(hasError) {
  return [
    "w-full rounded-xl border bg-[var(--bg-elevated)] px-3.5 py-2.5 font-ui text-sm text-[var(--text)]",
    "placeholder:text-[var(--text-soft)] transition-colors",
    hasError
      ? "border-rose-400/80 focus:border-rose-500 dark:border-rose-500/60"
      : "border-[var(--border-strong)] focus:border-[var(--accent)]",
  ].join(" ");
}

function validateStepOne(form) {
  const errors = {};
  const fullName = form.fullName.trim();

  if (!fullName) errors.fullName = "Full name is required.";
  else if (fullName.length < 2) errors.fullName = "Enter your full name.";

  if (!form.designation) {
    errors.designation = "Select your designation in JnUITS.";
  }

  if (!normalizeJnuitsId(form.jnuitsId)) {
    errors.jnuitsId = "JnUITS ID is required.";
  }

  if (!form.batch.trim()) errors.batch = "Batch is required.";
  if (!form.department) errors.department = "Select your department.";

  if (!normalizeStudentId(form.studentId)) {
    errors.studentId = "Student ID is required.";
  }
  if (!BD_MOBILE_PATTERN.test(normalizePhone(form.phone))) {
    errors.phone = "Enter a valid 11-digit Bangladeshi mobile number.";
  }
  if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.tShirtSize) {
    errors.tShirtSize = "Select a T-shirt size.";
  }
  if (!form.tShirtSleeve) {
    errors.tShirtSleeve = "Select a T-shirt sleeve option.";
  }
  if (!form.paymentMethod) {
    errors.paymentMethod = "Choose a payment method.";
  }

  return errors;
}

function validateStepTwo(form) {
  const errors = {};

  if (!form.transactionId.trim()) {
    errors.transactionId = "Transaction ID is required.";
  }
  if (!BD_MOBILE_PATTERN.test(normalizePhone(form.senderPhone))) {
    errors.senderPhone = "Enter the 11-digit number you paid from.";
  }

  return errors;
}

/** Build a friendly, actionable message from an axios error. */
function buildSubmitError(error) {
  const response = error?.response;

  if (!response) {
    return {
      status: null,
      title: "Could not reach the server",
      message:
        "Check your internet connection and try again. Your entered details are still here.",
    };
  }

  const data = response.data ?? {};
  let message =
    typeof data.message === "string"
      ? data.message.trim()
      : typeof data.error === "string"
        ? data.error.trim()
        : "";

  if (!message && Array.isArray(data.errors)) {
    message = data.errors
      .map((item) => (typeof item === "string" ? item : item?.message))
      .filter(Boolean)
      .join(" ");
  }

  if (!message && data.errors && typeof data.errors === "object") {
    const firstError = Object.values(data.errors)
      .flat()
      .filter(Boolean)
      .find((item) => typeof item === "string");
    if (firstError) message = firstError;
  }

  let title = "Registration failed";
  if (response.status === 409) title = "Already registered";
  else if (response.status === 400) title = "Check your details";
  else if (response.status === 404) title = "Service unavailable";
  else if (response.status >= 500) title = "Server error";

  if (!message) {
    if (response.status === 409) {
      message =
        "This Student ID is already registered. If this is a mistake, go back and check your details.";
    } else if (response.status === 400) {
      message =
        "Some information could not be accepted. Review your details and try again.";
    } else if (response.status === 404) {
      message =
        "The registration service is not available right now. Please try again later.";
    } else if (response.status >= 500) {
      message =
        "The server ran into a problem. Your details are still here, so you can retry.";
    } else {
      message = "We could not submit your registration. Please try again.";
    }
  }

  return { status: response.status, title, message };
}

function Field({ id, label, required, error, hint, className = "", children }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block font-ui text-[13px] font-semibold text-[var(--text)]"
      >
        {label}
        {required && (
          <span
            className="ml-1 text-sky-600 dark:text-sky-400"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 font-ui text-xs leading-relaxed text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 font-ui text-[11px] leading-relaxed text-[var(--text-soft)]"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function TextField({
  id,
  label,
  required,
  error,
  hint,
  className,
  ...inputProps
}) {
  return (
    <Field
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <input
        id={id}
        name={id}
        required={required}
        className={controlClass(Boolean(error))}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        {...inputProps}
      />
    </Field>
  );
}

function StepIndicator({ step }) {
  return (
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-soft)]">
          Registration progress
        </p>
        <p className="font-ui text-[11px] font-semibold text-[var(--accent-strong)]">
          Step {step} of 2
        </p>
      </div>

      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--border-strong)]/60">
        <div
          className="h-full rounded-full bg-sky-500 transition-all duration-300 dark:bg-sky-400"
          style={{ width: step === 1 ? "50%" : "100%" }}
        />
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
        {STEP_LABELS.map((label, index) => {
          const number = index + 1;
          const isCurrent = step === number;
          const isComplete = step > number;

          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-start gap-2.5"
            >
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-ui text-[11px] font-bold",
                  isComplete
                    ? "border-sky-500 bg-sky-500 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-[#041a28]"
                    : isCurrent
                      ? "border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/70 dark:bg-sky-950/60 dark:text-sky-300"
                      : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-soft)]",
                ].join(" ")}
              >
                {isComplete ? (
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                ) : (
                  number
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={[
                    "block font-ui text-[10px] font-semibold uppercase tracking-[0.18em]",
                    isCurrent || isComplete
                      ? "text-[var(--accent-strong)]"
                      : "text-[var(--text-soft)]",
                  ].join(" ")}
                >
                  Step {number}
                </span>
                <span
                  className={[
                    "mt-0.5 block font-ui text-[11px] font-medium leading-snug sm:text-xs",
                    isCurrent || isComplete
                      ? "text-[var(--text)]"
                      : "text-[var(--text-soft)]",
                  ].join(" ")}
                >
                  {label}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function SummaryItem({ label, value, className = "" }) {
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

export default function RegistrationSection() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [screenshot, setScreenshot] = useState(EMPTY_SCREENSHOT);
  const [screenshotError, setScreenshotError] = useState("");

  const sectionRef = useRef(null);
  const successRef = useRef(null);
  const screenshotUploadRef = useRef(null);
  const screenshotTokenRef = useRef(0);

  // Clear the "Copied" confirmation after a short delay.
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Bring the confirmation into view and focus it for screen readers.
  useEffect(() => {
    if (!submission) return;
    successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    successRef.current?.focus({ preventScroll: true });
  }, [submission]);

  // Keep the local preview object URL alive while it is shown, then revoke it
  // when the image is replaced, removed, or the section unmounts.
  useEffect(() => {
    const previewUrl = screenshot.previewUrl;
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [screenshot.previewUrl]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!(name in previous)) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });

    if (submitError) setSubmitError(null);
  }

  function scrollToFormTop() {
    window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function focusFirstError(errorMap) {
    const firstKey = Object.keys(errorMap)[0];
    if (!firstKey) return;

    window.requestAnimationFrame(() => {
      const element =
        document.getElementById(firstKey) ??
        document.querySelector(`[name="${firstKey}"]`);
      if (element instanceof HTMLElement) {
        element.focus({ preventScroll: true });
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  function handleNext(event) {
    event.preventDefault();
    const nextErrors = validateStepOne(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setForm((previous) => ({
      ...previous,
      fullName: previous.fullName.trim(),
      jnuitsId: normalizeJnuitsId(previous.jnuitsId),
      batch: previous.batch.trim(),
      studentId: normalizeStudentId(previous.studentId),
      phone: normalizePhone(previous.phone),
      email: previous.email.trim(),
    }));
    setSubmitError(null);
    setStep(2);
    scrollToFormTop();
  }

  function handleBack() {
    setErrors({});
    setSubmitError(null);
    setStep(1);
    scrollToFormTop();
  }

  function handleUseMyNumber() {
    setForm((previous) => ({
      ...previous,
      senderPhone: normalizePhone(previous.phone),
    }));
    setErrors((previous) => {
      if (!("senderPhone" in previous)) return previous;
      const next = { ...previous };
      delete next.senderPhone;
      return next;
    });
  }

  async function handleCopyNumber() {
    let didCopy = false;

    try {
      await navigator.clipboard.writeText(PAYMENT_NUMBER);
      didCopy = true;
    } catch {
      // Fallback for browsers without the async clipboard API.
      const textarea = document.createElement("textarea");
      textarea.value = PAYMENT_NUMBER;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        didCopy = document.execCommand("copy");
      } catch {
        // Ignore copy failures; the number is still visible to type manually.
      }
      document.body.removeChild(textarea);
    }

    // Only confirm when the copy actually succeeded.
    if (didCopy) setCopied(true);
  }

  /**
   * Start (or restart) an ImgBB upload. A token guards against a slow upload
   * from a previous file overwriting the current preview state.
   */
  function startScreenshotUpload(file, previewUrl) {
    const token = ++screenshotTokenRef.current;

    setScreenshot({
      file,
      previewUrl,
      status: "uploading",
      url: "",
      deleteUrl: "",
      error: "",
    });

    const uploadPromise = uploadToImgbb(file)
      .then((result) => {
        if (token === screenshotTokenRef.current) {
          setScreenshot((previous) =>
            previous.file === file
              ? {
                  ...previous,
                  status: "uploaded",
                  url: result.url,
                  deleteUrl: result.deleteUrl,
                  error: "",
                }
              : previous,
          );
        }
        return result;
      })
      .catch((error) => {
        if (token === screenshotTokenRef.current) {
          setScreenshot((previous) =>
            previous.file === file
              ? {
                  ...previous,
                  status: "failed",
                  error:
                    error?.message || "Could not upload this screenshot.",
                }
              : previous,
          );
        }
        throw error;
      })
      .finally(() => {
        if (screenshotUploadRef.current === uploadPromise) {
          screenshotUploadRef.current = null;
        }
      });

    screenshotUploadRef.current = uploadPromise;
    return uploadPromise;
  }

  function handleScreenshotSelect(file) {
    setScreenshotError("");
    if (submitError) setSubmitError(null);

    try {
      validateImageFile(file);
    } catch (error) {
      setScreenshotError(error.message);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    // Upload in the background; the preview reflects success or failure.
    startScreenshotUpload(file, previewUrl).catch(() => {});
  }

  function handleScreenshotRemove() {
    // Invalidate any in-flight upload before clearing the preview.
    screenshotTokenRef.current += 1;
    screenshotUploadRef.current = null;
    setScreenshot(EMPTY_SCREENSHOT);
    setScreenshotError("");
  }

  function handleScreenshotRetry() {
    if (!screenshot.file) return;
    setScreenshotError("");
    startScreenshotUpload(screenshot.file, screenshot.previewUrl).catch(() => {});
  }

  /** Resolve the screenshot to an uploaded URL, uploading if needed. */
  async function ensureScreenshotUploaded() {
    if (!screenshot.file) return null;

    if (screenshot.status === "uploaded" && screenshot.url) {
      return {
        url: screenshot.url,
        deleteUrl: screenshot.deleteUrl,
      };
    }

    if (screenshotUploadRef.current) {
      return screenshotUploadRef.current;
    }

    return startScreenshotUpload(screenshot.file, screenshot.previewUrl);
  }

  function handleReviewDetails() {
    setStep(1);
    setSubmitError(null);
    scrollToFormTop();
  }

  async function submitForm({ skipScreenshot = false } = {}) {
    if (isSubmitting) return;

    // Guard against a Step 1 field being invalid if state was edited indirectly.
    const personalErrors = validateStepOne(form);
    if (Object.keys(personalErrors).length > 0) {
      setErrors(personalErrors);
      setStep(1);
      focusFirstError(personalErrors);
      scrollToFormTop();
      return;
    }

    const paymentErrors = validateStepTwo(form);
    setErrors(paymentErrors);
    if (Object.keys(paymentErrors).length > 0) {
      focusFirstError(paymentErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setScreenshotError("");

    try {
      const screenshotFields = {
        screenshotUrl: "",
        screenshotDeleteUrl: "",
      };

      // Upload now if the background upload has not finished. A failed upload
      // blocks submission until the user retries, removes the image, or
      // explicitly chooses to submit without it.
      if (!skipScreenshot && screenshot.file) {
        try {
          const uploaded = await ensureScreenshotUploaded();
          if (uploaded?.url) {
            screenshotFields.screenshotUrl = uploaded.url;
            screenshotFields.screenshotDeleteUrl = uploaded.deleteUrl || "";
          }
        } catch (error) {
          setSubmitError({
            status: null,
            title: "Screenshot upload failed",
            message: `${
              error?.message || "Could not upload the screenshot."
            } You can retry, remove the image, or submit without the screenshot.`,
          });
          return;
        }
      }

      const payload = {
        fullName: form.fullName.trim(),
        designation: form.designation,
        jnuitsId: normalizeJnuitsId(form.jnuitsId),
        batch: form.batch.trim(),
        department: form.department,
        studentId: normalizeStudentId(form.studentId),
        phone: normalizePhone(form.phone),
        email: form.email.trim(),
        tShirtSize: form.tShirtSize,
        tShirtSleeve: form.tShirtSleeve,
        paymentMethod: form.paymentMethod,
        transactionId: form.transactionId.trim(),
        senderPhone: normalizePhone(form.senderPhone),
        screenshotUrl: screenshotFields.screenshotUrl,
        screenshotDeleteUrl: screenshotFields.screenshotDeleteUrl,
        comments: form.comments.trim(),
      };

      const data = await submitRegistration(payload);
      const record =
        data?.registration ?? data?.data?.registration ?? data?.data ?? data;
      const rawStatus = record?.status;
      const status = rawStatus
        ? String(rawStatus).charAt(0).toUpperCase() + String(rawStatus).slice(1)
        : "Pending";

      setSubmission({ ...payload, status });
      // The confirmation replaces the form; release the local preview URL.
      setScreenshot(EMPTY_SCREENSHOT);
    } catch (error) {
      setSubmitError(buildSubmitError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    void submitForm();
  }

  function handleSubmitWithoutScreenshot() {
    void submitForm({ skipScreenshot: true });
  }

  function scrollToStatus() {
    document
      .getElementById("status-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const selectedPaymentLabel = form.paymentMethod || "bKash";

  return (
    <section
      ref={sectionRef}
      id="register-section"
      className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:px-10"
    >
      <div className="surface-card mx-auto max-w-4xl rounded-[1.75rem] px-5 py-9 sm:px-9 sm:py-11 lg:px-12">
        <header className="flex items-start gap-4">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300 sm:flex">
            <ClipboardList size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-strong)] sm:text-[11px]">
              JnUITS Day Tour 2026
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Tour Registration
            </h2>
            <p className="mt-2 max-w-2xl font-ui text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
              Complete your registration before{" "}
              <span className="font-semibold text-[var(--text)]">
                16 December 2026
              </span>
              <span
                className="mx-1.5 text-[var(--border-strong)]"
                aria-hidden="true"
              >
                &middot;
              </span>
              Fee:{" "}
              <span className="font-semibold text-[var(--text)]">
                {TOUR_FEE} BDT
              </span>
            </p>
          </div>
        </header>

        {submission ? (
          <div
            ref={successRef}
            tabIndex={-1}
            aria-live="polite"
            className="mt-8 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-5 outline-none sm:p-6 dark:border-emerald-900/60 dark:bg-emerald-950/25"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                <CheckCircle2 size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-editorial text-xl font-semibold text-[var(--text)] sm:text-2xl">
                  Registration received
                </h3>
                <p className="mt-1 font-ui text-sm leading-relaxed text-[var(--text-muted)]">
                  Your details have been submitted. Keep your Student ID handy
                  to check the status of your registration.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50 px-3.5 py-1.5 font-ui text-xs font-semibold text-sky-800 dark:border-sky-900/80 dark:bg-sky-950/50 dark:text-sky-300">
                Student ID: {submission.studentId}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-3.5 py-1.5 font-ui text-xs font-semibold text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
                {submission.status}
              </span>
              {submission.screenshotUrl && (
                <a
                  href={submission.screenshotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-muted)] px-3.5 py-1.5 font-ui text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  <ImageIcon size={13} aria-hidden="true" />
                  Screenshot attached
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <SummaryItem label="Full name" value={submission.fullName} />
              <SummaryItem label="Designation" value={submission.designation} />
              <SummaryItem label="JnUITS ID" value={submission.jnuitsId} />
              <SummaryItem label="Batch" value={submission.batch} />
              <SummaryItem label="Department" value={submission.department} />
              <SummaryItem label="Phone" value={submission.phone} />
              <SummaryItem label="Email" value={submission.email} />
              <SummaryItem
                label="T-shirt size & sleeve"
                value={`${submission.tShirtSize} · ${submission.tShirtSleeve}`}
              />
              <SummaryItem
                label="Payment method"
                value={submission.paymentMethod}
              />
              <SummaryItem
                label="Transaction ID"
                value={submission.transactionId}
              />
              <SummaryItem label="Sender phone" value={submission.senderPhone} />
              <SummaryItem label="Fee" value={`${TOUR_FEE} BDT`} />
              {submission.comments && (
                <SummaryItem
                  label="Comments"
                  value={submission.comments}
                  className="sm:col-span-2"
                />
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={scrollToStatus}
                className={PRIMARY_BUTTON_CLASS}
              >
                Check Status
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p className="font-ui text-xs leading-relaxed text-[var(--text-soft)]">
                Status stays <span className="font-semibold">Pending</span> until
                the organizers verify your payment.
              </p>
            </div>
          </div>
        ) : (
          <>
            <StepIndicator step={step} />

            {step === 1 ? (
              <form
                id="registration-form"
                onSubmit={handleNext}
                noValidate
                className="mt-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <TextField
                    id="fullName"
                    label="Full Name"
                    required
                    className="sm:col-span-2"
                    placeholder="Your full name"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    error={errors.fullName}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                    <Field
                      id="designation"
                      label="Designation in JnUITS"
                      required
                      error={errors.designation}
                    >
                      <div className="relative">
                        <select
                          id="designation"
                          name="designation"
                          required
                          value={form.designation}
                          onChange={handleChange}
                          aria-invalid={errors.designation ? "true" : undefined}
                          aria-describedby={
                            errors.designation
                              ? "designation-error"
                              : undefined
                          }
                          className={`${controlClass(Boolean(errors.designation))} appearance-none pr-10`}
                        >
                          <option value="">Select designation</option>
                          {DESIGNATIONS.map((designation) => (
                            <option key={designation} value={designation}>
                              {designation}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-soft)]"
                          aria-hidden="true"
                        />
                      </div>
                    </Field>

                    <TextField
                      id="jnuitsId"
                      label="JnUITS ID"
                      required
                      placeholder="JNUITS-2026123"
                      autoComplete="off"
                      autoCapitalize="characters"
                      value={form.jnuitsId}
                      onChange={handleChange}
                      onBlur={() =>
                        setForm((previous) => ({
                          ...previous,
                          jnuitsId: normalizeJnuitsId(previous.jnuitsId),
                        }))
                      }
                      error={errors.jnuitsId}
                    />
                  </div>

                  <TextField
                    id="batch"
                    label="Batch"
                    required
                    placeholder="e.g. 19, 18"
                    autoComplete="off"
                    value={form.batch}
                    onChange={handleChange}
                    error={errors.batch}
                  />

                  <Field
                    id="department"
                    label="Department"
                    required
                    error={errors.department}
                  >
                    <div className="relative">
                      <select
                        id="department"
                        name="department"
                        required
                        value={form.department}
                        onChange={handleChange}
                        aria-invalid={errors.department ? "true" : undefined}
                        aria-describedby={
                          errors.department ? "department-error" : undefined
                        }
                        className={`${controlClass(Boolean(errors.department))} appearance-none pr-10`}
                      >
                        <option value="">Select department or institute</option>
                        {DEPARTMENTS.map((department) => (
                          <option key={department} value={department}>
                            {department}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-soft)]"
                        aria-hidden="true"
                      />
                    </div>
                  </Field>

                  <TextField
                    id="studentId"
                    label="Student ID"
                    required
                    placeholder="e.g. B2021XXXXXX"
                    autoComplete="off"
                    autoCapitalize="characters"
                    value={form.studentId}
                    onChange={handleChange}
                    onBlur={() =>
                      setForm((previous) => ({
                        ...previous,
                        studentId: normalizeStudentId(previous.studentId),
                      }))
                    }
                    error={errors.studentId}
                    hint="Spaces are removed automatically."
                  />

                  <TextField
                    id="phone"
                    label="Phone Number"
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX"
                    value={form.phone}
                    onChange={handleChange}
                    onBlur={() =>
                      setForm((previous) => ({
                        ...previous,
                        phone: normalizePhone(previous.phone),
                      }))
                    }
                    error={errors.phone}
                    hint="11-digit Bangladeshi mobile number."
                  />

                  <TextField
                    id="email"
                    label="Email Address"
                    required
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={() =>
                      setForm((previous) => ({
                        ...previous,
                        email: previous.email.trim(),
                      }))
                    }
                    error={errors.email}
                  />

                  <div className="sm:col-span-2">
                    <p
                      id="tShirtSize-label"
                      className="mb-1.5 font-ui text-[13px] font-semibold text-[var(--text)]"
                    >
                      T-Shirt Size
                      <span
                        className="ml-1 text-sky-600 dark:text-sky-400"
                        aria-hidden="true"
                      >
                        *
                      </span>
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="tShirtSize-label"
                      aria-describedby={
                        errors.tShirtSize ? "tShirtSize-error" : undefined
                      }
                      className="flex flex-wrap gap-2"
                    >
                      {TSHIRT_SIZES.map((size) => {
                        const isSelected = form.tShirtSize === size;
                        return (
                          <label
                            key={size}
                            className={[
                              "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border px-3.5 font-ui text-xs font-semibold transition-colors",
                              "focus-within:ring-2 focus-within:ring-sky-400/40",
                              isSelected
                                ? "border-sky-400/80 bg-sky-50 text-sky-800 dark:border-sky-400/60 dark:bg-sky-950/60 dark:text-sky-300"
                                : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--accent)]",
                            ].join(" ")}
                          >
                            <input
                              type="radio"
                              name="tShirtSize"
                              value={size}
                              checked={isSelected}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            {size}
                          </label>
                        );
                      })}
                    </div>
                    {errors.tShirtSize && (
                      <p
                        id="tShirtSize-error"
                        className="mt-2 font-ui text-xs leading-relaxed text-rose-600 dark:text-rose-400"
                      >
                        {errors.tShirtSize}
                      </p>
                    )}

                    <div className="mt-4">
                      <p
                        id="tShirtSleeve-label"
                        className="mb-1.5 font-ui text-[13px] font-semibold text-[var(--text)]"
                      >
                        T-Shirt Sleeve
                        <span
                          className="ml-1 text-sky-600 dark:text-sky-400"
                          aria-hidden="true"
                        >
                          *
                        </span>
                      </p>
                      <div
                        role="radiogroup"
                        aria-labelledby="tShirtSleeve-label"
                        aria-describedby={
                          errors.tShirtSleeve
                            ? "tShirtSleeve-error"
                            : undefined
                        }
                        className="grid grid-cols-2 gap-2"
                      >
                        {TSHIRT_SLEEVES.map((sleeve) => {
                          const isSelected = form.tShirtSleeve === sleeve;
                          return (
                            <label
                              key={sleeve}
                              className={[
                                "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 font-ui text-xs font-semibold transition-colors",
                                "focus-within:ring-2 focus-within:ring-sky-400/40",
                                isSelected
                                  ? "border-sky-400/80 bg-sky-50 text-sky-800 dark:border-sky-400/60 dark:bg-sky-950/60 dark:text-sky-300"
                                  : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--accent)]",
                              ].join(" ")}
                            >
                              <input
                                type="radio"
                                name="tShirtSleeve"
                                value={sleeve}
                                checked={isSelected}
                                onChange={handleChange}
                                className="sr-only"
                              />
                              {sleeve}
                            </label>
                          );
                        })}
                      </div>
                      {errors.tShirtSleeve && (
                        <p
                          id="tShirtSleeve-error"
                          className="mt-2 font-ui text-xs leading-relaxed text-rose-600 dark:text-rose-400"
                        >
                          {errors.tShirtSleeve}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <p
                      id="paymentMethod-label"
                      className="mb-1.5 font-ui text-[13px] font-semibold text-[var(--text)]"
                    >
                      Payment Method
                      <span
                        className="ml-1 text-sky-600 dark:text-sky-400"
                        aria-hidden="true"
                      >
                        *
                      </span>
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="paymentMethod-label"
                      aria-describedby={
                        errors.paymentMethod ? "paymentMethod-error" : undefined
                      }
                      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      {PAYMENT_METHODS.map((method) => {
                        const isSelected =
                          form.paymentMethod === method.name;
                        return (
                          <label
                            key={method.name}
                            className={[
                              "flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors",
                              "focus-within:ring-2 focus-within:ring-sky-400/40",
                              isSelected
                                ? "border-sky-400/80 bg-sky-50 dark:border-sky-400/60 dark:bg-sky-950/50"
                                : "border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]",
                            ].join(" ")}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method.name}
                              checked={isSelected}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${method.dotClassName}`}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block font-ui text-sm font-semibold text-[var(--text)]">
                                {method.name}
                              </span>
                              <span className="block font-ui text-[11px] text-[var(--text-soft)]">
                                Send Money
                              </span>
                            </span>
                            <span
                              className={[
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                                isSelected
                                  ? "border-sky-500 bg-sky-500 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-[#041a28]"
                                  : "border-[var(--border-strong)] text-transparent",
                              ].join(" ")}
                            >
                              <Check
                                size={12}
                                strokeWidth={3}
                                aria-hidden="true"
                              />
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {errors.paymentMethod && (
                      <p
                        id="paymentMethod-error"
                        className="mt-2 font-ui text-xs leading-relaxed text-rose-600 dark:text-rose-400"
                      >
                        {errors.paymentMethod}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    id="registration-next"
                    type="submit"
                    className={PRIMARY_BUTTON_CLASS}
                  >
                    Next Step
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>
            ) : (
              <form
                id="registration-form"
                onSubmit={handleSubmit}
                noValidate
                className="mt-8"
              >
                <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
                  {/* Payment guidance */}
                  <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/25 sm:p-5">
                    <div className="flex items-center gap-2">
                      <Smartphone
                        size={16}
                        className="shrink-0 text-sky-700 dark:text-sky-300"
                        aria-hidden="true"
                      />
                      <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-800 dark:text-sky-300">
                        {selectedPaymentLabel} &middot; Send Money
                      </p>
                    </div>

                    <p className="mt-3 font-editorial text-2xl font-semibold text-[var(--text)]">
                      {TOUR_FEE} BDT
                    </p>
                    <p className="mt-0.5 font-ui text-xs text-[var(--text-muted)]">
                      Official tour fee
                    </p>

                    <div className="mt-4 rounded-xl border border-sky-200/80 bg-[var(--bg-elevated)] p-4 dark:border-sky-900/70">
                      <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-soft)]">
                        Receiver number
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <p className="font-ui text-lg font-bold tracking-[0.08em] text-[var(--text)]">
                          {PAYMENT_NUMBER}
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyNumber}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-muted)] px-3 py-1 font-ui text-[11px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                        >
                          {copied ? (
                            <Check
                              size={13}
                              className="text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Copy size={13} aria-hidden="true" />
                          )}
                          <span aria-live="polite">
                            {copied ? "Copied" : "Copy number"}
                          </span>
                        </button>
                      </div>
                      <p className="mt-2.5 font-ui text-[11px] leading-relaxed text-[var(--text-soft)]">
                        Use{" "}
                        <span className="font-semibold text-[var(--text)]">
                          Send Money
                        </span>{" "}
                        only &mdash; not Cash Out. Then paste the Transaction ID
                        below.
                      </p>
                    </div>

                    <ol className="mt-4 space-y-1.5 font-ui text-[11px] leading-relaxed text-[var(--text-muted)] sm:text-xs">
                      <li>
                        <span className="font-semibold text-[var(--text)]">
                          1.
                        </span>{" "}
                        Open {selectedPaymentLabel} and choose Send Money.
                      </li>
                      <li>
                        <span className="font-semibold text-[var(--text)]">
                          2.
                        </span>{" "}
                        Send {TOUR_FEE} BDT to the receiver number above.
                      </li>
                      <li>
                        <span className="font-semibold text-[var(--text)]">
                          3.
                        </span>{" "}
                        Copy the Transaction ID from the confirmation SMS.
                      </li>
                    </ol>
                  </div>

                  {/* Verification fields */}
                  <div className="space-y-5">
                    <TextField
                      id="transactionId"
                      label="Transaction ID"
                      required
                      placeholder={`${selectedPaymentLabel} transaction ID`}
                      autoComplete="off"
                      value={form.transactionId}
                      onChange={handleChange}
                      onBlur={() =>
                        setForm((previous) => ({
                          ...previous,
                          transactionId: previous.transactionId.trim(),
                        }))
                      }
                      error={errors.transactionId}
                      hint="Find this in your payment confirmation message."
                    />

                    <Field
                      id="senderPhone"
                      label="Sender Phone Number"
                      required
                      error={errors.senderPhone}
                      hint="The number from which you sent the payment."
                    >
                      <input
                        id="senderPhone"
                        name="senderPhone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        value={form.senderPhone}
                        onChange={handleChange}
                        onBlur={() =>
                          setForm((previous) => ({
                            ...previous,
                            senderPhone: normalizePhone(previous.senderPhone),
                          }))
                        }
                        aria-invalid={
                          errors.senderPhone ? "true" : undefined
                        }
                        aria-describedby={
                          errors.senderPhone
                            ? "senderPhone-error"
                            : "senderPhone-hint"
                        }
                        className={controlClass(Boolean(errors.senderPhone))}
                      />
                      <button
                        type="button"
                        onClick={handleUseMyNumber}
                        className="mt-2 inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold text-[var(--accent-strong)] underline-offset-2 hover:underline"
                      >
                        <Phone size={12} aria-hidden="true" />
                        Use my Step 1 number
                      </button>
                    </Field>

                    <Field
                      id="comments"
                      label="Comments / Notes"
                      hint="Optional — anything the organizers should know."
                    >
                      <textarea
                        id="comments"
                        name="comments"
                        rows={3}
                        maxLength={500}
                        value={form.comments}
                        onChange={handleChange}
                        placeholder="Anything we should know? (optional)"
                        aria-describedby="comments-hint"
                        className={`${controlClass(false)} resize-y`}
                      />
                    </Field>
                  </div>
                </div>

                <TransactionScreenshotField
                  screenshot={screenshot}
                  error={screenshotError}
                  disabled={isSubmitting}
                  onSelectFile={handleScreenshotSelect}
                  onRemove={handleScreenshotRemove}
                  onRetry={handleScreenshotRetry}
                  onSubmitWithoutScreenshot={handleSubmitWithoutScreenshot}
                />

                {submitError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-3 rounded-xl border border-rose-300/80 bg-rose-50 px-4 py-3.5 dark:border-rose-900/70 dark:bg-rose-950/40"
                  >
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-ui text-sm font-semibold text-rose-800 dark:text-rose-200">
                        {submitError.title}
                      </p>
                      <p className="mt-1 font-ui text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                        {submitError.message}
                      </p>
                      {(submitError.status === 400 ||
                        submitError.status === 409) && (
                        <button
                          type="button"
                          onClick={handleReviewDetails}
                          className="mt-2 font-ui text-xs font-semibold text-rose-800 underline decoration-rose-400 underline-offset-2 dark:text-rose-200"
                        >
                          Review my details
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    id="registration-back"
                    type="button"
                    onClick={handleBack}
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                    Back
                  </button>

                  <button
                    id="registration-submit"
                    type="submit"
                    disabled={isSubmitting}
                    className={PRIMARY_BUTTON_CLASS}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={16} aria-hidden="true" />
                        Submit Registration
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
