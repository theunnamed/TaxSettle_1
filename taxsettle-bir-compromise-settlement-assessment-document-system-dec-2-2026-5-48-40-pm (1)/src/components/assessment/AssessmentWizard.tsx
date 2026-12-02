import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Lock, Save } from 'lucide-react';
import { AssessmentStatePayload } from '../../types/taxsettle';
import { evaluateLegalGrounds, generatePersonalizedChecklist } from '../../utils/legalEngine';
import {
  getHighestReachableStep,
  validatePhase,
  validateUpToStep,
} from '../../utils/phaseValidation';
import { Step1Screening } from './Step1Screening';
import { Step2Profiling } from './Step2Profiling';
import { Step3LegalGrounds } from './Step3LegalGrounds';
import { Step4Calculator } from './Step4Calculator';
import { Step5Checklist } from './Step5Checklist';
import { Step6Output } from './Step6Output';

interface AssessmentWizardProps {
  referenceNumber: string;
  currentStep: number;
  state: AssessmentStatePayload;
  isGuest: boolean;
  onChangeState: (updater: (prev: AssessmentStatePayload) => AssessmentStatePayload) => void;
  onChangeStep: (step: number) => void;
  onSaveProgress: (completed: boolean) => Promise<void>;
  onRecordDownload: () => Promise<void>;
  onExitToDashboardOrHome: () => void;
}

const STEP_LABELS = [
  '1. Paunang Pagsusuri',
  '2. Impormasyon ng Negosyo',
  '3. Pagsusuri ng Legal na Batayan',
  '4. Pagkuwenta ng Compromise Amount',
  '5. Pagbuo ng Checklist',
  '6. Pag-download at Mga Susunod na Hakbang',
];

export const AssessmentWizard: React.FC<AssessmentWizardProps> = ({
  referenceNumber,
  currentStep,
  state,
  isGuest,
  onChangeState,
  onChangeStep,
  onSaveProgress,
  onRecordDownload,
  onExitToDashboardOrHome,
}) => {
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const determination = useMemo(() => evaluateLegalGrounds(state), [state]);
  const checklist = useMemo(
    () => generatePersonalizedChecklist(state, determination),
    [state, determination]
  );

  const highestReachableStep = useMemo(
    () => getHighestReachableStep(state, determination),
    [state, determination]
  );

  const handleStateChange = (
    updater: (prev: AssessmentStatePayload) => AssessmentStatePayload
  ) => {
    if (validationError) {
      setValidationError(null);
    }
    onChangeState(updater);
  };

  const handleStepNavigation = (targetStep: number) => {
    if (targetStep === currentStep) return;

    // Users can always go back to review or edit earlier phases
    if (targetStep < currentStep) {
      setValidationError(null);
      onChangeStep(targetStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Moving forward requires all preceding phases to be completed
    const blocker = validateUpToStep(targetStep, state, determination);
    if (blocker) {
      setValidationError(blocker.result.errorMessage);
      return;
    }

    setValidationError(null);
    onChangeStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = async () => {
    setValidationError(null);
    const result = validatePhase(currentStep, state, determination);
    if (!result.valid) {
      setValidationError(result.errorMessage);
      return;
    }

    const nextStep = Math.min(6, currentStep + 1);
    onChangeStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setValidationError(null);
    if (currentStep > 1) {
      onChangeStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSave = async (markComplete: boolean) => {
    setSaving(true);
    setSaveToast(null);
    try {
      await onSaveProgress(markComplete);
      setSaveToast(
        isGuest
          ? 'Nai-save ang iyong progreso sa kasalukuyang browser session. I-download ang PDF o JSON bago umalis.'
          : 'Matagumpay na nai-save ang iyong pagsusuri sa iyong TaxSettle account.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadJsonSession = () => {
    const blob = new Blob(
      [JSON.stringify({ referenceNumber, currentStep, state, determination }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TaxSettle-Session-${referenceNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Guided Progress Bar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {isGuest ? 'Sesyon ng Bisita (Guest Mode)' : 'Nakarehistrong Sesyon'} ·{' '}
              <span className="font-mono font-semibold text-[#0B2D5B]">{referenceNumber}</span>
            </p>
            <p className="text-sm font-bold text-[#0B2D5B]">
              Hakbang {currentStep} ng 6 — {STEP_LABELS[currentStep - 1].replace(/^\d+\.\s/, '')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(currentStep === 6)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Nagsa-save...' : 'I-save at Ipagpatuloy Mamaya'}
            </button>
            {isGuest && (
              <button
                type="button"
                onClick={handleDownloadJsonSession}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                I-save ang Kopya
              </button>
            )}
            <button
              type="button"
              onClick={onExitToDashboardOrHome}
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Lumabas
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {STEP_LABELS.map((label, idx) => {
            const stepNum = idx + 1;
            const active = currentStep === stepNum;
            const phaseComplete = stepNum < 6 && validatePhase(stepNum, state, determination).valid;
            const completed = currentStep > stepNum && phaseComplete;
            const locked = stepNum > highestReachableStep;

            return (
              <button
                key={label}
                type="button"
                aria-disabled={locked}
                onClick={() => handleStepNavigation(stepNum)}
                className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#0B2D5B] bg-[#0B2D5B] text-white cursor-default'
                    : completed
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 cursor-pointer'
                      : locked
                        ? 'border-slate-200 bg-slate-100/80 text-slate-400 cursor-not-allowed'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer'
                }`}
              >
                <span className="line-clamp-2">{label}</span>
                {locked && <Lock className="h-3 w-3 shrink-0 text-slate-400" />}
              </button>
            );
          })}
        </div>

        {saveToast && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{saveToast}</span>
          </div>
        )}
      </div>

      {/* Step Content */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
        {currentStep === 1 && <Step1Screening state={state} onChange={handleStateChange} />}
        {currentStep === 2 && <Step2Profiling state={state} onChange={handleStateChange} />}
        {currentStep === 3 && (
          <Step3LegalGrounds
            state={state}
            determination={determination}
            onChange={handleStateChange}
          />
        )}
        {currentStep === 4 && (
          <Step4Calculator
            state={state}
            determination={determination}
            onChange={handleStateChange}
          />
        )}
        {currentStep === 5 && (
          <Step5Checklist
            checklist={checklist}
            confirmed={Boolean(state.checklistConfirmed)}
            onToggleConfirmed={(checked) =>
              handleStateChange((prev) => ({ ...prev, checklistConfirmed: checked }))
            }
          />
        )}
        {currentStep === 6 && (
          <Step6Output
            referenceNumber={referenceNumber}
            state={state}
            determination={determination}
            checklist={checklist}
            onRecordDownload={onRecordDownload}
          />
        )}

        {validationError && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-[#B91C1C]"
          >
            {validationError}
          </div>
        )}

        {/* Visible Return-to-Previous-Step & Next Step Controls */}
        <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Bumalik sa Nakaraang Hakbang
            </button>
          ) : (
            <div />
          )}

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133C73] cursor-pointer min-h-[44px]"
            >
              Magpatuloy sa Susunod na Hakbang
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer min-h-[44px]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Tapusin at I-save ang Pagsusuri
            </button>
          )}
        </div>
      </div>
    </main>
  );
};
