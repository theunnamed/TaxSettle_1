import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  ExternalLink,
  Scale,
  Square,
} from 'lucide-react';
import {
  AssessmentStatePayload,
  DeterminationResult,
  DoubtfulValidityAnswers,
  FinancialIncapacityAnswers,
  LegalSituationId,
} from '../../types/taxsettle';
import { FINANCIAL_INCAPACITY_CATEGORIES } from '../../data/legalDatabase';
import { computeAdjustedNetWorth } from '../../utils/legalEngine';

interface Step3LegalGroundsProps {
  state: AssessmentStatePayload;
  determination: DeterminationResult;
  onChange: (updater: (prev: AssessmentStatePayload) => AssessmentStatePayload) => void;
}

const DV_SITUATIONS: { id: LegalSituationId; label: string }[] = [
  { id: 'dv_wrong_computation', label: 'Hindi tama ang pagkalkula ng buwis na ipinataw sa akin.' },
  {
    id: 'dv_excluded_transactions',
    label: 'May mga transaksiyong naisama sa assessment na hindi naman dapat isama.',
  },
  {
    id: 'dv_omitted_payments',
    label: 'May mga binayarang buwis na hindi naisama sa pagkukuwenta.',
  },
  { id: 'dv_disallowed_deductions', label: 'May mga gastos o kaltas na hindi wastong kinilala.' },
  {
    id: 'dv_record_mismatch',
    label: 'May hindi pagkakatugma sa mga talaan at dokumentong ginamit sa assessment.',
  },
  {
    id: 'dv_contrary_law',
    label: 'May legal na probisyon o interpretasyon na maaaring sumalungat sa naging batayan ng assessment.',
  },
  {
    id: 'dv_misclassified_taxable',
    label: 'May mga transaksiyong hindi wastong inuri bilang taxable transactions.',
  },
  {
    id: 'dv_supporting_docs_error',
    label: 'May mga dokumentong nagpapatunay na may pagkakamali sa assessment.',
  },
  {
    id: 'dv_other_reasonable',
    label: 'May iba pang makatwirang dahilan upang kuwestiyunin ang legal o factual basis ng assessment.',
  },
];

const FI_SITUATIONS: { id: LegalSituationId; label: string }[] = [
  { id: 'fi_business_losses', label: 'Nalulugi ang aking negosyo.' },
  { id: 'fi_liabilities_exceed_assets', label: 'Mas malaki ang aking mga pananagutan kaysa sa aking mga ari-arian.' },
  { id: 'fi_no_income', label: 'Wala akong kasalukuyang pinagkakakitaan.' },
  { id: 'fi_ceased_operations', label: 'Tumigil na ang aking negosyo sa operasyon.' },
  { id: 'fi_dissolved_corp', label: 'Pormal nang nabuwag ang aking korporasyon.' },
  { id: 'fi_sharp_income_drop', label: 'Malaki ang ibinaba ng aking kita.' },
  { id: 'fi_capital_impaired', label: 'Malaki ang nabawas sa puhunan ng aking negosyo.' },
  { id: 'fi_heavy_debt', label: 'May malaking pagkakautang ang aking negosyo.' },
  { id: 'fi_declared_insolvent', label: 'Idineklara akong insolvent o bankrupt.' },
  {
    id: 'fi_insufficient_resources',
    label: 'Hindi sapat ang aking kasalukuyang kita at ari-arian upang bayaran nang buo ang pananagutan sa buwis.',
  },
];

const DV_EVIDENCE_OPTIONS = [
  'FAN or FDDA',
  'Letter of protest',
  'BIR audit findings',
  'Income tax returns',
  'VAT returns',
  'Official receipts or invoices',
  'General ledger',
  'Sales and purchase records',
  'Financial statements',
  'Proof of tax payments',
  'Contracts and agreements',
  'Other supporting records',
];

export const Step3LegalGrounds: React.FC<Step3LegalGroundsProps> = ({
  state,
  determination,
  onChange,
}) => {
  const [expandedCitation, setExpandedCitation] = useState<string | null>(null);

  const toggleSituation = (id: LegalSituationId) => {
    onChange((prev) => {
      const exists = prev.selectedSituations.includes(id);
      return {
        ...prev,
        selectedSituations: exists
          ? prev.selectedSituations.filter((item) => item !== id)
          : [...prev.selectedSituations, id],
        chosenDualGround: '',
      };
    });
  };

  const updateDv = <K extends keyof DoubtfulValidityAnswers>(
    key: K,
    value: DoubtfulValidityAnswers[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      doubtfulValidity: { ...prev.doubtfulValidity, [key]: value },
    }));
  };

  const toggleDvEvidence = (ev: string) => {
    onChange((prev) => {
      const list = prev.doubtfulValidity.availableEvidence;
      return {
        ...prev,
        doubtfulValidity: {
          ...prev.doubtfulValidity,
          availableEvidence: list.includes(ev) ? list.filter((x) => x !== ev) : [...list, ev],
        },
      };
    });
  };

  const updateFi = <K extends keyof FinancialIncapacityAnswers>(
    key: K,
    value: FinancialIncapacityAnswers[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      financialIncapacity: { ...prev.financialIncapacity, [key]: value },
    }));
  };

  const updateNetWorth = <K extends keyof FinancialIncapacityAnswers['netWorth']>(
    key: K,
    value: FinancialIncapacityAnswers['netWorth'][K]
  ) => {
    onChange((prev) => ({
      ...prev,
      financialIncapacity: {
        ...prev.financialIncapacity,
        netWorth: {
          ...prev.financialIncapacity.netWorth,
          [key]: value,
        },
      },
    }));
  };

  const showDvQuestions = state.selectedSituations.some((s) => s.startsWith('dv_'));
  const showFiQuestions = state.selectedSituations.some((s) => s.startsWith('fi_'));
  const nwCalc = computeAdjustedNetWorth(state.financialIncapacity.netWorth);

  return (
    <div className="space-y-8">
      {/* Initial Situation Selection */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            3. Pagsusuri ng Legal na Batayan (Adaptive Assessment)
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-800">
            “Alin sa mga sumusunod na sitwasyon ang naglalarawan sa iyong kalagayan?” *
          </p>
          <p className="text-xs text-slate-600">
            Maaaring pumili ng higit sa isa. Bubuksan lamang ang mga kasunod na tanong na naaangkop sa
            iyong pinili.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Doubtful Validity Group */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0B2D5B] border-b border-slate-100 pb-2">
              Mga Sitwasyong Kaugnay ng Doubtful Validity
            </h3>
            <div className="space-y-2">
              {DV_SITUATIONS.map((sit) => {
                const checked = state.selectedSituations.includes(sit.id);
                return (
                  <button
                    key={sit.id}
                    type="button"
                    onClick={() => toggleSituation(sit.id)}
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#0B2D5B] bg-blue-50/40 font-semibold text-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2D5B]" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span>{sit.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Financial Incapacity Group */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0B2D5B] border-b border-slate-100 pb-2">
              Mga Sitwasyong Kaugnay ng Financial Incapacity
            </h3>
            <div className="space-y-2">
              {FI_SITUATIONS.map((sit) => {
                const checked = state.selectedSituations.includes(sit.id);
                return (
                  <button
                    key={sit.id}
                    type="button"
                    onClick={() => toggleSituation(sit.id)}
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#0B2D5B] bg-blue-50/40 font-semibold text-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2D5B]" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span>{sit.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => toggleSituation('other_situation')}
                className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                  state.selectedSituations.includes('other_situation')
                    ? 'border-[#0B2D5B] bg-blue-50/40 font-semibold text-slate-900'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                {state.selectedSituations.includes('other_situation') ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2D5B]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span>Iba pa (Magbigay ng paliwanag)</span>
              </button>

              {state.selectedSituations.includes('other_situation') && (
                <textarea
                  rows={2}
                  value={state.otherSituationText}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, otherSituationText: e.target.value }))
                  }
                  placeholder="Ipaliwanag ang iyong sitwasyon..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Adaptive Follow-Up: Doubtful Validity */}
      {showDvQuestions && (
        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
          <div>
            <h3 className="font-display text-xl text-[#0B2D5B]">
              Mga Karagdagang Tanong: Doubtful Validity of the Assessment
            </h3>
            <p className="text-xs text-slate-600">
              Sa ilalim ng Section 3.1 ng RR No. 30-2002, ang hindi pagkakasundo lamang sa BIR ay
              hindi sapat; kailangang may dokumentado at kinikilalang legal o factual na batayan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                1. Natanggap mo ba ang opisyal na FAN o FDDA? *
              </label>
              <select
                value={state.doubtfulValidity.receivedFanOrFdda}
                onChange={(e) =>
                  updateDv('receivedFanOrFdda', e.target.value as DoubtfulValidityAnswers['receivedFanOrFdda'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo, natanggap ko ang FAN at/o FDDA</option>
                <option value="hindi">Hindi — hindi ko natanggap ang opisyal na notice</option>
                <option value="hindi_tiyak">Hindi sigurado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                2. Petsa ng pagtanggap ng notice{' '}
                {state.doubtfulValidity.receivedFanOrFdda === 'oo' ? '*' : '(kung natanggap)'}
              </label>
              <input
                type="date"
                value={state.doubtfulValidity.dateReceived}
                onChange={(e) => updateDv('dateReceived', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                3. Nakapaghain ba ng protest sa loob ng itinakdang panahon? *
              </label>
              <select
                value={state.doubtfulValidity.protestFiledOnTime}
                onChange={(e) =>
                  updateDv('protestFiledOnTime', e.target.value as DoubtfulValidityAnswers['protestFiledOnTime'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo, naihain sa tamang panahon</option>
                <option value="hindi">Hindi nakapaghain sa tamang panahon</option>
                <option value="hindi_angkop">Hindi angkop / Delinquent account</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                4. Estado ng assessment sa ngayon *
              </label>
              <select
                value={state.doubtfulValidity.assessmentStatus}
                onChange={(e) =>
                  updateDv('assessmentStatus', e.target.value as DoubtfulValidityAnswers['assessmentStatus'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="nakabinbin_disputed">Nakabinbin / Pinagtatalunan pa</option>
                <option value="final_executory">Naging final and executory na</option>
                <option value="hindi_tiyak">Hindi sigurado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                5. May mali bang mathematical o computational error sa assessment? *
              </label>
              <select
                value={state.doubtfulValidity.hasMathErrors}
                onChange={(e) =>
                  updateDv('hasMathErrors', e.target.value as DoubtfulValidityAnswers['hasMathErrors'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                6. May transaksiyon bang mali ang pagkakasama bilang taxable? *
              </label>
              <select
                value={state.doubtfulValidity.wronglyIncludedTransactions}
                onChange={(e) =>
                  updateDv(
                    'wronglyIncludedTransactions',
                    e.target.value as DoubtfulValidityAnswers['wronglyIncludedTransactions']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                7. May kinaligtaan bang deductions, credits, o nakaraang bayad? *
              </label>
              <select
                value={state.doubtfulValidity.omittedDeductionsOrPayments}
                onChange={(e) =>
                  updateDv(
                    'omittedDeductionsOrPayments',
                    e.target.value as DoubtfulValidityAnswers['omittedDeductionsOrPayments']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                8. Gumamit ba ang assessment ng kulang o hindi tugmang talaan? *
              </label>
              <select
                value={state.doubtfulValidity.reliedOnIncompleteRecords}
                onChange={(e) =>
                  updateDv(
                    'reliedOnIncompleteRecords',
                    e.target.value as DoubtfulValidityAnswers['reliedOnIncompleteRecords']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                9. May mga dokumento ka bang sumusuporta sa iyong pagtutol? *
              </label>
              <select
                value={state.doubtfulValidity.hasDocumentaryEvidence}
                onChange={(e) =>
                  updateDv(
                    'hasDocumentaryEvidence',
                    e.target.value as DoubtfulValidityAnswers['hasDocumentaryEvidence']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo, kumpleto ang mga dokumento</option>
                <option value="bahagya">Bahagya pa lamang (hinahanap pa ang iba)</option>
                <option value="hindi">Wala pang hawak na dokumento</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                10. Kategorya ng Legal/Factual na Batayan (RR No. 30-2002 Sec. 3.1) *
              </label>
              <select
                value={state.doubtfulValidity.basisCategory}
                onChange={(e) =>
                  updateDv('basisCategory', e.target.value as DoubtfulValidityAnswers['basisCategory'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng Batayan --</option>
                <option value="arbitrary_lacking_basis">
                  Arbitrary assessment na walang sapat na legal o factual basis
                </option>
                <option value="jeopardy_assessment">Jeopardy assessment</option>
                <option value="failure_to_receive_notice">
                  Hindi natanggap ang mga assessment notices nang walang kasalanan ng taxpayer
                </option>
                <option value="defective_demand_notice">Depektibong demand notice</option>
                <option value="questionable_waiver_prescription">
                  Kuwestiyonableng waiver ng statute of limitations / prescription
                </option>
                <option value="arithmetic_or_payment_omission">
                  Malinaw na pagkakamali sa arithmetic o nakaligtaang bayad na may opisyal na resibo
                </option>
                <option value="legal_interpretation_dispute">
                  Salungat na legal na interpretasyon o probisyon ng batas
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800">
              Maikling Paliwanag ng Legal o Factual na Batayan: *
            </label>
            <textarea
              rows={2}
              value={state.doubtfulValidity.identifiedLegalOrFactualBasis}
              onChange={(e) => updateDv('identifiedLegalOrFactualBasis', e.target.value)}
              placeholder="Ilahad ang tiyak na pagkakamali o probisyong sumusuporta sa pagtutol..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-800 mb-2">
              Mga Hawak na Sumusuportang Ebidensiya:{' '}
              {(state.doubtfulValidity.hasDocumentaryEvidence === 'oo' ||
                state.doubtfulValidity.hasDocumentaryEvidence === 'bahagya') &&
                '*'}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {DV_EVIDENCE_OPTIONS.map((ev) => {
                const checked = state.doubtfulValidity.availableEvidence.includes(ev);
                return (
                  <label
                    key={ev}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDvEvidence(ev)}
                    />
                    <span>{ev}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Adaptive Follow-Up: Financial Incapacity */}
      {showFiQuestions && (
        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-6">
          <div>
            <h3 className="font-display text-xl text-[#0B2D5B]">
              Mga Karagdagang Tanong: Financial Incapacity to Pay
            </h3>
            <p className="text-xs text-slate-600">
              Pinasimpleng pagsusuri sa 4 na bahagi at pagkalkula ng Adjusted Net Worth alinsunod sa
              Sections 3.2, 4, at 5 ng RR No. 30-2002.
            </p>
          </div>

          {/* 4 Financial Areas */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Tinatayang Buwanang Kita (Monthly Income Range) *
              </label>
              <select
                value={state.financialIncapacity.approximateMonthlyIncomeRange}
                onChange={(e) => updateFi('approximateMonthlyIncomeRange', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="wala">Walang kasalukuyang kita (PHP 0)</option>
                <option value="below_20k">Mas mababa sa PHP 20,000</option>
                <option value="20k_to_50k">PHP 20,000 – PHP 50,000</option>
                <option value="50k_to_150k">PHP 50,001 – PHP 150,000</option>
                <option value="above_150k">Higit sa PHP 150,000</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                May Ibang Pinagkukunan ng Kita? *
              </label>
              <select
                value={state.financialIncapacity.otherIncomeSources}
                onChange={(e) =>
                  updateFi(
                    'otherIncomeSources',
                    e.target.value as FinancialIncapacityAnswers['otherIncomeSources']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="wala">Wala</option>
                <option value="mayroon_limitado">Mayroon ngunit limitado lamang</option>
                <option value="mayroon_malaki">Mayroon at sapat para sa gastusin</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Maapektuhan ba nang malubha ang pangunahing gastos kung magbabayad nang buo? *
              </label>
              <select
                value={state.financialIncapacity.cannotPayWithoutAffectingEssentials}
                onChange={(e) =>
                  updateFi(
                    'cannotPayWithoutAffectingEssentials',
                    e.target.value as FinancialIncapacityAnswers['cannotPayWithoutAffectingEssentials']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo, labis na maaapektuhan ang mahahalagang gastos</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>
          </div>

          {/* 4. Automated Adjusted Net Worth Computation (RR No. 30-2002) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-[#0B2D5B]">
                4. Awtomatikong Pagkuwenta ng Adjusted Net Worth (RR No. 30-2002)
              </h4>
              <p className="text-xs text-slate-600">
                Pormula: <code>Net Worth = Adjusted Total Assets – Adjusted Total Liabilities</code>.
                Ibinabawas ang mga excluded accounting items gaya ng appraisal increases, prepaid
                expenses, deferred charges, pre-operating expenses, deferred credits, at halagang
                babayaran sa stockholders/owners.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-3 rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">Mga Ari-arian (Assets in PHP)</p>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Kabuuang Assets (ayon sa Balance Sheet)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.rawTotalAssets || ''}
                    onChange={(e) => updateNetWorth('rawTotalAssets', Math.max(0, Number(e.target.value)))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Ibawas: Appraisal Increases in Fixed Assets
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.appraisalIncreaseFixedAssets || ''}
                    onChange={(e) =>
                      updateNetWorth('appraisalIncreaseFixedAssets', Math.max(0, Number(e.target.value)))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Ibawas: Prepaid Expenses &amp; Deferred Charges
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.prepaidExpensesAndDeferredCharges || ''}
                    onChange={(e) =>
                      updateNetWorth(
                        'prepaidExpensesAndDeferredCharges',
                        Math.max(0, Number(e.target.value))
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Ibawas: Pre-Operating Expenses
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.preOperatingExpenses || ''}
                    onChange={(e) =>
                      updateNetWorth('preOperatingExpenses', Math.max(0, Number(e.target.value)))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Mga Pananagutan (Liabilities in PHP)
                </p>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Kabuuang Liabilities (ayon sa Balance Sheet)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.rawTotalLiabilities || ''}
                    onChange={(e) =>
                      updateNetWorth('rawTotalLiabilities', Math.max(0, Number(e.target.value)))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Ibawas: Deferred Credits
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.deferredCredits || ''}
                    onChange={(e) =>
                      updateNetWorth('deferredCredits', Math.max(0, Number(e.target.value)))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Ibawas: Specified Amounts Payable to Stockholders / Owners
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={state.financialIncapacity.netWorth.payablesToStockholdersOrOwners || ''}
                    onChange={(e) =>
                      updateNetWorth(
                        'payablesToStockholdersOrOwners',
                        Math.max(0, Number(e.target.value))
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600">
                    Mayroon bang Audited Financial Statements (AFS)? *
                  </label>
                  <select
                    value={state.financialIncapacity.netWorth.hasAuditedFinancialStatements}
                    onChange={(e) =>
                      updateNetWorth(
                        'hasAuditedFinancialStatements',
                        e.target.value as FinancialIncapacityAnswers['netWorth']['hasAuditedFinancialStatements']
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  >
                    <option value="">-- Pumili --</option>
                    <option value="oo">Oo, may Audited FS</option>
                    <option value="hindi">Wala pang Audited FS</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-100 p-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-slate-600">Adjusted Total Assets</p>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  PHP {nwCalc.adjustedAssets.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-600">Adjusted Total Liabilities</p>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  PHP {nwCalc.adjustedLiabilities.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-600">Computed Adjusted Net Worth</p>
                <p
                  className={`font-mono text-sm font-bold tabular-nums ${
                    nwCalc.adjustedNetWorth <= 0 ? 'text-[#B91C1C]' : 'text-[#0B2D5B]'
                  }`}
                >
                  PHP {nwCalc.adjustedNetWorth.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* 5. Business Losses */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                5. Nakaranas ba ng pagkalugi ang negosyo? *
              </label>
              <select
                value={state.financialIncapacity.incurredLosses}
                onChange={(e) =>
                  updateFi('incurredLosses', e.target.value as FinancialIncapacityAnswers['incurredLosses'])
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="oo">Oo</option>
                <option value="hindi">Hindi</option>
                <option value="hindi_angkop">Hindi angkop (Indibidwal)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Ilang sunud-sunod na taon nalugi?{' '}
                {state.financialIncapacity.incurredLosses === 'oo' ? '*' : ''}
              </label>
              <input
                type="text"
                value={state.financialIncapacity.consecutiveLossYears}
                onChange={(e) => updateFi('consecutiveLossYears', e.target.value)}
                placeholder="Hal. 2 taon"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Nabawasan ba ang orihinal na puhunan (Capital Impairment)?{' '}
                {state.financialIncapacity.incurredLosses === 'oo' ? '*' : ''}
              </label>
              <select
                value={state.financialIncapacity.capitalImpairmentPercent}
                onChange={(e) =>
                  updateFi(
                    'capitalImpairmentPercent',
                    e.target.value as FinancialIncapacityAnswers['capitalImpairmentPercent']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili --</option>
                <option value="below_50">Wala pang 50% ang pagkabawas</option>
                <option value="at_least_50">Hindi bababa sa 50% ang pagkabawas (40% rate)</option>
                <option value="hindi_tiyak">Hindi sigurado</option>
              </select>
            </div>
          </div>

          {/* 6. Section 4 Special Financial Circumstances */}
          <div>
            <label className="block text-xs font-bold text-[#0B2D5B] mb-1.5">
              6. Piliin ang Tiyak na Kategorya sa ilalim ng Section 4 ng RR No. 30-2002:
            </label>
            <select
              value={state.financialIncapacity.specialCategory}
              onChange={(e) =>
                updateFi(
                  'specialCategory',
                  e.target.value as FinancialIncapacityAnswers['specialCategory']
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="none">-- Pumili ng Kategorya sa Section 4 --</option>
              {FINANCIAL_INCAPACITY_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.ratePercent}%)
                </option>
              ))}
            </select>
          </div>

          {/* 7. Financial-Incapacity Restrictions */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
            <p className="text-xs font-bold text-slate-900">
              7. Mga Restriksyon sa Financial Incapacity (Section 5, RR No. 30-2002)
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  May Tax Credit Certificate (TCC) on hand o in transit? *
                </label>
                <select
                  value={state.financialIncapacity.hasTccOnHandOrTransit}
                  onChange={(e) =>
                    updateFi(
                      'hasTccOnHandOrTransit',
                      e.target.value as FinancialIncapacityAnswers['hasTccOnHandOrTransit']
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">-- Pumili --</option>
                  <option value="hindi">Wala</option>
                  <option value="oo">Oo — may TCC</option>
                  <option value="hindi_tiyak">Hindi sigurado</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  May nakabinbing claim para sa tax refund o tax credit? *
                </label>
                <select
                  value={state.financialIncapacity.hasPendingRefundOrTaxCredit}
                  onChange={(e) =>
                    updateFi(
                      'hasPendingRefundOrTaxCredit',
                      e.target.value as FinancialIncapacityAnswers['hasPendingRefundOrTaxCredit']
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">-- Pumili --</option>
                  <option value="hindi">Wala</option>
                  <option value="oo">Oo — may pending claim</option>
                  <option value="hindi_tiyak">Hindi sigurado</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  May kasunduang maaaring magpataas ng equity ng negosyo? *
                </label>
                <select
                  value={state.financialIncapacity.hasEquityIncreaseProspect}
                  onChange={(e) =>
                    updateFi(
                      'hasEquityIncreaseProspect',
                      e.target.value as FinancialIncapacityAnswers['hasEquityIncreaseProspect']
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">-- Pumili --</option>
                  <option value="hindi">Wala</option>
                  <option value="oo">Oo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  Handa ka bang pumirma sa written waiver of bank-deposit secrecy? *
                </label>
                <select
                  value={state.financialIncapacity.willingBankSecrecyWaiver}
                  onChange={(e) =>
                    updateFi(
                      'willingBankSecrecyWaiver',
                      e.target.value as FinancialIncapacityAnswers['willingBankSecrecyWaiver']
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">-- Pumili --</option>
                  <option value="oo">Oo, handa akong pumirma</option>
                  <option value="hindi">Hindi</option>
                  <option value="nag_aalinlangan">Kailangan pang pag-isipan</option>
                </select>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Outcome 3: Dual Ground Disambiguation Prompt */}
      {determination.requiresManualChoiceBetweenBoth && (
        <section className="rounded-xl border border-[#CA8A04] bg-amber-50 p-6 space-y-4">
          <h3 className="font-display text-xl text-[#0B2D5B]">
            Alin sa dalawang pangunahing dahilan ang nais mong maging batayan ng iyong iisang
            aplikasyon?
          </h3>
          <p className="text-xs text-slate-700">
            Parehong may indikasyon ang iyong mga sagot para sa Doubtful Validity at Financial
            Incapacity. Pumili lamang ng <strong>ISA</strong> para sa aplikasyong ito:
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({ ...prev, chosenDualGround: 'doubtful_validity' }))
              }
              className="rounded-lg border border-[#0B2D5B] bg-white p-4 text-left hover:bg-blue-50 cursor-pointer"
            >
              <p className="text-sm font-bold text-[#0B2D5B]">
                May makatwirang dahilan upang kuwestiyunin ang assessment (Doubtful Validity)
              </p>
              <p className="mt-1 text-xs text-slate-600">Minimum Rate: 40% ng Basic Assessed Tax</p>
            </button>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({ ...prev, chosenDualGround: 'financial_incapacity' }))
              }
              className="rounded-lg border border-[#0B2D5B] bg-white p-4 text-left hover:bg-blue-50 cursor-pointer"
            >
              <p className="text-sm font-bold text-[#0B2D5B]">
                Walang sapat na kakayahang pinansyal upang bayaran ang pananagutan sa buwis
                (Financial Incapacity)
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Minimum Rate: 10%, 20%, o 40% depende sa kategorya sa Sec. 4
              </p>
            </button>
          </div>
        </section>
      )}

      {/* Preliminary Assessment Report Panel */}
      <section className="rounded-xl border border-[#0B2D5B] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <Scale className="mt-1 h-6 w-6 shrink-0 text-[#0B2D5B]" />
            <div>
              <p className="text-xs font-bold tracking-wide text-slate-500">
                PAUNANG RESULTA NG IYONG PAGSUSURI
              </p>
              <h3 className="font-display text-2xl text-[#0B2D5B]">{determination.headline}</h3>
              <p className="mt-1 text-xs font-semibold text-slate-700">
                {determination.specificCategoryLabel}
              </p>
            </div>
          </div>
          {determination.applicableRatePercent !== null && (
            <div className="rounded-lg bg-slate-100 px-4 py-2 text-right">
              <p className="text-[11px] text-slate-600">Applicable Minimum Rate</p>
              <p className="font-mono text-2xl font-bold text-[#0B2D5B] tabular-nums">
                {determination.applicableRatePercent}%
              </p>
            </div>
          )}
        </div>

        {/* Supporting Facts, Missing Evidence, Unmet Conditions */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {determination.supportingFacts.length > 0 && (
            <div className="rounded-lg bg-slate-50 p-4 space-y-2">
              <p className="text-xs font-bold text-slate-900">Mga Impormasyong Sumusuporta:</p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {determination.supportingFacts.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {(determination.missingEvidence.length > 0 ||
            determination.unmetOrUnverifiedConditions.length > 0) && (
            <div className="rounded-lg bg-amber-50 p-4 space-y-2">
              <p className="text-xs font-bold text-amber-900">
                Kulang na Ebidensiya / Kundisyong Kailangang Beripikahin:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {determination.missingEvidence.map((m, i) => (
                  <li key={`m_${i}`}>{m}</li>
                ))}
                {determination.unmetOrUnverifiedConditions.map((u, i) => (
                  <li key={`u_${i}`}>{u}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {determination.restrictionFlags.length > 0 && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-1.5">
            <p className="text-xs font-bold text-amber-900">
              Mga Babala sa Financial-Incapacity Restrictions:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-800">
              {determination.restrictionFlags.map((flag, i) => (
                <li key={i}>{flag}</li>
              ))}
            </ul>
          </div>
        )}

        {determination.exclusionWarnings.length > 0 && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B91C1C]">
              <AlertTriangle className="h-4 w-4" />
              Babala sa Posibleng Eksepsiyon:
            </div>
            <ul className="list-disc pl-4 space-y-1 text-xs text-red-900">
              {determination.exclusionWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Clickable Legal Basis Traceability */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-900">
            Batayang Legal (I-click upang makita ang detalye ng probisyon):
          </p>
          <div className="flex flex-wrap gap-2">
            {determination.citations.map((cit) => {
              const isOpen = expandedCitation === `${cit.issuance}_${cit.section}`;
              return (
                <button
                  key={`${cit.issuance}_${cit.section}`}
                  type="button"
                  onClick={() =>
                    setExpandedCitation(isOpen ? null : `${cit.issuance}_${cit.section}`)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    isOpen
                      ? 'border-[#0B2D5B] bg-[#0B2D5B] text-white'
                      : 'border-slate-300 bg-slate-50 text-[#0B2D5B] hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {cit.issuance} ({cit.section})
                </button>
              );
            })}
          </div>

          {expandedCitation && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
              {determination.citations
                .filter((c) => `${c.issuance}_${c.section}` === expandedCitation)
                .map((cit) => (
                  <div key={cit.section} className="space-y-1">
                    <p className="font-bold text-[#0B2D5B]">
                      {cit.issuance} — {cit.title}
                    </p>
                    <p className="text-slate-700 leading-relaxed">{cit.summaryFil}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                      <span>Huling Beripikasyon: {cit.lastVerified}</span>
                      <a
                        href={cit.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0B2D5B] hover:underline"
                      >
                        Opisyal na Sanggunian ng BIR
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Mandatory Disclaimer */}
        <p className="border-t border-slate-200 pt-3 text-xs font-medium text-slate-600">
          “Ang resulta ay paunang gabay lamang. Ang pinal na pagtanggap at pag-apruba ng aplikasyon
          ay nakasalalay sa pagsusuri at pagpapasya ng Bureau of Internal Revenue.”
        </p>
      </section>
    </div>
  );
};
