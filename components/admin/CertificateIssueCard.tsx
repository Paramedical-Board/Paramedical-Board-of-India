"use client";

import React, { useMemo, useState } from "react";
import { REG_PREFIX, parseCertSuffix, HINDI_FIELDS, type HindiField, type HindiText } from "@/lib/cert-number";
import { toHindi } from "@/lib/hindi-translit";

type HindiValues = Record<HindiField, string>;

interface Props {
  registrationId: string;
  status: string;
  suffix: string | null;
  issuedAt: string | null;
  /** Hindi text already saved for this student (null = none yet). */
  hindiSaved: HindiText | null;
  /** The English values the Hindi text is drafted from. */
  english: Record<HindiField, string>;
  /** Called after a successful save (values set) or withdraw (both null) so the page can update itself. */
  onChanged: (suffix: string | null, issuedAt: string | null, hindi?: HindiText) => void;
}

const HINDI_LABELS: Record<HindiField, string> = {
  name: "नाम / Name",
  father: "पिता/पति का नाम / Father's name",
  address: "पता / Address",
  course: "पाठ्यक्रम / Course",
  institution: "संस्था का नाम / Institution",
};

/**
 * Admin control: decides whether THIS student can download the Registration Certificate.
 * (The NOC is a separate card and is issued on its own.)
 * The admin types only the part after "IPBI/REG/", and can correct the Hindi text printed on the certificate.
 */
export default function CertificateIssueCard({
  registrationId,
  status,
  suffix,
  issuedAt,
  hindiSaved,
  english,
  onChanged,
}: Props) {
  const initialHindi = useMemo<HindiValues>(() => {
    const out = {} as HindiValues;
    for (const k of HINDI_FIELDS) out[k] = hindiSaved?.[k] || toHindi(english[k]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hindiSaved, english.name, english.father, english.address, english.course, english.institution]);

  const [value, setValue] = useState(suffix ?? "");
  const [hindi, setHindi] = useState<HindiValues>(initialHindi);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const isIssued = !!suffix;
  const isApproved = status === "approved";
  const cleaned = parseCertSuffix(value);
  const hindiChanged = HINDI_FIELDS.some((k) => hindi[k].trim() !== initialHindi[k].trim());
  const canSave = !busy && !!cleaned && (cleaned !== suffix || hindiChanged);

  const save = async () => {
    setMessage(null);
    if (!cleaned) {
      setMessage({ type: "err", text: "Enter 1–30 characters: letters, digits and / _ . - only." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/registration-certificates/${registrationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suffix: cleaned, hindi }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not save." });
        return;
      }
      setMessage({ type: "ok", text: "Saved. The student can now download the Registration Certificate." });
      onChanged(data.suffix ?? cleaned, data.issued_at ?? issuedAt ?? new Date().toISOString(), data.hindi ?? hindi);
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!confirm("Withdraw the Registration Certificate for this student? They will no longer be able to download it. (The NOC is not affected.)")) {
      return;
    }
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/registration-certificates/${registrationId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not withdraw." });
        return;
      }
      setValue("");
      setMessage({ type: "ok", text: "Withdrawn. The student can no longer download the Registration Certificate." });
      onChanged(null, null);
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-6 bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-xs font-black uppercase tracking-wider text-[#143E66]">
          Registration Certificate / पंजीयन प्रमाण-पत्र
        </h2>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
            isIssued
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-500 border-slate-200"
          }`}
        >
          {isIssued ? "Issued" : "Not issued"}
        </span>
      </div>

      <div className="p-5 space-y-3">
        {!isApproved ? (
          <p className="text-xs text-slate-500">
            Available only after the application is approved. The student cannot download anything until then.
          </p>
        ) : (
          <>
            <p className="text-xs text-slate-500">
              The student can download the Registration Certificate <strong>only after</strong> you set a number
              here. Type just the part after <span className="font-mono">{REG_PREFIX}</span>. The NOC is issued
              separately below.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="flex items-stretch flex-1 max-w-md">
                <span className="inline-flex items-center px-3 bg-slate-100 border border-r-0 border-slate-300 rounded-l-lg text-xs font-mono font-bold text-slate-600">
                  {REG_PREFIX}
                </span>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  maxLength={30}
                  placeholder="e.g. 2404"
                  aria-label="Registration number after IPBI/REG/"
                  className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-300 rounded-r-lg text-sm font-mono font-bold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#143E66]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={save}
                  disabled={!canSave}
                  className="px-4 py-2 bg-[#143E66] hover:bg-[#0a233a] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isIssued ? "Save Changes" : "Issue to Student"}
                </button>
                {isIssued && (
                  <button
                    type="button"
                    onClick={revoke}
                    disabled={busy}
                    className="px-4 py-2 bg-white hover:bg-red-50 text-red-600 border border-red-300 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </div>

            {(cleaned || isIssued) && (
              <div className="text-[11px] text-slate-600 space-y-0.5">
                <div>
                  Certificate No.: <span className="font-mono font-bold text-slate-800">{REG_PREFIX}{cleaned ?? suffix}</span>
                </div>
                {isIssued && issuedAt && (
                  <div>
                    Issued on:{" "}
                    <strong className="text-slate-800">
                      {new Date(issuedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </strong>
                  </div>
                )}
              </div>
            )}

            <details className="border border-slate-200 rounded-lg" open={!hindiSaved}>
              <summary className="cursor-pointer select-none px-3 py-2 text-xs font-bold text-[#143E66] bg-slate-50 rounded-lg">
                Hindi text on the certificate / प्रमाण-पत्र का हिन्दी पाठ
              </summary>
              <div className="p-3 space-y-2">
                <p className="text-[11px] text-slate-500">
                  Auto-suggested from the English details. Please check the spelling and correct it before
                  saving. This is what prints in the Hindi half of the certificate.
                </p>
                {HINDI_FIELDS.map((k) => (
                  <label key={k} className="block">
                    <span className="block text-[11px] font-semibold text-slate-600 mb-0.5">{HINDI_LABELS[k]}</span>
                    <input
                      type="text"
                      lang="hi"
                      value={hindi[k]}
                      onChange={(e) => setHindi((h) => ({ ...h, [k]: e.target.value }))}
                      maxLength={250}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#143E66]"
                    />
                    <span className="block text-[10px] text-slate-400 mt-0.5 truncate">{english[k] || "—"}</span>
                  </label>
                ))}
              </div>
            </details>
          </>
        )}

        {message && (
          <div
            role="status"
            className={`p-2.5 rounded text-xs font-semibold border-l-4 ${
              message.type === "ok"
                ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                : "bg-red-50 border-red-500 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
