import React from 'react';
import { AlertTriangle, Calculator, CreditCard, Info } from 'lucide-react';
import {
  AssessmentStatePayload,
  DeterminationResult,
  TaxAssessmentItem,
} from '../../types/taxsettle';
import { FINANCIAL_INCAPACITY_CATEGORIES } from '../../data/legalDatabase';
import { calculateTaxCompromise } from '../../utils/legalEngine';

interface Step4CalculatorProps {
  state: AssessmentStatePayload;
  determination: DeterminationResult;
  onChange: (updater: (prev: AssessmentStatePayload) => AssessmentStatePayload) => void;
}

export const Step4Calculator: React.FC<Step4CalculatorProps> = ({
  state,
  determination,
  onChange,
}) => {
  const updateRecord = (id: string, patch: Partial<TaxAssessmentItem>) => {
    onChange((prev) => ({
      ...prev,
      taxRecords: prev.taxRecords.map((rec) => (rec.id === id ? { ...rec, ...patch } : rec)),
    }));
  };

  const formatPeso = (val: number) =>
    `PHP ${Number(val || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const totals = state.taxRecords.reduce(
    (acc, rec) => {
      const calc = calculateTaxCompromise(rec, determination);
      return {
        basic: acc.basic + (Number(rec.basicAssessedTax) || 0),
        increments: acc.increments + (Number(rec.surchargesAndInterest) || 0),
        compromise: acc.compromise + calc.computedAmount,
      };
    },
    { basic: 0, increments: 0, compromise: 0 }
  );

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-[#0B2D5B]" />
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            4. Pagkuwenta ng Minimum Compromise Amount (RR No. 30-2002, Section 4)
          </h2>
        </div>
        <p className="text-sm text-slate-600">
          Kinakalkula nang hiwalay ang bawat uri ng buwis at panahon ng assessment. Ilagay lamang
          ang eksaktong halaga mula sa iyong Assessment Notice (FAN/FDDA).
        </p>
      </section>

      {/* Formula & Legal Basis Card */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
          <p className="text-xs font-bold text-[#0B2D5B]">Pormula ng Pagkuwenta</p>
          <p className="rounded-lg bg-white border border-slate-200 px-3 py-2 font-mono text-xs font-semibold text-slate-900">
            Minimum Compromise Amount = Basic Assessed Tax × Applicable Minimum Rate
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Mahalagang Paalala:</strong> Huwag isama ang surcharge, interest, at compromise
            penalty sa Basic Assessed Tax, maliban kung ang assessment ay binubuo lamang ng mga
            increments.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
          <p className="text-xs font-bold text-[#0B2D5B]">Aktibong Batayan at Porsiyento</p>
          <p className="text-sm font-bold text-slate-900">{determination.selectedGroundLabel}</p>
          <p className="text-xs text-slate-700">{determination.specificCategoryLabel}</p>
          {determination.selectedGround === 'doubtful_validity' && (
            <p className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
              <strong>Paalala sa Doubtful Validity (40%):</strong> Kung nais humiling ng halagang
              mas mababa sa 40%, kailangan ng nakasulat na paliwanag (written justification) at
              espesyal na pag-apruba ng National Evaluation Board (NEB) sa ilalim ng RR No. 30-2002
              at RR No. 8-2004.
            </p>
          )}
        </div>
      </div>

      {/* Per-Tax-Type Assessment Calculators */}
      <div className="space-y-5">
        {state.taxRecords.map((rec, idx) => {
          const calc = calculateTaxCompromise(rec, determination);
          const periodSummary = rec.periodStart
            ? `${rec.periodKind}: ${rec.periodStart}${rec.periodEnd ? ` – ${rec.periodEnd}` : ''} (${rec.assessmentYear || 'Walang Taon'})`
            : 'Hindi pa tinukoy ang panahon';

          return (
            <div
              key={rec.id}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Assessment #{idx + 1} · {periodSummary}
                  </p>
                  <h3 className="text-base font-bold text-[#0B2D5B]">
                    {rec.taxType || 'Hindi pa napipili ang Uri ng Buwis'}
                  </h3>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rec.isIncrementsOnly}
                    onChange={(e) =>
                      updateRecord(rec.id, { isIncrementsOnly: e.target.checked })
                    }
                  />
                  Binubuo lamang ng increments (surcharge/interest only)
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Basic Assessed Tax (PHP) {!rec.isIncrementsOnly ? '*' : '(Opsyonal)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={rec.basicAssessedTax || ''}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      updateRecord(rec.id, { basicAssessedTax: val });
                    }}
                    placeholder="0.00"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Surcharges, Interest &amp; Penalties (PHP) {rec.isIncrementsOnly ? '*' : ''}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={rec.surchargesAndInterest || ''}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      updateRecord(rec.id, { surchargesAndInterest: val });
                    }}
                    placeholder="0.00"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Hiwalay sa Basic Tax maliban kung increments-only.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Applicable Rate (%)
                  </label>
                  <select
                    value={
                      rec.customRatePercent !== null && rec.customRatePercent !== undefined
                        ? String(rec.customRatePercent)
                        : ''
                    }
                    onChange={(e) =>
                      updateRecord(rec.id, {
                        customRatePercent: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                  >
                    <option value="">
                      Awtomatikong Rate ({calc.defaultRate}%)
                    </option>
                    <option value="10">10% (Financial Incapacity - Sec. 4)</option>
                    <option value="20">20% (Dissolved / Non-op &lt;3 yrs / Insolvent)</option>
                    <option value="40">40% (Doubtful Validity / Capital Impairment &gt;=50%)</option>
                  </select>
                </div>
              </div>

              {calc.rateMismatchWarning && (
                <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
                  <span>
                    <strong>Babala sa Rate Mismatch:</strong> Ang piniling {calc.activeRate}% ay mas
                    mababa kaysa sa prescribed minimum rate ({determination.applicableRatePercent}%)
                    para sa iyong kategorya. Kailangan nito ng espesyal na written justification at
                    pag-apruba ng National Evaluation Board (NEB).
                  </span>
                </div>
              )}

              {/* Computed Result Strip */}
              <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 border border-slate-200 p-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-slate-500">Base ng Pagkuwenta</p>
                  <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {formatPeso(calc.computationBase)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Applicable Rate</p>
                  <p className="font-mono text-sm font-bold text-[#0B2D5B] tabular-nums">
                    {calc.activeRate}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Minimum Compromise Amount</p>
                  <p className="font-mono text-base font-bold text-[#0B2D5B] tabular-nums">
                    {formatPeso(calc.computedAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Natitira vs. Basic Tax</p>
                  <p className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
                    {formatPeso(calc.remainingVsBasic)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  Total Outstanding (Basic + Increments):{' '}
                  <strong className="font-mono text-slate-700 tabular-nums">
                    {formatPeso(calc.totalOutstandingWithIncrements)}
                  </strong>
                </span>
                <span>Sanggunian: RR No. 30-2002, Section 4; RR No. 9-2013</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grand Summary */}
      <div className="rounded-xl border border-[#0B2D5B] bg-[#0B2D5B] p-6 text-white">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-blue-200">Kabuuang Basic Assessed Tax</p>
            <p className="font-mono text-xl font-bold tabular-nums">{formatPeso(totals.basic)}</p>
          </div>
          <div>
            <p className="text-xs text-blue-200">Kabuuang Surcharges at Interest (Hiwalay)</p>
            <p className="font-mono text-xl font-bold tabular-nums">
              {formatPeso(totals.increments)}
            </p>
          </div>
          <div>
            <p className="text-xs text-amber-300">Kabuuang Minimum Compromise Offer</p>
            <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {formatPeso(totals.compromise)}
            </p>
          </div>
        </div>
      </div>

      {/* RR No. 9-2013 Mandatory Payment Reminder */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-2">
        <div className="flex items-start gap-3">
          <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
          <div className="space-y-1.5">
            <h3 className="font-display text-lg text-[#B91C1C]">
              Mahalagang Paalala sa Pagbabayad (RR No. 9-2013)
            </h3>
            <p className="text-xs leading-relaxed text-slate-800">
              Sa ilalim ng <strong>Revenue Regulations No. 9-2013</strong>, ang buong halagang
              iniaalok sa compromise settlement ay dapat <strong>bayaran agad sa oras ng pagsusumite
              (upon filing)</strong> ng aplikasyon. Hindi ipoproseso ng BIR ang aplikasyon kung
              walang buong bayad ng iniaalok na halaga.
            </p>
            <p className="text-xs leading-relaxed text-slate-800">
              <strong>Kung hindi maaprubahan ang aplikasyon:</strong> Ang halagang ibinayad upon
              filing ay awtomatikong ibabawas mula sa iyong kabuuang natitirang pananagutan sa buwis.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4 Reference Table */}
      <details className="rounded-xl border border-slate-200 bg-white p-5">
        <summary className="flex items-center gap-2 text-xs font-bold text-[#0B2D5B] cursor-pointer">
          <Info className="h-4 w-4" />
          Tingnan ang Talaan ng mga Minimum Rates sa ilalim ng Section 4, RR No. 30-2002
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-4 font-bold">Kalagayan (Legal Category)</th>
                <th className="py-2 text-right font-bold">Minimum na Porsiyento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="bg-blue-50/40">
                <td className="py-2 pr-4 font-semibold text-slate-900">
                  Doubtful Validity of the Assessment (Section 4.2)
                </td>
                <td className="py-2 text-right font-mono font-bold tabular-nums">40%</td>
              </tr>
              {FINANCIAL_INCAPACITY_CATEGORIES.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-2 pr-4 text-slate-700">{cat.label}</td>
                  <td className="py-2 text-right font-mono font-bold tabular-nums">
                    {cat.ratePercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};
