import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import {
  AssessmentStatePayload,
  ChecklistDocumentItem,
  DeterminationResult,
} from '../../types/taxsettle';
import {
  CHECKLIST_VERSION,
  FILING_GUIDE_STEPS,
  LAST_LEGAL_VERIFICATION_DATE,
  RDO_59_DIRECTORY,
} from '../../data/legalDatabase';
import { calculateTaxCompromise } from '../../utils/legalEngine';
import { generateTrifoldChecklistPdf } from '../../utils/pdfGenerator';

interface Step6OutputProps {
  referenceNumber: string;
  state: AssessmentStatePayload;
  determination: DeterminationResult;
  checklist: ChecklistDocumentItem[];
  onRecordDownload: () => Promise<void>;
}

export const Step6Output: React.FC<Step6OutputProps> = ({
  referenceNumber,
  state,
  determination,
  checklist,
  onRecordDownload,
}) => {
  const [previewTab, setPreviewTab] = useState<'outside' | 'inside' | 'full'>('outside');
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const bp = state.businessProfile;
  const totalBasic = state.taxRecords.reduce((s, r) => s + (Number(r.basicAssessedTax) || 0), 0);
  const totalCompromise = state.taxRecords.reduce(
    (s, r) => s + calculateTaxCompromise(r, determination).computedAmount,
    0
  );
  const generatedDate = new Date().toLocaleDateString('fil-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const generalAndEntity = checklist.filter(
    (d) => d.section === 'general' || d.section === 'entity'
  );
  const groundAndFinancial = checklist.filter(
    (d) => d.section === 'legal_ground' || d.section === 'financial'
  );
  const industryAndTax = checklist.filter(
    (d) => d.section === 'industry' || d.section === 'tax_type'
  );

  const handleDownloadPdf = async () => {
    generateTrifoldChecklistPdf({
      referenceNumber,
      state,
      determination,
      checklist,
    });
    await onRecordDownload();
    setDownloadedNotice(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatPeso = (val: number) =>
    `PHP ${Number(val || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="space-y-8">
      {/* Download & Print Controls */}
      <section className="no-print rounded-xl border border-[#0B2D5B] bg-slate-50 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Reference No.: <span className="font-mono text-[#0B2D5B]">{referenceNumber}</span> ·{' '}
              Bersyon {CHECKLIST_VERSION}
            </p>
            <h2 className="font-display text-2xl text-[#0B2D5B]">
              6. Personalized Trifold Checklist at Gabay sa Paghahain
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Suriin ang preview ng 6-panel A4 landscape trifold brochure sa ibaba bago i-download
              o i-print. Walang digital status column sa printable checklist upang manu-mano mo
              itong mamarkahan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#133C73] cursor-pointer min-h-[44px]"
            >
              <Download className="h-4 w-4" />
              I-DOWNLOAD ANG PDF CHECKLIST
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer min-h-[44px]"
            >
              <Printer className="h-4 w-4" />
              I-PRINT ANG CHECKLIST
            </button>
          </div>
        </div>

        {downloadedNotice && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Matagumpay na na-generate ang iyong A4 landscape 6-panel trifold PDF checklist (may
              kasamang full-length documentary sheet).
            </span>
          </div>
        )}

        {/* Preview Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-2">
            <Eye className="h-4 w-4" />
            Print Preview:
          </span>
          <button
            type="button"
            onClick={() => setPreviewTab('outside')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              previewTab === 'outside'
                ? 'bg-[#0B2D5B] text-white'
                : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            Outside Panels (1–3)
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('inside')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              previewTab === 'inside'
                ? 'bg-[#0B2D5B] text-white'
                : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            Inside Panels (4–6)
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('full')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              previewTab === 'full'
                ? 'bg-[#0B2D5B] text-white'
                : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            Full-Length Checklist ({checklist.length} Dokumento)
          </button>
        </div>
      </section>

      {/* OUTSIDE PANELS (Visible on screen when previewTab === 'outside', ALWAYS visible in print) */}
      <section
        className={`trifold-sheet rounded-xl border border-slate-300 bg-white overflow-hidden ${
          previewTab === 'outside' ? 'block' : 'hidden print:block'
        }`}
      >
        <div className="trifold-grid grid grid-cols-1 divide-y divide-dashed divide-slate-300 lg:grid-cols-3 lg:divide-x lg:divide-y-0 min-h-[600px]">
          {/* Panel 2: Filing Reminders & BIR Contact */}
          <div className="p-4 flex flex-col justify-between gap-3">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#133C73] px-3 py-2 text-xs font-bold text-white">
                2. PAALALA SA PAGHAIN AT CONTACT
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 space-y-1.5 text-xs text-slate-800">
                <p className="font-bold text-[#0B2D5B]">Mga Paalala sa Pagbabayad (RR No. 9-2013):</p>
                <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                  <li>
                    Ang buong halagang iniaalok ay dapat bayaran agad sa oras ng pagsusumite (RR No. 9-2013).
                  </li>
                  <li>
                    Hindi ipoproseso ang aplikasyon kung kulang o walang patunay ng buong pagbabayad.
                  </li>
                  <li>
                    Kung hindi maaprubahan, awtomatikong ibabawas ang ibinayad sa kabuuang utang sa buwis.
                  </li>
                </ul>
              </div>
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 space-y-1 text-xs">
                <p className="font-bold text-[#0B2D5B]">{RDO_59_DIRECTORY.officeName}</p>
                <p className="text-slate-700">{RDO_59_DIRECTORY.address}</p>
                <p className="text-slate-700">Email: {RDO_59_DIRECTORY.email}</p>
                <div className="pt-1 space-y-0.5 text-[11px] font-mono text-slate-800">
                  {RDO_59_DIRECTORY.contacts.map((c) => (
                    <p key={c.label}>
                      {c.label}: {c.number}
                    </p>
                  ))}
                </div>
              </div>
              <div className="flex-1 rounded-lg border border-amber-200 bg-amber-50/70 p-3 space-y-1.5 text-[11px] leading-relaxed text-slate-700">
                <p className="font-bold text-amber-900">Gabay sa Pagbabayad at eAppointment:</p>
                <p>
                  Magbayad gamit ang BIR Form 0605/0608 sa Authorized Agent Bank (AAB) o Revenue
                  Collection Officer (RCO) bago isumite ang tatlong (3) set ng dokumento.
                </p>
                <p>{RDO_59_DIRECTORY.appointmentNote}</p>
              </div>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Itago ang kopya ng buong aplikasyon at validated payment receipt.
            </p>
          </div>

          {/* Panel 3: Legal Disclaimer & Versioning */}
          <div className="p-4 flex flex-col justify-between gap-3">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-bold text-white">
                3. LEGAL DISCLAIMER AT BERSYON
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-slate-800 space-y-1.5">
                <p className="font-bold text-[#B91C1C]">MAHALAGANG PAUNAWA:</p>
                <p>
                  Ang TaxSettle ay isang pang-edukasyong proyekto at hindi opisyal na aplikasyon ng
                  Bureau of Internal Revenue. Ang mga resulta nito ay paunang pagsusuri lamang at
                  hindi katumbas ng opisyal na desisyon, pagtanggap, o pag-apruba ng BIR. Maaaring
                  magbago ang mga patakaran at dokumentong hinihingi. Tiyaking beripikahin ang mga
                  ito sa kinauukulang tanggapan ng BIR bago magsumite.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5 text-xs text-slate-700">
                <p>
                  <strong>Reference No.:</strong>{' '}
                  <span className="font-mono">{referenceNumber}</span>
                </p>
                <p>
                  <strong>Petsa ng Pagbuo:</strong> {generatedDate}
                </p>
                <p>
                  <strong>Bersyon ng Checklist:</strong> {CHECKLIST_VERSION}
                </p>
                <p>
                  <strong>Huling Verification:</strong> {LAST_LEGAL_VERIFICATION_DATE}
                </p>
                <p>
                  <strong>Batayan:</strong> Sec. 204(A) NIRC, RR 30-2002, RR 9-2013, RR 8-2004
                </p>
              </div>
              <div className="flex-1 rounded-lg border border-slate-300 bg-white p-3 space-y-1.5 text-[11px] leading-relaxed text-slate-700">
                <p className="font-bold text-[#0B2D5B]">Awtoridad sa Pag-apruba (RR No. 8-2004):</p>
                <p>
                  Ang pag-apruba ay nakasalalay sa Regional Evaluation Board (REB) o National
                  Evaluation Board (NEB) depende sa halaga ng basic tax at kung mas mababa sa
                  minimum rate ang alok.
                </p>
                <p className="pt-1">
                  <strong className="text-[#0B2D5B]">Resulta ng Pagsusuri:</strong>{' '}
                  {determination.selectedGroundLabel} — {determination.specificCategoryLabel}
                </p>
              </div>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Data Privacy Act of 2012 (RA 10173): Gamitin lamang para sa personal na paghahanda.
            </p>
          </div>

          {/* Panel 1: Front Cover — TaxSettle Branding & Applicant Info */}
          <div className="p-4 flex flex-col justify-between gap-3 bg-slate-50/50">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#0B2D5B] px-3 py-2 text-xs font-bold text-white">
                1. HARAP NG BROCHURE · TAXSETTLE
              </div>
              <div>
                <h3 className="font-display text-2xl text-[#0B2D5B]">TAXSETTLE</h3>
                <p className="text-xs font-semibold text-[#B91C1C]">
                  “Unawain ang Iyong Opsyon. Ihanda ang Iyong mga Dokumento.”
                </p>
              </div>
              <dl className="flex-1 flex flex-col justify-between divide-y divide-slate-200 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Aplikante</dt>
                  <dd className="font-semibold text-right text-slate-900">
                    {bp.applicantName || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Negosyo</dt>
                  <dd className="font-semibold text-right text-slate-900">
                    {bp.registeredBusinessName || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">TIN / RDO</dt>
                  <dd className="font-mono font-semibold text-right text-slate-900">
                    {bp.tin || '—'} / {bp.rdoNumber || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Sektor</dt>
                  <dd className="font-semibold text-right text-slate-900">
                    {bp.businessSector || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Taxpayer Type</dt>
                  <dd className="font-semibold text-right text-slate-900">
                    {bp.taxpayerType || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Estado</dt>
                  <dd className="font-semibold text-right text-slate-900">
                    {bp.operationStatus || '—'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Legal Ground</dt>
                  <dd className="font-semibold text-right text-[#0B2D5B]">
                    {determination.selectedGroundLabel}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Basic Assessed Tax</dt>
                  <dd className="font-mono font-semibold text-right tabular-nums">
                    {formatPeso(totalBasic)}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Compromise Rate</dt>
                  <dd className="font-mono font-bold text-right tabular-nums">
                    {determination.applicableRatePercent !== null
                      ? `${determination.applicableRatePercent}%`
                      : 'Manwal'}
                  </dd>
                </div>
                <div className="py-1.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Compromise Offer</dt>
                  <dd className="font-mono font-bold text-right text-[#B91C1C] tabular-nums">
                    {formatPeso(totalCompromise)}
                  </dd>
                </div>
              </dl>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Trade Name: {bp.tradeName || 'N/A'} · Contact: {bp.contactNumber || 'N/A'}
            </p>
          </div>
        </div>
      </section>

      {/* INSIDE PANELS 4, 5, 6 (Manual checkboxes ONLY, ZERO status field) */}
      <section
        className={`trifold-sheet rounded-xl border border-slate-300 bg-white overflow-hidden ${
          previewTab === 'inside' ? 'block' : 'hidden print:block'
        }`}
      >
        <div className="trifold-grid grid grid-cols-1 divide-y divide-dashed divide-slate-300 lg:grid-cols-3 lg:divide-x lg:divide-y-0 min-h-[600px]">
          {/* Panel 4 */}
          <div className="p-4 flex flex-col justify-between gap-3">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#0B2D5B] px-3 py-2 text-xs font-bold text-white">
                4. PANGKALAHATAN AT PANG-ENTIDAD
              </div>
              <ul className="flex-1 flex flex-col justify-evenly gap-2">
                {generalAndEntity.map((doc) => (
                  <li key={doc.id} className="flex items-start gap-2.5 text-xs text-slate-800">
                    <span
                      className="mt-0.5 inline-block h-4 w-4 shrink-0 border border-[#0B2D5B] rounded-xs"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-slate-900">{doc.title}</strong>
                      <span className="block text-[11px] font-medium text-[#B91C1C]">
                        {doc.level} · {doc.legalBasis}
                      </span>
                      <span className="block text-[11px] text-slate-600">
                        Saan: {doc.whereToObtainFil}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Markahan nang manu-mano kapag handa na ang orihinal at certified copy.
            </p>
          </div>

          {/* Panel 5 */}
          <div className="p-4 flex flex-col justify-between gap-3">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#0B2D5B] px-3 py-2 text-xs font-bold text-white">
                5. LEGAL NA BATAYAN AT PINANSIYAL
              </div>
              <ul className="flex-1 flex flex-col justify-evenly gap-2">
                {groundAndFinancial.length === 0 ? (
                  <li className="text-xs text-slate-500">
                    Walang karagdagang dokumento sa kategoryang ito batay sa kasalukuyang sagot.
                  </li>
                ) : (
                  groundAndFinancial.map((doc) => (
                    <li key={doc.id} className="flex items-start gap-2.5 text-xs text-slate-800">
                      <span
                        className="mt-0.5 inline-block h-4 w-4 shrink-0 border border-[#0B2D5B] rounded-xs"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-slate-900">{doc.title}</strong>
                        <span className="block text-[11px] font-medium text-[#B91C1C]">
                          {doc.level} · {doc.legalBasis}
                        </span>
                        <span className="block text-[11px] text-slate-600">
                          Saan: {doc.whereToObtainFil}
                        </span>
                      </span>
                    </li>
                  ))
                )}
              </ul>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1 text-[11px] text-slate-700">
                <p className="font-bold text-[#0B2D5B]">Mahalagang Gabay sa Batayang Legal:</p>
                <p>{determination.selectedGroundLabel}</p>
                {determination.recommendedNextSteps.slice(0, 2).map((step, i) => (
                  <p key={i}>• {step}</p>
                ))}
              </div>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Tiyaking kumpleto ang mga notaryadong salaysay at financial schedules.
            </p>
          </div>

          {/* Panel 6 */}
          <div className="p-4 flex flex-col justify-between gap-3">
            <div className="flex-1 flex flex-col gap-3">
              <div className="rounded-lg bg-[#0B2D5B] px-3 py-2 text-xs font-bold text-white">
                6. SEKTOR, URI NG BUWIS, AT PROSESO
              </div>
              <ul className="space-y-2">
                {industryAndTax.map((doc) => (
                  <li key={doc.id} className="flex items-start gap-2.5 text-xs text-slate-800">
                    <span
                      className="mt-0.5 inline-block h-4 w-4 shrink-0 border border-[#0B2D5B] rounded-xs"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-slate-900">{doc.title}</strong>
                      <span className="block text-[11px] font-medium text-[#B91C1C]">
                        {doc.level} · {doc.legalBasis}
                      </span>
                      <span className="block text-[11px] text-slate-600">
                        Saan: {doc.whereToObtainFil}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex-1 border-t border-slate-200 pt-2.5 flex flex-col justify-between">
                <p className="text-xs font-bold text-[#0B2D5B] mb-1.5">
                  Buod ng Paghahain (11 Hakbang):
                </p>
                <ol className="flex-1 flex flex-col justify-between list-decimal pl-4 space-y-1 text-[11px] text-slate-700">
                  {FILING_GUIDE_STEPS.map((s) => (
                    <li key={s.step}>{s.title}</li>
                  ))}
                </ol>
              </div>
            </div>
            <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Beripikahin sa BIR RDO bago ang opisyal na pagsusumite at pagbabayad.
            </p>
          </div>
        </div>
      </section>

      {/* FULL-LENGTH CHECKLIST (For overflow / complete view, manual checkboxes ONLY) */}
      <section
        className={`trifold-sheet rounded-xl border border-slate-300 bg-white p-5 flex flex-col justify-between gap-4 ${
          previewTab === 'full' ? 'flex' : 'hidden print:flex'
        }`}
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#0B2D5B]" />
              <div>
                <h3 className="font-display text-xl text-[#0B2D5B]">
                  Kumpletong Listahan ng mga Dokumento (Full-Length Checklist)
                </h3>
                <p className="text-[11px] text-slate-600">
                  Aplikante: {bp.applicantName || '—'} · Negosyo: {bp.registeredBusinessName || '—'}{' '}
                  · Batayan: {determination.selectedGroundLabel}
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0B2D5B]">
              {referenceNumber}
            </span>
          </div>

          <div className="flex-1 grid grid-cols-1 gap-3 md:grid-cols-2 content-stretch">
            {checklist.map((doc, idx) => (
              <div
                key={doc.id}
                className="flex items-start gap-3 rounded-lg border border-slate-300 p-3 text-xs bg-white"
              >
                <span
                  className="mt-0.5 inline-block h-4 w-4 shrink-0 border border-[#0B2D5B] rounded-xs"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-900">
                    {idx + 1}. {doc.title}
                  </p>
                  <p className="text-[11px] font-medium text-[#B91C1C]">
                    {doc.level} · {doc.legalBasis}
                  </p>
                  <p className="text-[11px] text-slate-700 leading-snug">{doc.descriptionFil}</p>
                  <p className="text-[11px] text-[#0B2D5B] leading-snug">
                    <strong>Saan kukunin:</strong> {doc.whereToObtainFil}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
          Paalala: Walang digital status column upang manu-manong mamarkahan. Beripikahin ang mga
          dokumento sa kinauukulang tanggapan ng BIR.
        </p>
      </section>

      {/* Complete 11-Step Filing Procedure & Approval Authority Guide */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h3 className="font-display text-2xl text-[#0B2D5B]">
            Gabay sa Paghahain at Pagbabayad (11-Step Filing Procedure)
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Ang kapangyarihang mag-apruba ng compromise settlement ay nakasalalay sa statutory at
            regulatory approval structure (Regional Evaluation Board o National Evaluation Board sa
            ilalim ng RR No. 8-2004), hindi lamang sa lokal na RDO.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {FILING_GUIDE_STEPS.map((step) => (
            <li
              key={step.step}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0B2D5B]">
                  Hakbang {step.step}: {step.title}
                </span>
                {step.legalNote && (
                  <span className="font-mono text-[10px] font-semibold text-[#B91C1C]">
                    {step.legalNote}
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-700">{step.description}</p>
            </li>
          ))}
        </ol>

        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-slate-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04]" />
          <span>
            <strong>Paalala:</strong> Palaging magtago ng sariling kopya ng buong aplikasyon,
            receiving copy na may tatak ng BIR, at opisyal na resibo ng pagbabayad.
          </span>
        </div>
      </section>
    </div>
  );
};
