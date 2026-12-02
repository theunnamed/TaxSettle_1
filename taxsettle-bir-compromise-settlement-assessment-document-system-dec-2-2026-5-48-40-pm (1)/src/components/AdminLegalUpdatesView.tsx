import React, { useState } from 'react';
import { CheckCircle2, Plus, Shield, Trash2 } from 'lucide-react';
import { LegalReferenceRecord } from '../types/taxsettle';

interface AdminLegalUpdatesViewProps {
  adminEmail: string;
  references: LegalReferenceRecord[];
  onSaveReference: (record: Omit<LegalReferenceRecord, 'updatedAt'>) => Promise<void>;
  onDeleteReference: (id: string) => Promise<void>;
  onBackToDashboard: () => void;
}

export const AdminLegalUpdatesView: React.FC<AdminLegalUpdatesViewProps> = ({
  adminEmail,
  references,
  onSaveReference,
  onDeleteReference,
  onBackToDashboard,
}) => {
  const [issuanceNumber, setIssuanceNumber] = useState('');
  const [section, setSection] = useState('');
  const [title, setTitle] = useState('');
  const [summaryFil, setSummaryFil] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('https://www.bir.gov.ph/revenue-issuances-details');
  const [effectivityDate, setEffectivityDate] = useState('');
  const [lastVerifiedDate, setLastVerifiedDate] = useState('2026-05-01');
  const [verifiedBy, setVerifiedBy] = useState(adminEmail);
  const [isVerified, setIsVerified] = useState(false);
  const [category, setCategory] = useState<LegalReferenceRecord['category']>('rates');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issuanceNumber.trim() || !title.trim()) return;
    setSubmitting(true);
    setMsg(null);
    try {
      const id = `ref_${issuanceNumber.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`;
      await onSaveReference({
        id,
        issuanceNumber: issuanceNumber.trim(),
        section: section.trim(),
        title: title.trim(),
        summaryFil: summaryFil.trim(),
        officialSourceUrl: officialSourceUrl.trim(),
        effectivityDate: effectivityDate.trim(),
        lastVerifiedDate: lastVerifiedDate.trim(),
        verifiedBy: verifiedBy.trim() || adminEmail,
        isVerified,
        category,
      });
      setIssuanceNumber('');
      setSection('');
      setTitle('');
      setSummaryFil('');
      setMsg(
        isVerified
          ? 'Nai-save at na-markahan bilang BERIPIKADO ang legal update.'
          : 'Nai-save bilang DRAFT (hindi pa beripikado) — hindi nito babaguhin ang decision engine hangga’t hindi nabeberipika.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-start gap-3">
          <Shield className="mt-1 h-6 w-6 text-[#0B2D5B]" />
          <div>
            <p className="text-xs font-medium text-slate-500">
              Authorized Maintainer Console · {adminEmail}
            </p>
            <h1 className="font-display text-3xl text-[#0B2D5B]">
              Pamamahala ng mga Legal Update (Legal Update Management)
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Bumalik sa Dashboard
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <h2 className="font-display text-xl text-[#0B2D5B]">
          Magdagdag o Mag-verify ng BIR Issuance / Rule Update
        </h2>

        {msg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {msg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Issuance Number *</label>
            <input
              type="text"
              required
              value={issuanceNumber}
              onChange={(e) => setIssuanceNumber(e.target.value)}
              placeholder="Hal. RR No. 30-2002"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Section / Provision</label>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="Hal. Section 4.1.2"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Kategorya</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LegalReferenceRecord['category'])}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="rates">Compromise Rates</option>
              <option value="exclusions">Exclusions</option>
              <option value="documents">Required Documents</option>
              <option value="forms">BIR Forms</option>
              <option value="contacts">Official Contacts</option>
              <option value="procedures">Filing Procedures</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">Pamagat ng Issuance *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">Buod sa Filipino</label>
          <textarea
            rows={2}
            value={summaryFil}
            onChange={(e) => setSummaryFil(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Opisyal na Source URL *
            </label>
            <input
              type="url"
              required
              value={officialSourceUrl}
              onChange={(e) => setOfficialSourceUrl(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Effectivity Date</label>
            <input
              type="date"
              value={effectivityDate}
              onChange={(e) => setEffectivityDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Verification Date *</label>
            <input
              type="date"
              required
              value={lastVerifiedDate}
              onChange={(e) => setLastVerifiedDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Taong Nagberipika (Verifier) *
            </label>
            <input
              type="text"
              required
              value={verifiedBy}
              onChange={(e) => setVerifiedBy(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-start gap-2.5 pt-4 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              Beripikado laban sa opisyal na BIR / Official Gazette issuance (huwag i-check kung
              draft pa lamang)
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#133C73] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {submitting ? 'Nagsa-save...' : 'I-save ang Legal Reference Record'}
        </button>
      </form>

      {/* Saved Registry */}
      <section className="space-y-3">
        <h2 className="font-display text-xl text-[#0B2D5B]">
          Nakatalang Legal References ({references.length})
        </h2>
        {references.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-xs text-slate-600">
            Wala pang custom na rekord sa Firestore. Ginagamit ng system ang built-in verified
            baseline database (RR No. 30-2002, RR No. 9-2013, RR No. 8-2004).
          </p>
        ) : (
          <div className="space-y-3">
            {references.map((ref) => (
              <div
                key={ref.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#0B2D5B]">{ref.issuanceNumber}</span>
                    <span>·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        ref.isVerified ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {ref.isVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {ref.isVerified ? 'Beripikado' : 'Hindi Pa Beripikado (Draft)'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{ref.title}</p>
                  <p className="text-xs text-slate-600">{ref.summaryFil}</p>
                  <p className="text-[11px] text-slate-500">
                    Verifier: {ref.verifiedBy} · Petsa: {ref.lastVerifiedDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReference(ref.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Burahin
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
