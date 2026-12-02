import React, { Component, ErrorInfo, ReactNode, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  signOut,
  testFirestoreConnection,
} from './lib/firebase';
import {
  AppView,
  AssessmentStatePayload,
  LegalReferenceRecord,
  SavedAssessmentDocument,
  UserProfileRecord,
} from './types/taxsettle';
import { CHECKLIST_VERSION, LAST_LEGAL_VERIFICATION_DATE } from './data/legalDatabase';
import { calculateTaxCompromise, evaluateLegalGrounds } from './utils/legalEngine';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { DashboardView } from './components/DashboardView';
import { AssessmentWizard } from './components/assessment/AssessmentWizard';
import { BirFormsLibraryView } from './components/BirFormsLibraryView';
import { ContactRdoView } from './components/ContactRdoView';
import { FaqView } from './components/FaqView';
import { AdminLegalUpdatesView } from './components/AdminLegalUpdatesView';

const GUEST_STORAGE_KEY = 'taxsettle_guest_session_v1';

function createInitialAssessmentPayload(profile?: UserProfileRecord | null): AssessmentStatePayload {
  return {
    privacyConsentAccepted: false,
    privacyConsentTimestamp: '',
    screeningCircumstances: [],
    exclusionFollowUp: {
      involvesWithholdingTax: '',
      involvesFraud: '',
      criminalFiledInCourt: '',
      otherExcludedCase: '',
      withholdingLegalBasisNote: '',
    },
    businessProfile: {
      applicantName: profile?.displayName || '',
      contactNumber: profile?.contactNumber || '',
      email: profile?.email || '',
      businessSector: (profile?.businessSector as AssessmentStatePayload['businessProfile']['businessSector']) || '',
      otherSectorSpecify: '',
      taxpayerType: (profile?.taxpayerType as AssessmentStatePayload['businessProfile']['taxpayerType']) || '',
      businessOrganization:
        (profile?.businessOrganization as AssessmentStatePayload['businessProfile']['businessOrganization']) || '',
      operationStatus: '',
      dateOperationsCeased: '',
      inactivityDurationYears: '',
      registeredBusinessName: profile?.registeredBusinessName || '',
      tradeName: profile?.tradeName || '',
      tin: profile?.tin || '',
      registeredAddress: profile?.businessAddress || '',
      rdoNumber: profile?.rdoNumber || '',
      dateOfRegistration: '',
      dateOperationsCommenced: '',
      numberOfBranches: '',
      registrationStatus: '',
    },
    taxRecords: [
      {
        id: `tax_${Date.now()}`,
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
    selectedSituations: [],
    otherSituationText: '',
    doubtfulValidity: {
      receivedFanOrFdda: '',
      dateReceived: '',
      protestFiledOnTime: '',
      assessmentStatus: '',
      hasMathErrors: '',
      wronglyIncludedTransactions: '',
      omittedDeductionsOrPayments: '',
      reliedOnIncompleteRecords: '',
      hasDocumentaryEvidence: '',
      identifiedLegalOrFactualBasis: '',
      basisCategory: '',
      availableEvidence: [],
    },
    financialIncapacity: {
      approximateMonthlyIncomeRange: '',
      otherIncomeSources: '',
      cannotPayWithoutAffectingEssentials: '',
      incurredLosses: '',
      consecutiveLossYears: '',
      lossCause: '',
      salesDeclined: '',
      unableToMeetOperatingExpenses: '',
      capitalImpaired: '',
      capitalImpairmentPercent: '',
      isOperational: '',
      netWorth: {
        rawTotalAssets: 0,
        appraisalIncreaseFixedAssets: 0,
        prepaidExpensesAndDeferredCharges: 0,
        preOperatingExpenses: 0,
        rawTotalLiabilities: 0,
        deferredCredits: 0,
        payablesToStockholdersOrOwners: 0,
        hasAuditedFinancialStatements: '',
      },
      specialCategory: 'none',
      hasTccOnHandOrTransit: '',
      hasPendingRefundOrTaxCredit: '',
      hasEquityIncreaseProspect: '',
      willingBankSecrecyWaiver: '',
    },
    chosenDualGround: '',
    checklistConfirmed: false,
  };
}

function generateReferenceNumber(): string {
  const yr = new Date().getFullYear();
  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TS-${yr}-${code}`;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('TaxSettle Boundary Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl text-[#B91C1C]">
            May Teknikal na Problema sa Sistema
          </h1>
          <p className="text-sm text-slate-700">
            Paumanhin, may naganap na error habang pinoproseso ang iyong kahilingan. I-refresh ang
            pahina upang magpatuloy.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-[#0B2D5B] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            I-reload ang Pahina
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [assessments, setAssessments] = useState<SavedAssessmentDocument[]>([]);
  const [loadingAssessments, setLoadingAssessments] = useState(false);
  const [legalUpdates, setLegalUpdates] = useState<LegalReferenceRecord[]>([]);

  // Active assessment workspace state
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [activeReferenceNumber, setActiveReferenceNumber] = useState<string>(
    generateReferenceNumber()
  );
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [assessmentState, setAssessmentState] = useState<AssessmentStatePayload>(() =>
    createInitialAssessmentPayload()
  );

  const isAdmin = Boolean(
    user && user.emailVerified && user.email === 'ajianna.al@gmail.com'
  );

  // Startup Firestore connectivity check & Auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load verified legal updates from Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'legalReferences'),
      where('isVerified', '==', true)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as LegalReferenceRecord);
        setLegalUpdates(list);
      },
      () => {
        // Fallback silently to static database if rules/index not ready
      }
    );
    return () => unsub();
  }, []);

  // Load authenticated user's profile and assessments
  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      setAssessments([]);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    let cancelled = false;

    (async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileRecord);
        } else {
          const initialProfile: UserProfileRecord = {
            uid: user.uid,
            displayName: user.displayName || user.email || 'Aplikante',
            email: user.email || '',
            rdoNumber: '059',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userDocRef, initialProfile);
          if (!cancelled) setProfile(initialProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    })();

    setLoadingAssessments(true);
    const assessmentsPath = `users/${user.uid}/assessments`;
    const assessmentsQuery = query(
      collection(db, assessmentsPath),
      where('ownerId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubAssessments = onSnapshot(
      assessmentsQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => d.data() as SavedAssessmentDocument);
        setAssessments(rows);
        setLoadingAssessments(false);
      },
      (error) => {
        setLoadingAssessments(false);
        handleFirestoreError(error, OperationType.LIST, assessmentsPath);
      }
    );

    return () => {
      cancelled = true;
      unsubAssessments();
    };
  }, [authReady, user]);

  // Restore guest session if available
  useEffect(() => {
    if (!user) {
      try {
        const raw = sessionStorage.getItem(GUEST_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.state) {
            setActiveReferenceNumber(parsed.referenceNumber || generateReferenceNumber());
            setCurrentStep(parsed.currentStep || 1);
            setAssessmentState(parsed.state);
          }
        }
      } catch {
        // Ignore corrupted session storage
      }
    }
  }, [user]);

  const handleSaveProfile = async (updates: Partial<UserProfileRecord>) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userDocRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleStartNewAssessment = (authenticated: boolean) => {
    const newId = authenticated ? `assess_${Date.now()}` : null;
    const refNo = generateReferenceNumber();
    setActiveAssessmentId(newId);
    setActiveReferenceNumber(refNo);
    setCurrentStep(1);
    setAssessmentState(createInitialAssessmentPayload(authenticated ? profile : null));
    setView('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeAssessment = (record: SavedAssessmentDocument, jumpStep?: number) => {
    const resolvedStep = jumpStep ?? record.currentStep ?? 1;
    setActiveAssessmentId(record.id);
    setActiveReferenceNumber(record.referenceNumber);
    setCurrentStep(resolvedStep);
    setAssessmentState({
      ...record.payload,
      checklistConfirmed:
        record.payload.checklistConfirmed ??
        (record.currentStep >= 6 || record.status === 'completed' || resolvedStep >= 6),
    });
    setView('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveAssessmentProgress = async (completed: boolean) => {
    const det = evaluateLegalGrounds(assessmentState);
    const totalBasicTax = assessmentState.taxRecords.reduce(
      (s, r) => s + (Number(r.basicAssessedTax) || 0),
      0
    );
    const totalCompromiseAmount = assessmentState.taxRecords.reduce(
      (s, r) => s + calculateTaxCompromise(r, det).computedAmount,
      0
    );

    if (!user) {
      sessionStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({
          referenceNumber: activeReferenceNumber,
          currentStep,
          state: assessmentState,
        })
      );
      return;
    }

    const id = activeAssessmentId || `assess_${Date.now()}`;
    setActiveAssessmentId(id);
    const docPath = `users/${user.uid}/assessments/${id}`;
    const docRef = doc(db, docPath);

    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await updateDoc(docRef, {
          status: completed ? 'completed' : 'in_progress',
          currentStep,
          applicantName: (assessmentState.businessProfile.applicantName || '').slice(0, 160),
          businessName: (assessmentState.businessProfile.registeredBusinessName || '').slice(0, 200),
          businessSector: (assessmentState.businessProfile.businessSector || '').slice(0, 120),
          taxpayerType: (assessmentState.businessProfile.taxpayerType || '').slice(0, 80),
          selectedGroundLabel: det.selectedGroundLabel.slice(0, 120),
          outcomeCode: det.outcomeCode.slice(0, 64),
          totalBasicTax,
          totalCompromiseAmount,
          checklistVersion: CHECKLIST_VERSION,
          payload: assessmentState,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          id,
          ownerId: user.uid,
          referenceNumber: activeReferenceNumber,
          status: completed ? 'completed' : 'in_progress',
          currentStep,
          applicantName: (assessmentState.businessProfile.applicantName || '').slice(0, 160),
          businessName: (assessmentState.businessProfile.registeredBusinessName || '').slice(0, 200),
          businessSector: (assessmentState.businessProfile.businessSector || '').slice(0, 120),
          taxpayerType: (assessmentState.businessProfile.taxpayerType || '').slice(0, 80),
          selectedGroundLabel: det.selectedGroundLabel.slice(0, 120),
          outcomeCode: det.outcomeCode.slice(0, 64),
          totalBasicTax,
          totalCompromiseAmount,
          checklistVersion: CHECKLIST_VERSION,
          downloadCount: 0,
          payload: assessmentState,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const handleRecordDownload = async () => {
    if (!user || !activeAssessmentId) return;
    const docPath = `users/${user.uid}/assessments/${activeAssessmentId}`;
    const docRef = doc(db, docPath);
    try {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const currentCount = Number((snap.data() as SavedAssessmentDocument).downloadCount || 0);
        await updateDoc(docRef, {
          downloadCount: currentCount + 1,
          lastDownloadedAt: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await handleSaveAssessmentProgress(true);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  const handleDeleteAssessment = async (assessmentId: string) => {
    if (!user) return;
    const docPath = `users/${user.uid}/assessments/${assessmentId}`;
    try {
      await deleteDoc(doc(db, docPath));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  const handleSaveLegalReference = async (record: Omit<LegalReferenceRecord, 'updatedAt'>) => {
    const docPath = `legalReferences/${record.id}`;
    try {
      await setDoc(doc(db, docPath), {
        ...record,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const handleDeleteLegalReference = async (id: string) => {
    const docPath = `legalReferences/${id}`;
    try {
      await deleteDoc(doc(db, docPath));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setView('home');
  };

  return (
    <AppErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header
          currentView={view}
          onNavigate={(v) => {
            setView(v);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isAuthenticated={Boolean(user)}
          onStartAssessment={() => handleStartNewAssessment(Boolean(user))}
        />

        <div className="flex-1">
          {view === 'home' && (
            <HomePage
              user={user}
              onStartGuestAssessment={() => handleStartNewAssessment(false)}
              onGoToDashboard={() => setView('dashboard')}
              onStartAuthenticatedAssessment={() => handleStartNewAssessment(true)}
            />
          )}

          {view === 'dashboard' && user && (
            <DashboardView
              user={user}
              profile={profile}
              assessments={assessments}
              loading={loadingAssessments}
              isAdmin={isAdmin}
              onSaveProfile={handleSaveProfile}
              onStartNewAssessment={() => handleStartNewAssessment(true)}
              onResumeAssessment={(rec) => handleResumeAssessment(rec)}
              onOpenChecklist={(rec) => handleResumeAssessment(rec, 6)}
              onDeleteAssessment={handleDeleteAssessment}
              onLogout={handleLogout}
              onOpenAdminUpdates={() => setView('admin_updates')}
            />
          )}

          {view === 'assessment' && (
            <AssessmentWizard
              referenceNumber={activeReferenceNumber}
              currentStep={currentStep}
              state={assessmentState}
              isGuest={!user}
              onChangeState={(updater) => setAssessmentState(updater)}
              onChangeStep={(s) => setCurrentStep(s)}
              onSaveProgress={handleSaveAssessmentProgress}
              onRecordDownload={handleRecordDownload}
              onExitToDashboardOrHome={() => setView(user ? 'dashboard' : 'home')}
            />
          )}

          {view === 'forms' && <BirFormsLibraryView />}

          {view === 'contact' && <ContactRdoView onGoToForms={() => setView('forms')} />}

          {view === 'faq' && <FaqView />}

          {view === 'admin_updates' && user && isAdmin && (
            <AdminLegalUpdatesView
              adminEmail={user.email || ''}
              references={legalUpdates}
              onSaveReference={handleSaveLegalReference}
              onDeleteReference={handleDeleteLegalReference}
              onBackToDashboard={() => setView('dashboard')}
            />
          )}
        </div>

        <footer className="no-print border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
            <div>
              <strong className="text-[#0B2D5B]">TaxSettle</strong> · Pang-edukasyong Thesis
              Output (Hindi Opisyal na BIR Website) · Beripikado: {LAST_LEGAL_VERIFICATION_DATE}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setView('forms')}
                className="hover:text-[#0B2D5B] hover:underline cursor-pointer"
              >
                Mga BIR Form
              </button>
              <button
                type="button"
                onClick={() => setView('contact')}
                className="hover:text-[#0B2D5B] hover:underline cursor-pointer"
              >
                Makipag-ugnayan sa RDO 59
              </button>
              <button
                type="button"
                onClick={() => setView('faq')}
                className="hover:text-[#0B2D5B] hover:underline cursor-pointer"
              >
                FAQ
              </button>
            </div>
          </div>
        </footer>
      </div>
    </AppErrorBoundary>
  );
}
