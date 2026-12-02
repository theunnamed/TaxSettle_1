import React from 'react';
import { AlertCircle, Building2, Plus, Trash2 } from 'lucide-react';
import {
  AssessmentStatePayload,
  BusinessOrganization,
  BusinessProfileData,
  BusinessSector,
  CoveredTaxType,
  OperationStatus,
  PeriodKind,
  TaxAssessmentItem,
  TaxpayerType,
} from '../../types/taxsettle';
import {
  BUSINESS_ORGANIZATIONS,
  BUSINESS_SECTORS,
  COVERED_TAX_TYPES,
  OPERATION_STATUSES,
  TAXPAYER_TYPES,
} from '../../data/legalDatabase';

interface Step2ProfilingProps {
  state: AssessmentStatePayload;
  onChange: (updater: (prev: AssessmentStatePayload) => AssessmentStatePayload) => void;
}

const MONTHS = [
  { val: '01', label: '01 - Enero' },
  { val: '02', label: '02 - Pebrero' },
  { val: '03', label: '03 - Marso' },
  { val: '04', label: '04 - Abril' },
  { val: '05', label: '05 - Mayo' },
  { val: '06', label: '06 - Hunyo' },
  { val: '07', label: '07 - Hulyo' },
  { val: '08', label: '08 - Agosto' },
  { val: '09', label: '09 - Setyembre' },
  { val: '10', label: '10 - Oktubre' },
  { val: '11', label: '11 - Nobyembre' },
  { val: '12', label: '12 - Disyembre' },
];

const QUARTERS = [
  { val: 'Q1', label: 'Q1 (Enero – Marso)' },
  { val: 'Q2', label: 'Q2 (Abril – Hunyo)' },
  { val: 'Q3', label: 'Q3 (Hulyo – Setyembre)' },
  { val: 'Q4', label: 'Q4 (Oktubre – Disyembre)' },
];

const YEARS = Array.from({ length: 16 }, (_, idx) => String(2026 - idx));

export const Step2Profiling: React.FC<Step2ProfilingProps> = ({ state, onChange }) => {
  const bp = state.businessProfile;

  const updateProfile = <K extends keyof BusinessProfileData>(
    key: K,
    value: BusinessProfileData[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      businessProfile: {
        ...prev.businessProfile,
        [key]: value,
      },
    }));
  };

  const updateTaxRecord = (id: string, patch: Partial<TaxAssessmentItem>) => {
    onChange((prev) => ({
      ...prev,
      taxRecords: prev.taxRecords.map((rec) => (rec.id === id ? { ...rec, ...patch } : rec)),
    }));
  };

  const addTaxRecord = () => {
    const newId = `tax_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    onChange((prev) => ({
      ...prev,
      taxRecords: [
        ...prev.taxRecords,
        {
          id: newId,
          taxType: '',
          periodKind: '',
          periodStart: '',
          periodEnd: '',
          assessmentYear: '',
          assessmentNumber: '',
          isIncrementsOnly: false,
          basicAssessedTax: 0,
          surchargesAndInterest: 0,
          withholdingExceptionClaimed: false,
          withholdingLegalBasis: '',
          customRatePercent: null,
        },
      ],
    }));
  };

  const removeTaxRecord = (id: string) => {
    onChange((prev) => ({
      ...prev,
      taxRecords: prev.taxRecords.filter((rec) => rec.id !== id),
    }));
  };

  const getStartOptions = (kind: PeriodKind | '') => {
    if (kind === 'Taon') return YEARS.map((y) => ({ val: y, label: y }));
    if (kind === 'Quarter') return QUARTERS;
    if (kind === 'Buwan') return MONTHS;
    if (kind === 'Iba pa') {
      return [
        { val: 'Unang Bahagi ng Panahon', label: 'Unang Bahagi ng Panahon' },
        { val: 'Ikalawang Bahagi ng Panahon', label: 'Ikalawang Bahagi ng Panahon' },
        { val: 'Isahang Transaksiyon (One-Time)', label: 'Isahang Transaksiyon (One-Time)' },
      ];
    }
    return [];
  };

  const getEndOptions = (kind: PeriodKind | '', startVal: string) => {
    const all = getStartOptions(kind);
    if (!startVal || kind === 'Iba pa') return all;
    if (kind === 'Taon') {
      return all.filter((opt) => Number(opt.val) >= Number(startVal));
    }
    if (kind === 'Quarter') {
      const startIndex = QUARTERS.findIndex((q) => q.val === startVal);
      return QUARTERS.filter((_, idx) => idx >= startIndex);
    }
    if (kind === 'Buwan') {
      const startIndex = MONTHS.findIndex((m) => m.val === startVal);
      return MONTHS.filter((_, idx) => idx >= startIndex);
    }
    return all;
  };

  const showInactivityFollowUp =
    bp.operationStatus !== '' && bp.operationStatus !== 'Aktibong Nagnenegosyo';

  return (
    <div className="space-y-8">
      {/* Section A-D: Classification Dropdowns */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-[#0B2D5B]" />
          <h2 className="font-display text-2xl text-[#0B2D5B]">
            2. Impormasyon ng Negosyo at Nagbabayad ng Buwis
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              A. Sektor ng Negosyo (Business Sector) *
            </label>
            <select
              value={bp.businessSector}
              onChange={(e) => updateProfile('businessSector', e.target.value as BusinessSector)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Pumili ng Sektor --</option>
              {BUSINESS_SECTORS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          {bp.businessSector === 'Iba pang Industriya' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Tukuyin ang Industriya *
              </label>
              <input
                type="text"
                value={bp.otherSectorSpecify}
                onChange={(e) => updateProfile('otherSectorSpecify', e.target.value)}
                placeholder="Hal. Mining, Telecommunications, atbp."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              B. Uri ng Nagbabayad ng Buwis (Taxpayer Classification) *
            </label>
            <select
              value={bp.taxpayerType}
              onChange={(e) => updateProfile('taxpayerType', e.target.value as TaxpayerType)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Pumili ng Uri --</option>
              {TAXPAYER_TYPES.map((tp) => (
                <option key={tp} value={tp}>
                  {tp}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              C. Organisasyon ng Negosyo (Business Organization) *
            </label>
            <select
              value={bp.businessOrganization}
              onChange={(e) =>
                updateProfile('businessOrganization', e.target.value as BusinessOrganization)
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Pumili ng Organisasyon --</option>
              {BUSINESS_ORGANIZATIONS.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              D. Estado ng Operasyon ng Negosyo (Operation Status) *
            </label>
            <select
              value={bp.operationStatus}
              onChange={(e) => updateProfile('operationStatus', e.target.value as OperationStatus)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Pumili ng Estado --</option>
              {OPERATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {showInactivityFollowUp && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Kailan tumigil o nasuspinde ang operasyon? *
              </label>
              <input
                type="date"
                value={bp.dateOperationsCeased}
                onChange={(e) => updateProfile('dateOperationsCeased', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800">
                Gaano katagal nang hindi nag-o-operate? *
              </label>
              <select
                value={bp.inactivityDurationYears}
                onChange={(e) => updateProfile('inactivityDurationYears', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pumili ng tagal --</option>
                <option value="less_than_3_years">Wala pang tatlong (3) taon (20% rate rule)</option>
                <option value="3_years_or_more">
                  Tatlong (3) taon o higit pa (10% rate rule)
                </option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Section E: Registration & Location */}
      <section className="space-y-4 border-t border-slate-200 pt-6">
        <h3 className="font-display text-xl text-[#0B2D5B]">
          E. Detalye ng Pagpaparehistro at Lokasyon
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Buong Pangalan ng Aplikante *
            </label>
            <input
              type="text"
              value={bp.applicantName}
              onChange={(e) => updateProfile('applicantName', e.target.value)}
              placeholder="Pangalan ng may-ari / kinatawan"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Registered Business Name *
            </label>
            <input
              type="text"
              value={bp.registeredBusinessName}
              onChange={(e) => updateProfile('registeredBusinessName', e.target.value)}
              placeholder="Opisyal na pangalan sa BIR COR"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Trade Name (kung naaangkop)
            </label>
            <input
              type="text"
              value={bp.tradeName}
              onChange={(e) => updateProfile('tradeName', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">TIN *</label>
            <input
              type="text"
              value={bp.tin}
              onChange={(e) => updateProfile('tin', e.target.value)}
              placeholder="000-000-000-000"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">RDO Number *</label>
            <input
              type="text"
              value={bp.rdoNumber}
              onChange={(e) => updateProfile('rdoNumber', e.target.value)}
              placeholder="Hal. 059"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Estado ng Rehistro sa BIR
            </label>
            <select
              value={bp.registrationStatus}
              onChange={(e) =>
                updateProfile(
                  'registrationStatus',
                  e.target.value as BusinessProfileData['registrationStatus']
                )
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Pumili --</option>
              <option value="Aktibo">Aktibo</option>
              <option value="Suspendido / Pansamantalang Sarado">
                Suspendido / Pansamantalang Sarado
              </option>
              <option value="Kanselado / Sarado">Kanselado / Sarado</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Rehistradong Address *
            </label>
            <input
              type="text"
              value={bp.registeredAddress}
              onChange={(e) => updateProfile('registeredAddress', e.target.value)}
              placeholder="Numero ng Kalye, Barangay, Lungsod, Lalawigan"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Bilang ng Branches</label>
            <select
              value={bp.numberOfBranches}
              onChange={(e) => updateProfile('numberOfBranches', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Pumili --</option>
              <option value="0 (Head Office lamang)">0 (Head Office lamang)</option>
              <option value="1 hanggang 3">1 hanggang 3</option>
              <option value="4 hanggang 10">4 hanggang 10</option>
              <option value="Higit sa 10">Higit sa 10</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Petsa ng Pagpaparehistro sa BIR
            </label>
            <input
              type="date"
              value={bp.dateOfRegistration}
              onChange={(e) => updateProfile('dateOfRegistration', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Petsa ng Pagsisimula ng Operasyon
            </label>
            <input
              type="date"
              value={bp.dateOperationsCommenced}
              onChange={(e) => updateProfile('dateOperationsCommenced', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Contact Number at Email
            </label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input
                type="text"
                value={bp.contactNumber}
                onChange={(e) => updateProfile('contactNumber', e.target.value)}
                placeholder="09XX-XXX-XXXX"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="email"
                value={bp.email}
                onChange={(e) => updateProfile('email', e.target.value)}
                placeholder="email@domain.com"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sections F & G: Covered Tax Types & Dynamic Covered Assessment Periods */}
      <section className="space-y-4 border-t border-slate-200 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#0B2D5B]">
              F &amp; G. Mga Saklaw na Uri ng Buwis at Panahon ng Assessment
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Sa ilalim ng RR No. 30-2002, ang compromise rate ay kinakalkula bawat uri ng buwis at
              bawat panahon ng assessment. Magdagdag ng hiwalay na rekord kung maraming assessment.
            </p>
          </div>
          <button
            type="button"
            onClick={addTaxRecord}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2D5B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133C73] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Magdagdag ng Rekord ng Assessment
          </button>
        </div>

        <div className="space-y-4">
          {state.taxRecords.map((rec, index) => {
            const startOpts = getStartOptions(rec.periodKind);
            const endOpts = getEndOptions(rec.periodKind, rec.periodStart);
            const isWithholding = rec.taxType === 'Withholding Tax (May Espesyal na Restriksyon)';

            return (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <span className="text-sm font-bold text-[#0B2D5B]">
                    Assessment Record #{index + 1}
                  </span>
                  {state.taxRecords.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTaxRecord(rec.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Alisin
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Uri ng Buwis (Covered Tax Type) *
                    </label>
                    <select
                      value={rec.taxType}
                      onChange={(e) =>
                        updateTaxRecord(rec.id, {
                          taxType: e.target.value as CoveredTaxType,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">-- Pumili ng Uri ng Buwis --</option>
                      {COVERED_TAX_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.value}
                        </option>
                      ))}
                    </select>
                    {rec.taxType && (
                      <p className="mt-1 text-[11px] text-slate-600">
                        {COVERED_TAX_TYPES.find((t) => t.value === rec.taxType)?.note}
                      </p>
                    )}
                  </div>

                  {rec.taxType === 'Iba pang Internal Revenue Tax na Saklaw ng Regulasyon' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Tukuyin ang Internal Revenue Tax *
                      </label>
                      <input
                        type="text"
                        value={rec.otherTaxSpecify || ''}
                        onChange={(e) =>
                          updateTaxRecord(rec.id, { otherTaxSpecify: e.target.value })
                        }
                        placeholder="Hal. Donor's Tax, Capital Gains Tax"
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Uri ng Panahon (Period Type) *
                    </label>
                    <select
                      value={rec.periodKind}
                      onChange={(e) =>
                        updateTaxRecord(rec.id, {
                          periodKind: e.target.value as PeriodKind,
                          periodStart: '',
                          periodEnd: '',
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">-- Pumili ng Uri ng Panahon --</option>
                      <option value="Taon">Taon</option>
                      <option value="Quarter">Quarter</option>
                      <option value="Buwan">Buwan</option>
                      <option value="Iba pa">Iba pa</option>
                    </select>
                  </div>
                </div>

                {/* Dynamic Period Dropdowns */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Simula ng Panahon *
                    </label>
                    <select
                      disabled={!rec.periodKind}
                      value={rec.periodStart}
                      onChange={(e) =>
                        updateTaxRecord(rec.id, {
                          periodStart: e.target.value,
                          periodEnd: '',
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                    >
                      <option value="">-- Pumili ng Simula --</option>
                      {startOpts.map((opt) => (
                        <option key={opt.val} value={opt.val}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Katapusan ng Panahon *
                    </label>
                    <select
                      disabled={!rec.periodStart}
                      value={rec.periodEnd}
                      onChange={(e) => updateTaxRecord(rec.id, { periodEnd: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                    >
                      <option value="">-- Pumili ng Katapusan --</option>
                      {endOpts.map((opt) => (
                        <option key={opt.val} value={opt.val}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Taon ng Assessment *
                    </label>
                    <select
                      value={rec.assessmentYear}
                      onChange={(e) =>
                        updateTaxRecord(rec.id, { assessmentYear: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">-- Pumili ng Taon --</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Bilang ng Assessment *
                    </label>
                    <select
                      value={rec.assessmentNumber}
                      onChange={(e) =>
                        updateTaxRecord(rec.id, { assessmentNumber: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">-- Pumili --</option>
                      <option value="Unang Assessment (1st)">Unang Assessment (1st)</option>
                      <option value="Pangalawang Assessment (2nd)">
                        Pangalawang Assessment (2nd)
                      </option>
                      <option value="Ikatlo o Kasunod (3rd+)">Ikatlo o Kasunod (3rd+)</option>
                      <option value="Hindi Tiyak">Hindi Tiyak</option>
                    </select>
                  </div>
                </div>

                {isWithholding && (
                  <div className="rounded-lg border border-red-300 bg-red-50 p-4 space-y-2.5">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
                      <p className="text-xs font-bold text-[#B91C1C]">
                        Espesyal na Restriksyon: Withholding Tax (RR No. 30-2002, Sec. 2)
                      </p>
                    </div>
                    <p className="text-xs text-slate-700">
                      Ang withholding tax ay HINDI karaniwang sakop ng compromise settlement.
                      Kailangan mong patunayan ang tiyak na statutory exception kung saan may
                      makatwirang legal na pagdududa sa iyong obligasyong mag-withhold.
                    </p>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(rec.withholdingExceptionClaimed)}
                        onChange={(e) =>
                          updateTaxRecord(rec.id, {
                            withholdingExceptionClaimed: e.target.checked,
                          })
                        }
                      />
                      May makatwirang legal na batayan akong kumukuwestiyon sa obligasyong
                      mag-withhold.
                    </label>
                    {rec.withholdingExceptionClaimed && (
                      <input
                        type="text"
                        value={rec.withholdingLegalBasis || ''}
                        onChange={(e) =>
                          updateTaxRecord(rec.id, { withholdingLegalBasis: e.target.value })
                        }
                        placeholder="Isulat ang tiyak na probisyon ng batas o katotohanan... *"
                        className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs"
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
