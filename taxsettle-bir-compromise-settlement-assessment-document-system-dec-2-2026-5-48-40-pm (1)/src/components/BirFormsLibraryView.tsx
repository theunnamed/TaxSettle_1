import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, Search } from 'lucide-react';
import { BIR_FORMS_LIBRARY, BIR_FORM_CATEGORIES } from '../data/birFormsLibrary';
import { OFFICIAL_BIR_LINKS } from '../data/legalDatabase';

export const BirFormsLibraryView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number>(0);

  const matchesSearch = (text: string) =>
    text.toLowerCase().includes(searchQuery.trim().toLowerCase());

  const filteredForms = BIR_FORMS_LIBRARY.filter((form) => {
    const matchCat = selectedCategory === 0 || form.categoryIndex === selectedCategory;
    const matchQuery =
      !searchQuery.trim() ||
      matchesSearch(form.formNumber) ||
      matchesSearch(form.officialTitle) ||
      matchesSearch(form.filipinoDescription) ||
      matchesSearch(form.applicableTaxType);
    return matchCat && matchQuery;
  });

  const verifiedForms = filteredForms.filter((f) => f.verificationStatus !== 'Hindi Pa Beripikado');
  const unverifiedForms = filteredForms.filter(
    (f) => f.verificationStatus === 'Hindi Pa Beripikado'
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-medium text-slate-500">
          Opisyal na Direktoryo at Sanggunian ng Bureau of Internal Revenue
        </p>
        <h1 className="font-display text-3xl text-[#0B2D5B] sm:text-4xl">
          MGA BIR FORM AT OPISYAL NA DOKUMENTO
        </h1>
        <p className="max-w-3xl text-sm text-slate-700">
          Mga Kinakailangang BIR Forms at sangguniang dokumento para sa paghahanda ng Compromise
          Settlement. Ang lahat ng mga link ay direktang nakadirekta sa opisyal na{' '}
          <a
            href={OFFICIAL_BIR_LINKS.formsDirectory}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0B2D5B] underline"
          >
            bir.gov.ph Forms Directory
          </a>{' '}
          at magbubukas sa bagong tab upang hindi mawala ang iyong progreso.
        </p>
      </div>

      {/* Search and Category Filter */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-12">
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Maghanap ng numero ng form (hal. 0605, 0608, 1702, 2550Q)..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="md:col-span-6">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value={0}>Lahat ng 8 Kategorya ng BIR Forms</option>
            {BIR_FORM_CATEGORIES.map((cat) => (
              <option key={cat.index} value={cat.index}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Verified & Conditional Official Forms */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            Beripikadong Opisyal at May Kondisyong Forms
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {verifiedForms.map((form) => (
            <article
              key={form.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0B2D5B]">{form.formNumber}</span>
                  <span
                    className={`font-semibold ${
                      form.verificationStatus === 'Beripikadong Opisyal na Form'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {form.verificationStatus} · {form.requirementType}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{form.officialTitle}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {form.filipinoDescription}
                  </p>
                </div>

                <dl className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div>
                    <dt className="inline font-semibold text-slate-800">Layunin: </dt>
                    <dd className="inline">{form.purposeFil}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800">Uri ng Taxpayer: </dt>
                    <dd className="inline">{form.applicableTaxpayer}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800">Uri ng Buwis: </dt>
                    <dd className="inline">{form.applicableTaxType}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800">Kailan Kailangan: </dt>
                    <dd className="inline">{form.whenNeededFil}</dd>
                  </div>
                </dl>
              </div>

              <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  {form.sourceName} · Beripikado: {form.lastVerifiedDate}
                </span>
                {form.officialDownloadUrl ? (
                  <a
                    href={form.officialDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2D5B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133C73]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    I-DOWNLOAD ANG OPISYAL NA BIR FORM
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">
                    Walang downloadable form sa website ng BIR
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SEPARATE UNVERIFIED REFERENCE SECTION */}
      {unverifiedForms.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50/70 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
            <div>
              <h2 className="font-display text-xl text-[#B91C1C]">
                HINDI PA BERIPIKADO – PARA SA SANGGUNIAN LAMANG
              </h2>
              <p className="mt-1 text-xs text-slate-700">
                Ang mga dokumento sa seksiyong ito ay nakalista lamang para sa pang-edukasyong
                sanggunian at <strong>HINDI dapat ituring na mandatory application requirement</strong>{' '}
                maliban kung direktang kumpirmahin ng iyong Revenue District Office (RDO).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {unverifiedForms.map((form) => (
              <article
                key={form.id}
                className="rounded-xl border border-amber-200 bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-800">{form.formNumber}</span>
                  <span className="font-semibold text-[#B91C1C]">Hindi Pa Beripikado</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{form.officialTitle}</h3>
                <p className="text-xs text-slate-700">{form.filipinoDescription}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <span>{form.sourceName}</span>
                  {form.officialDownloadUrl && (
                    <a
                      href={form.officialDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0B2D5B] hover:underline"
                    >
                      Tingnan sa BIR Directory
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
