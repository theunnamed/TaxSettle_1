import React from 'react';
import { AlertTriangle, CheckSquare, Info, Lock, Square } from 'lucide-react';
import {
  AssessmentStatePayload,
  ExclusionFollowUpState,
  ScreeningCircumstanceId,
} from '../../types/taxsettle';
import { EXCLUSION_WARNINGS, SCREENING_CIRCUMSTANCES } from '../../data/legalDatabase';

interface Step1ScreeningProps {
  state: AssessmentStatePayload;
  onChange: (updater: (prev: AssessmentStatePayload) => AssessmentStatePayload) => void;
}

export const Step1Screening: React.FC<Step1ScreeningProps> = ({ state, onChange }) => {
  const toggleCircumstance = (id: ScreeningCircumstanceId) => {
    onChange((prev) => {
      const exists = prev.screeningCircumstances.includes(id);
      return {
        ...prev,
        screeningCircumstances: exists
          ? prev.screeningCircumstances.filter((item) => item !== id)
          : [...prev.screeningCircumstances, id],
      };
    });
  };

  const updateExclusion = <K extends keyof ExclusionFollowUpState>(
    key: K,
    value: ExclusionFollowUpState[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      exclusionFollowUp: {
        ...prev.exclusionFollowUp,
        [key]: value,
      },
    }));
  };

  return (
    <div className="space-y-8">
      {/* Privacy & Data Protection Notice (RA No. 10173) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B2D5B]" />
          <div className="space-y-1.5">
            <h2 className="font-display text-lg text-[#0B2D5B]">
              Paunawa sa Data Privacy (Republic Act No. 10173)
            </h2>
            <p className="text-xs leading-relaxed text-slate-700">
              Kinokolekta lamang ng TaxSettle ang mga impormasyong kailangan para sa iyong paunang
              pagsusuri, pagkalkula, at pagbuo ng personalized documentary checklist. Hindi kami
              humihingi ng mga password sa bangko, at hindi ipinapadala ang iyong datos sa BIR nang
              walang iyong pahintulot. Ang mga sesyon ng bisita ay pansamantala lamang.
            </p>
          </div>
        </div>
        <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={state.privacyConsentAccepted}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                privacyConsentAccepted: e.target.checked,
                privacyConsentTimestamp: e.target.checked ? new Date().toISOString() : '',
              }))
            }
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B2D5B]"
          />
          <span className="text-xs font-semibold text-slate-800">
            Naiintindihan ko at sumasang-ayon akong gamitin ang aking impormasyon para sa
            pang-edukasyong pagsusuring ito alinsunod sa Data Privacy Act of 2012. *
          </span>
        </label>
      </div>

      {/* Selectable Eligibility Circumstances */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            1. Kalagayan ng Pananagutan sa Buwis (Initial Eligibility Screening) *
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Piliin ang lahat ng sitwasyong naglalarawan sa kasalukuyang estado ng iyong pananagutan sa
            buwis. Bawat sagot ay may paliwanag kung bakit ito mahalaga.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {SCREENING_CIRCUMSTANCES.map((item) => {
            const selected = state.screeningCircumstances.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition-colors ${
                  selected ? 'border-[#0B2D5B] bg-blue-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCircumstance(item.id)}
                  className="flex w-full items-start gap-3 text-left cursor-pointer"
                >
                  {selected ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#0B2D5B]" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                </button>
                {selected && (
                  <div className="mt-2.5 ml-8 flex items-start gap-2 rounded-lg bg-white p-3 text-xs text-slate-700 border border-slate-200">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2D5B]" />
                    <span>{item.relevanceFil}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SEPARATE Exclusion Warning Panel */}
      <section className="rounded-xl border border-red-300 bg-red-50/70 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#B91C1C]" />
          <div>
            <h3 className="font-display text-xl text-[#B91C1C]">
              MGA KASONG MAY LIMITASYON O HINDI PINAHIHINTULUTANG ISAILALIM SA COMPROMISE SETTLEMENT
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Sa ilalim ng <strong>RR No. 30-2002 (Section 2)</strong> at mga kaugnay na regulasyon,
              may mga kasong may mahigpit na limitasyon o hayagang ipinagbabawal. Suriin ang mga ito
              at sagutin ang mga paglilinaw sa ibaba upang maiwasan ang maling rekomendasyon.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {EXCLUSION_WARNINGS.map((warn) => (
            <div key={warn.title} className="rounded-lg border border-red-200 bg-white p-3.5">
              <p className="text-xs font-bold text-[#B91C1C]">{warn.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{warn.detail}</p>
            </div>
          ))}
        </div>

        {/* Fact-Checking Follow-up Questions (No premature auto-exclusion) */}
        <div className="border-t border-red-200 pt-4 space-y-4">
          <p className="text-xs font-bold text-slate-900">
            Mga Tanong sa Paglilinaw (Fact-Verification bago tukuyin kung may eksepsiyon):
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                1. May kinalaman ba sa Withholding Tax ang kasong ito? *
              </label>
              <select
                value={state.exclusionFollowUp.involvesWithholdingTax}
                onChange={(e) =>
                  updateExclusion(
                    'involvesWithholdingTax',
                    e.target.value as ExclusionFollowUpState['involvesWithholdingTax']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng sagot --</option>
                <option value="hindi">Hindi — hindi ito kaso ng withholding tax</option>
                <option value="oo_may_duda_sa_obligasyon">
                  Oo — ngunit may legal na batayang kumukuwestiyon sa obligasyong mag-withhold
                </option>
                <option value="oo_walang_duda">
                  Oo — ngunit walang legal na batayang kumukuwestiyon sa obligasyong mag-withhold
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                2. May pormal na finding ba ng Pandaraya (Fraud) sa assessment? *
              </label>
              <select
                value={state.exclusionFollowUp.involvesFraud}
                onChange={(e) =>
                  updateExclusion(
                    'involvesFraud',
                    e.target.value as ExclusionFollowUpState['involvesFraud']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng sagot --</option>
                <option value="hindi">Hindi — walang finding ng fraud</option>
                <option value="hindi_tiyak">Hindi ako sigurado — kailangan ng beripikasyon</option>
                <option value="oo_may_finding">Oo — may pormal na finding ng fraud</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                3. May kasong kriminal bang naisampa na sa hukuman? *
              </label>
              <select
                value={state.exclusionFollowUp.criminalFiledInCourt}
                onChange={(e) =>
                  updateExclusion(
                    'criminalFiledInCourt',
                    e.target.value as ExclusionFollowUpState['criminalFiledInCourt']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng sagot --</option>
                <option value="hindi">Hindi — walang naisampang kasong kriminal sa hukuman</option>
                <option value="oo">Oo — naisampa na sa hukuman</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                4. May iba pang ipinagbabawal na kondisyon (hal. final judgment ng korte)? *
              </label>
              <select
                value={state.exclusionFollowUp.otherExcludedCase}
                onChange={(e) =>
                  updateExclusion(
                    'otherExcludedCase',
                    e.target.value as ExclusionFollowUpState['otherExcludedCase']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng sagot --</option>
                <option value="hindi">Wala</option>
                <option value="oo">Oo — mayroon o kailangang beripikahin</option>
              </select>
            </div>
          </div>

          {state.exclusionFollowUp.involvesWithholdingTax === 'oo_may_duda_sa_obligasyon' && (
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Ipaliwanag ang legal na batayan na kumukuwestiyon sa obligasyong mag-withhold: *
              </label>
              <textarea
                rows={2}
                value={state.exclusionFollowUp.withholdingLegalBasisNote}
                onChange={(e) => updateExclusion('withholdingLegalBasisNote', e.target.value)}
                placeholder="Hal. Hindi saklaw ng withholding agent obligation ayon sa NIRC o kontrata..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
