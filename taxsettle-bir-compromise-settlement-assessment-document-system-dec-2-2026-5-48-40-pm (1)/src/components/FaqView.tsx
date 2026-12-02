import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../data/legalDatabase';

export const FaqView: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-medium text-slate-500">Mga Gabay na Paliwanag sa Filipino</p>
        <h1 className="font-display text-3xl text-[#0B2D5B] sm:text-4xl">
          MGA MADALAS ITANONG (FAQ)
        </h1>
        <p className="text-sm text-slate-700">
          Malinaw na sagot sa mga karaniwang katanungan tungkol sa BIR Compromise Settlement sa
          ilalim ng Section 204(A) NIRC, RR No. 30-2002, RR No. 9-2013, at RR No. 8-2004.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 cursor-pointer"
                aria-expanded={isOpen}
              >
                <div className="flex items-start gap-3">
                  <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#0B2D5B]" />
                  <span className="text-sm font-bold text-slate-900 sm:text-base">
                    {item.question}
                  </span>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 space-y-2">
                  <p className="text-sm leading-relaxed text-slate-700">{item.answer}</p>
                  <p className="font-mono text-[11px] font-semibold text-[#0B2D5B]">
                    Batayang Legal: {item.legalBasis}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
};
