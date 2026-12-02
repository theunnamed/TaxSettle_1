import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  FileDown,
  LogOut,
  Plus,
  Save,
  Shield,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  BusinessOrganization,
  BusinessSector,
  SavedAssessmentDocument,
  TaxpayerType,
  UserProfileRecord,
} from '../types/taxsettle';
import {
  BUSINESS_ORGANIZATIONS,
  BUSINESS_SECTORS,
  TAXPAYER_TYPES,
} from '../data/legalDatabase';

interface DashboardViewProps {
  user: User;
  profile: UserProfileRecord | null;
  assessments: SavedAssessmentDocument[];
  loading: boolean;
  isAdmin: boolean;
  onSaveProfile: (updates: Partial<UserProfileRecord>) => Promise<void>;
  onStartNewAssessment: () => void;
  onResumeAssessment: (record: SavedAssessmentDocument) => void;
  onOpenChecklist: (record: SavedAssessmentDocument) => void;
  onDeleteAssessment: (assessmentId: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onOpenAdminUpdates: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  profile,
  assessments,
  loading,
  isAdmin,
  onSaveProfile,
  onStartNewAssessment,
  onResumeAssessment,
  onOpenChecklist,
  onDeleteAssessment,
  onLogout,
  onOpenAdminUpdates,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || user.displayName || '');
  const [businessName, setBusinessName] = useState(profile?.registeredBusinessName || '');
  const [tradeName, setTradeName] = useState(profile?.tradeName || '');
  const [tin, setTin] = useState(profile?.tin || '');
  const [rdoNumber, setRdoNumber] = useState(profile?.rdoNumber || '059');
  const [businessAddress, setBusinessAddress] = useState(profile?.businessAddress || '');
  const [businessSector, setBusinessSector] = useState<BusinessSector | ''>(
    (profile?.businessSector as BusinessSector) || ''
  );
  const [taxpayerType, setTaxpayerType] = useState<TaxpayerType | ''>(
    (profile?.taxpayerType as TaxpayerType) || ''
  );
  const [businessOrganization, setBusinessOrganization] = useState<BusinessOrganization | ''>(
    (profile?.businessOrganization as BusinessOrganization) || ''
  );
  const [contactNumber, setContactNumber] = useState(profile?.contactNumber || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      await onSaveProfile({
        displayName: displayName.trim() || user.email || 'Aplikante',
        registeredBusinessName: businessName.trim(),
        tradeName: tradeName.trim(),
        tin: tin.trim(),
        rdoNumber: rdoNumber.trim(),
        businessAddress: businessAddress.trim(),
        businessSector,
        taxpayerType,
        businessOrganization,
        contactNumber: contactNumber.trim(),
      });
      setProfileSavedMsg('Matagumpay na nai-save ang iyong personal at business profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const formatPeso = (val: number) =>
    `PHP ${Number(val || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      {/* Top Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Account Dashboard · {user.email}
          </p>
          <h1 className="font-display text-3xl text-[#0B2D5B]">
            Kasaysayan ng Pagsusuri at Profile ng Aplikante
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminUpdates}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer min-h-[40px]"
            >
              <Shield className="h-4 w-4" />
              Legal Update Management
            </button>
          )}
          <button
            type="button"
            onClick={onStartNewAssessment}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#133C73] cursor-pointer min-h-[40px]"
          >
            <Plus className="h-4 w-4" />
            Gumawa ng Bagong Pagsusuri
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer min-h-[40px]"
          >
            <LogOut className="h-4 w-4" />
            Mag-logout
          </button>
        </div>
      </div>

      {/* Main Grid: Assessments List + Profile Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Saved Assessments & History */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#0B2D5B]">
              Mga Nakaraang Pagsusuri at Checklist
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              Kabuuang Rekord: {assessments.length}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : assessments.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
              <p className="text-base font-bold text-slate-800">
                Wala ka pang nai-save na pagsusuri.
              </p>
              <p className="text-sm text-slate-600">
                Simulan ang iyong unang paunang pagsusuri upang makakuha ng resulta, kalkulasyon ng
                compromise amount, at personalized na trifold PDF checklist.
              </p>
              <button
                type="button"
                onClick={onStartNewAssessment}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133C73] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Simulan ang Unang Pagsusuri
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {assessments.map((item) => {
                const isComplete = item.status === 'completed';
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-[#0B2D5B]">
                            {item.referenceNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Bersyon {item.checklistVersion}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isComplete ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {isComplete ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {isComplete ? 'Kumpleto' : `Hakbang ${item.currentStep} ng 6`}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-slate-900">
                          {item.businessName || item.applicantName || 'Walang Pangalan ng Negosyo'}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {item.taxpayerType || 'Hindi tinukoy'} ·{' '}
                          {item.businessSector || 'Walang sektor'}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-slate-500">Minimum Compromise Offer</p>
                        <p className="font-mono text-base font-bold text-[#0B2D5B] tabular-nums">
                          {formatPeso(item.totalCompromiseAmount)}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                          Basic Tax: {formatPeso(item.totalBasicTax)}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Legal na Batayan:</strong>{' '}
                        {item.selectedGroundLabel || 'Hindi pa natutukoy'}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        Mga Pag-download: {item.downloadCount || 0}
                        {item.lastDownloadedAt
                          ? ` (Huli: ${new Date(item.lastDownloadedAt).toLocaleDateString('fil-PH')})`
                          : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onResumeAssessment(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2D5B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133C73] cursor-pointer"
                        >
                          {isComplete ? 'Tingnan / I-edit' : 'Ipagpatuloy ang Pagsusuri'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenChecklist(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          Buksan ang Trifold Checklist
                        </button>
                      </div>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-red-700 font-medium">Burahin?</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteAssessment(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                          >
                            Oo, Burahin
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Kanselahin
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Tanggalin
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Personal & Business Profile Management */}
        <section className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <UserIcon className="h-5 w-5 text-[#0B2D5B]" />
              <h2 className="font-display text-xl text-[#0B2D5B]">
                Personal at Business Profile
              </h2>
            </div>

            {profileSavedMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                {profileSavedMsg}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Buong Pangalan ng Aplikante
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Rehistradong Pangalan ng Negosyo
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Hal. Dela Cruz Trading Corp."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Trade Name</label>
                  <input
                    type="text"
                    value={tradeName}
                    onChange={(e) => setTradeName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">TIN</label>
                  <input
                    type="text"
                    value={tin}
                    onChange={(e) => setTin(e.target.value)}
                    placeholder="000-000-000-000"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">RDO Number</label>
                  <input
                    type="text"
                    value={rdoNumber}
                    onChange={(e) => setRdoNumber(e.target.value)}
                    placeholder="059"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Contact Number</label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="09XX-XXX-XXXX"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Sektor ng Negosyo
                </label>
                <select
                  value={businessSector}
                  onChange={(e) => setBusinessSector(e.target.value as BusinessSector)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">-- Pumili ng Sektor --</option>
                  {BUSINESS_SECTORS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Uri ng Nagbabayad ng Buwis
                  </label>
                  <select
                    value={taxpayerType}
                    onChange={(e) => setTaxpayerType(e.target.value as TaxpayerType)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Pumili --</option>
                    {TAXPAYER_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Organisasyon ng Negosyo
                  </label>
                  <select
                    value={businessOrganization}
                    onChange={(e) => setBusinessOrganization(e.target.value as BusinessOrganization)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Pumili --</option>
                    {BUSINESS_ORGANIZATIONS.map((org) => (
                      <option key={org} value={org}>
                        {org}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Rehistradong Address
                </label>
                <input
                  type="text"
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  placeholder="Barangay, Lungsod, Lalawigan"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#133C73] disabled:opacity-60 cursor-pointer min-h-[44px]"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Nagsa-save...' : 'I-save ang Profile'}
              </button>
            </form>

            <p className="text-[11px] leading-relaxed text-slate-500 border-t border-slate-100 pt-3">
              Alinsunod sa Data Privacy Act of 2012 (RA No. 10173), ang iyong impormasyon ay
              eksklusibong naka-lock sa iyong account at hindi ipinapadala sa BIR nang walang iyong
              pahintulot. Hindi kami humihingi ng bank account passwords.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};
