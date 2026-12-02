import React, { useState } from 'react';
import { BookOpen, ClipboardList, HelpCircle, X } from 'lucide-react';
import {
  ChecklistDocumentItem,
  ChecklistSectionKey,
  DocumentRequirementLevel,
} from '../../types/taxsettle';

interface Step5ChecklistProps {
  checklist: ChecklistDocumentItem[];
  confirmed: boolean;
  onToggleConfirmed: (checked: boolean) => void;
}

const SECTION_LABELS: Record<ChecklistSectionKey, string> = {
  general: '1. Pangkalahatang Kinakailangan (General Requirements)',
  entity: '2. Personal o Pang-Korporasyon/Entidad na Dokumento',
  legal_ground: '3. Dokumento para sa Napiling Legal na Batayan',
  financial: '4. Dokumentong Pinansiyal (Section 5, RR No. 30-2002)',
  tax_type: '5. Dokumentong Nakabatay sa Uri ng Buwis',
  industry: '6. Sumusuportang Dokumento Batay sa Sektor ng Negosyo',
};

export const Step5Checklist: React.FC<Step5ChecklistProps> = ({
  checklist,
  confirmed,
  onToggleConfirmed,
}) => {
  const [selectedSection, setSelectedSection] = useState<'all' | ChecklistSectionKey>('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | DocumentRequirementLevel>('all');
  const [activeDoc, setActiveDoc] = useState<ChecklistDocumentItem | null>(null);

  const filtered = checklist.filter((item) => {
    const matchSec = selectedSection === 'all' || item.section === selectedSection;
    const matchLvl = selectedLevel === 'all' || item.level === selectedLevel;
    return matchSec && matchLvl;
  });

  const sectionsOrder: ChecklistSectionKey[] = [
    'general',
    'entity',
    'legal_ground',
    'financial',
    'tax_type',
    'industry',
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <ClipboardList className="h-5 w-5 text-[#0B2D5B]" />
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            5. Personalized Documentary Checklist ({checklist.length} Dokumento)
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Binuo ang listahang ito batay sa iyong mga sagot. I-click o i-tap ang alinmang dokumento
          upang makita kung ano ito, bakit ito kailangan, at saan ito makukuha.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Salain ayon sa Kategorya:
          </label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value as 'all' | ChecklistSectionKey)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="all">Lahat ng Kategorya</option>
            {sectionsOrder.map((sec) => (
              <option key={sec} value={sec}>
                {SECTION_LABELS[sec]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Salain ayon sa Antas ng Pangangailangan:
          </label>
          <select
            value={selectedLevel}
            onChange={(e) =>
              setSelectedLevel(e.target.value as 'all' | DocumentRequirementLevel)
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="all">Lahat ng Antas</option>
            <option value="Pangunahing kinakailangan">Pangunahing kinakailangan</option>
            <option value="Karagdagang sumusuportang dokumento">
              Karagdagang sumusuportang dokumento
            </option>
            <option value="Kinakailangan lamang kung naaangkop">
              Kinakailangan lamang kung naaangkop
            </option>
          </select>
        </div>
      </div>

      {/* Grouped Checklist Items */}
      <div className="space-y-6">
        {sectionsOrder.map((sec) => {
          const secItems = filtered.filter((item) => item.section === sec);
          if (secItems.length === 0) return null;

          return (
            <section
              key={sec}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
                <h3 className="text-sm font-bold text-[#0B2D5B]">{SECTION_LABELS[sec]}</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {secItems.map((docItem) => (
                  <button
                    key={docItem.id}
                    type="button"
                    onClick={() => setActiveDoc(docItem)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">{docItem.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`font-semibold ${
                            docItem.level === 'Pangunahing kinakailangan'
                              ? 'text-[#B91C1C]'
                              : docItem.level === 'Karagdagang sumusuportang dokumento'
                                ? 'text-[#0B2D5B]'
                                : 'text-amber-700'
                          }`}
                        >
                          {docItem.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{docItem.legalBasis}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2D5B] shrink-0 pt-0.5">
                      <HelpCircle className="h-4 w-4" />
                      Paliwanag
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Document Explanation Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-start gap-2.5">
                <BookOpen className="mt-1 h-5 w-5 shrink-0 text-[#0B2D5B]" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">{activeDoc.level}</p>
                  <h4 id="doc-modal-title" className="text-base font-bold text-[#0B2D5B]">
                    {activeDoc.title}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Isara"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-700">
              <div>
                <p className="font-bold text-slate-900">1. Ano ang dokumentong ito?</p>
                <p className="mt-0.5">{activeDoc.descriptionFil}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">2. Bakit ito maaaring kailanganin?</p>
                <p className="mt-0.5">{activeDoc.whyRequiredFil}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">3. Saan ito makukuha?</p>
                <p className="mt-0.5">{activeDoc.whereToObtainFil}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  4. Aling legal na batayan o sitwasyon ang sinusuportahan nito?
                </p>
                <p className="mt-0.5">
                  {activeDoc.supportsGroundFil} ({activeDoc.legalBasis})
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="rounded-lg bg-[#0B2D5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133C73] cursor-pointer"
              >
                Naiintindihan Ko
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Phase 5 Completion Confirmation */}
      <div className="rounded-xl border border-[#0B2D5B]/30 bg-blue-50/60 p-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => onToggleConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B2D5B]"
          />
          <div className="space-y-1">
            <span className="block text-xs font-bold text-[#0B2D5B]">
              Kumpirmasyon ng Pagsusuri ng Checklist *
            </span>
            <span className="block text-xs leading-relaxed text-slate-700">
              Nasuri ko na ang listahan ng mga dokumentong kailangan para sa aking kaso at
              nauunawaan ko ang gamit ng bawat isa bago magpatuloy sa PDF Preview at Pag-download.
            </span>
          </div>
        </label>
      </div>
    </div>
  );
};
