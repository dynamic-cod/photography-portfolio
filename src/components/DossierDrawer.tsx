"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { siteConfig } from "@/data/siteConfig";

interface DossierDrawerProps {
  open: boolean;
  onClose: () => void;
}

type FormStatus = "idle" | "submitting" | "success" | "error";

const INQUIRY_TYPES = [
  "Editorial / Portrait Assignment",
  "Signed Archival Print Edition",
  "Commercial Collaboration",
] as const;

export function DossierDrawer({ open, onClose }: DossierDrawerProps) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleInquirySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const inquiryType = String(formData.get("inquiryType") ?? "").trim();
    const notes = String(formData.get("notes") ?? "").trim();
    const botcheck = String(formData.get("botcheck") ?? "").trim();

    if (botcheck) {
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          inquiryType,
          message: notes,
          botcheck,
        }),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        clientDispatch?: {
          endpoint: string;
          body: Record<string, string>;
        };
      };

      if (!response.ok || !payload.success) {
        throw new Error(
          payload.message || "Unable to transmit inquiry. Please try again."
        );
      }

      if (payload.clientDispatch) {
        const directRes = await fetch(payload.clientDispatch.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload.clientDispatch.body),
        });
        const directPayload = (await directRes.json()) as {
          success?: boolean;
          message?: string;
        };
        if (!directRes.ok || !directPayload.success) {
          throw new Error(
            directPayload.message ||
              "Unable to transmit inquiry. Please try again."
          );
        }
      }

      form.reset();
      setStatus("success");

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setStatus("idle");
      }, 8000);
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Network error while transmitting inquiry. Please try again."
      );
    }
  };

  const isSubmitting = status === "submitting";
  const [leadBio, ...restBio] = siteConfig.bio;

  return (
    <>
      {/* Backdrop */}
      <div
        id="info-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-xs transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Slide-Over Dossier & Commission Drawer */}
      <aside
        id="info-drawer"
        role="dialog"
        aria-modal={open}
        aria-label="Photographer Dossier and Commission Inquiry"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-lg overflow-y-auto hairline-l p-6 sm:p-10 transform transition-transform duration-300 ease-out overscroll-contain ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
        style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}
      >
        <div className="flex items-center justify-between pb-6 hairline-b">
          <div>
            <span className="block font-mono text-xs uppercase tracking-widest text-muted">
              {siteConfig.archiveTitle}
            </span>
            <span className="block font-mono text-[11px] text-muted mt-0.5">
              {siteConfig.role} &middot; {siteConfig.location}
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hairline-all hover:opacity-70 transition-opacity cursor-pointer shrink-0"
            aria-label="Close Dossier"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Bio Section */}
        <div className="py-8 hairline-b space-y-4">
          {siteConfig.affiliation && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-card hairline-all font-mono text-[11px] uppercase tracking-wider mb-4">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: "var(--muted)" }}
                aria-hidden="true"
              />
              <span>{siteConfig.affiliation}</span>
            </div>
          )}
          {leadBio && (
            <h2 className="font-serif text-3xl sm:text-[32px] leading-tight">
              {leadBio}
            </h2>
          )}
          {restBio.map((paragraph, index) => (
            <p key={index} className="text-sm text-muted leading-relaxed">
              {paragraph}
            </p>
          ))}

          {/* Areas of Focus */}
          {siteConfig.focusAreas.length > 0 && (
            <div className="pt-2">
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted mb-2.5">
                Areas of Focus
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {siteConfig.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="px-2.5 py-1 rounded-full surface-card hairline-all font-mono text-[11px]"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Equipment Index */}
          {siteConfig.gear.length > 0 && (
            <div className="pt-3">
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted mb-2.5">
                Selected Kit &amp; Apparatus
              </h3>
              <div className="space-y-2">
                {siteConfig.gear.map((item) => (
                  <div
                    key={`${item.category}-${item.name}`}
                    className="p-3 rounded-lg surface-card hairline-all"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-medium">
                        {item.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1 leading-relaxed">
                      {item.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Social Links */}
          <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono">
            {siteConfig.socials.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:opacity-70"
                title={`${social.label} (${social.handle})`}
              >
                {social.label.toUpperCase()}{" "}
                <span className="text-muted no-underline">{social.handle}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Print & Commission Inquiry Form */}
        <div className="py-8">
          <h3 id="inquiry-heading" className="font-serif text-2xl mb-1">
            Commissions &amp; Archival Prints
          </h3>
          <p className="text-xs text-muted mb-2">{siteConfig.availability}.</p>
          <p className="font-mono text-[11px] text-muted mb-5">
            Direct: {siteConfig.email}
          </p>

          <form
            id="inquiry-form"
            aria-labelledby="inquiry-heading"
            onSubmit={handleInquirySubmit}
            className="space-y-4"
          >
            {/* Spam honeypot */}
            <input
              type="text"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div>
              <label
                htmlFor="inquiry-name"
                className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1.5"
              >
                Name
              </label>
              <input
                id="inquiry-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                disabled={isSubmitting}
                placeholder="Elena Rostova"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm surface-card hairline-all focus:outline-none focus:ring-1 focus:ring-current disabled:opacity-60"
              />
            </div>
            <div>
              <label
                htmlFor="inquiry-email"
                className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1.5"
              >
                Email
              </label>
              <input
                id="inquiry-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={150}
                required
                disabled={isSubmitting}
                placeholder="elena@publication.com"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm surface-card hairline-all focus:outline-none focus:ring-1 focus:ring-current disabled:opacity-60"
              />
            </div>
            <div>
              <label
                htmlFor="inquiry-type"
                className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1.5"
              >
                Inquiry Type
              </label>
              <select
                id="inquiry-type"
                name="inquiryType"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm surface-card hairline-all focus:outline-none focus:ring-1 focus:ring-current disabled:opacity-60"
              >
                {INQUIRY_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="inquiry-notes"
                className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1.5"
              >
                Brief Note
              </label>
              <textarea
                id="inquiry-notes"
                name="notes"
                rows={3}
                maxLength={2000}
                required
                disabled={isSubmitting}
                placeholder="Share dates, location, or print frame code..."
                className="w-full px-3.5 py-2.5 rounded-lg text-sm surface-card hairline-all focus:outline-none focus:ring-1 focus:ring-current disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full py-3 rounded-full text-xs font-mono uppercase tracking-widest transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer disabled:cursor-wait"
              style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
            >
              {isSubmitting ? "Transmitting..." : "Transmit Inquiry"}
            </button>
          </form>

          {status === "success" && (
            <div
              id="inquiry-confirmation"
              role="status"
              aria-live="polite"
              className="mt-4 p-4 rounded-xl surface-card hairline-all text-xs leading-relaxed"
            >
              <p className="font-mono uppercase tracking-wider mb-1 font-medium">
                Dispatch Confirmed
              </p>
              <p className="text-muted">
                Thank you. Your inquiry has been transmitted to{" "}
                {siteConfig.name}&mdash;expect a response within 24 hours.
              </p>
            </div>
          )}

          {status === "error" && (
            <div
              id="inquiry-error"
              role="alert"
              aria-live="assertive"
              className="mt-4 p-4 rounded-xl surface-card border border-red-500/40 text-xs leading-relaxed"
            >
              <p className="font-mono uppercase tracking-wider mb-1 font-medium text-red-500">
                Transmission Error
              </p>
              <p className="text-muted">{errorMessage}</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
