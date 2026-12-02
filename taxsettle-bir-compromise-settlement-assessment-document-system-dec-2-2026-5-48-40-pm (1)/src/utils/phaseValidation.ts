import { AssessmentStatePayload, DeterminationResult } from '../types/taxsettle';

export interface PhaseValidationResult {
  valid: boolean;
  missingFields: string[];
  errorMessage: string;
}

export function validatePhase(
  step: number,
  state: AssessmentStatePayload,
  determination: DeterminationResult
): PhaseValidationResult {
  const missing: string[] = [];

  if (step === 1) {
    if (!state.privacyConsentAccepted) {
      missing.push('Pagsang-ayon sa Paunawa sa Data Privacy (RA No. 10173)');
    }
    if (state.screeningCircumstances.length === 0) {
      missing.push('Kahit isang sitwasyon sa Initial Eligibility Screening');
    }
    const ex = state.exclusionFollowUp;
    if (!ex.involvesWithholdingTax) {
      missing.push('Tanong #1 (Withholding Tax)');
    } else if (
      ex.involvesWithholdingTax === 'oo_may_duda_sa_obligasyon' &&
      !ex.withholdingLegalBasisNote.trim()
    ) {
      missing.push('Paliwanag ng legal na batayan sa Withholding Tax');
    }
    if (!ex.involvesFraud) {
      missing.push('Tanong #2 (Finding ng Fraud)');
    }
    if (!ex.criminalFiledInCourt) {
      missing.push('Tanong #3 (Kasong kriminal sa hukuman)');
    }
    if (!ex.otherExcludedCase) {
      missing.push('Tanong #4 (Iba pang ipinagbabawal na kondisyon)');
    }

    return {
      valid: missing.length === 0,
      missingFields: missing,
      errorMessage:
        missing.length > 0
          ? `Kumpletuhin muna ang Hakbang 1 bago magpatuloy: ${missing.join(', ')}.`
          : '',
    };
  }

  if (step === 2) {
    const bp = state.businessProfile;
    if (!bp.businessSector) missing.push('Sektor ng Negosyo');
    if (bp.businessSector === 'Iba pang Industriya' && !bp.otherSectorSpecify.trim()) {
      missing.push('Pagtukoy sa Industriya');
    }
    if (!bp.taxpayerType) missing.push('Uri ng Nagbabayad ng Buwis');
    if (!bp.businessOrganization) missing.push('Organisasyon ng Negosyo');
    if (!bp.operationStatus) {
      missing.push('Estado ng Operasyon ng Negosyo');
    } else if (bp.operationStatus !== 'Aktibong Nagnenegosyo') {
      if (!bp.dateOperationsCeased.trim()) missing.push('Petsa ng pagtigil ng operasyon');
      if (!bp.inactivityDurationYears) missing.push('Tagal ng hindi pag-o-operate');
    }

    if (!bp.applicantName.trim()) missing.push('Buong Pangalan ng Aplikante');
    if (!bp.registeredBusinessName.trim()) missing.push('Registered Business Name');
    if (!bp.tin.trim()) missing.push('TIN');
    if (!bp.rdoNumber.trim()) missing.push('RDO Number');
    if (!bp.registeredAddress.trim()) missing.push('Rehistradong Address');

    if (state.taxRecords.length === 0) {
      missing.push('Kahit isang Assessment Record');
    } else {
      state.taxRecords.forEach((rec, idx) => {
        const prefix = state.taxRecords.length > 1 ? `Assessment #${idx + 1}: ` : '';
        if (!rec.taxType) {
          missing.push(`${prefix}Uri ng Buwis`);
        } else {
          if (
            rec.taxType === 'Iba pang Internal Revenue Tax na Saklaw ng Regulasyon' &&
            !(rec.otherTaxSpecify || '').trim()
          ) {
            missing.push(`${prefix}Pagtukoy sa Internal Revenue Tax`);
          }
          if (
            rec.taxType === 'Withholding Tax (May Espesyal na Restriksyon)' &&
            rec.withholdingExceptionClaimed &&
            !(rec.withholdingLegalBasis || '').trim()
          ) {
            missing.push(`${prefix}Legal na batayan sa eksepsiyon ng Withholding Tax`);
          }
        }
        if (!rec.periodKind) missing.push(`${prefix}Uri ng Panahon`);
        if (!rec.periodStart) missing.push(`${prefix}Simula ng Panahon`);
        if (!rec.periodEnd) missing.push(`${prefix}Katapusan ng Panahon`);
        if (!rec.assessmentYear) missing.push(`${prefix}Taon ng Assessment`);
        if (!rec.assessmentNumber) missing.push(`${prefix}Bilang ng Assessment`);
      });
    }

    return {
      valid: missing.length === 0,
      missingFields: missing,
      errorMessage:
        missing.length > 0
          ? `Kumpletuhin muna ang lahat ng kinakailangang impormasyon sa Hakbang 2: ${missing.join(', ')}.`
          : '',
    };
  }

  if (step === 3) {
    if (state.selectedSituations.length === 0) {
      missing.push('Kahit isang sitwasyong naglalarawan sa iyong kalagayan');
    }
    if (
      state.selectedSituations.includes('other_situation') &&
      !state.otherSituationText.trim()
    ) {
      missing.push('Paliwanag sa "Iba pa"');
    }

    const showDv = state.selectedSituations.some((s) => s.startsWith('dv_'));
    if (showDv) {
      const dv = state.doubtfulValidity;
      if (!dv.receivedFanOrFdda) missing.push('Doubtful Validity #1 (Pagtanggap ng FAN/FDDA)');
      if (dv.receivedFanOrFdda === 'oo' && !dv.dateReceived.trim()) {
        missing.push('Doubtful Validity #2 (Petsa ng pagtanggap ng notice)');
      }
      if (!dv.protestFiledOnTime) missing.push('Doubtful Validity #3 (Paghain ng protest)');
      if (!dv.assessmentStatus) missing.push('Doubtful Validity #4 (Estado ng assessment)');
      if (!dv.hasMathErrors) missing.push('Doubtful Validity #5 (Mathematical error)');
      if (!dv.wronglyIncludedTransactions) {
        missing.push('Doubtful Validity #6 (Maling naisamang transaksiyon)');
      }
      if (!dv.omittedDeductionsOrPayments) {
        missing.push('Doubtful Validity #7 (Kinaligtaang deductions/bayad)');
      }
      if (!dv.reliedOnIncompleteRecords) {
        missing.push('Doubtful Validity #8 (Kulang o hindi tugmang talaan)');
      }
      if (!dv.hasDocumentaryEvidence) missing.push('Doubtful Validity #9 (Sumusuportang dokumento)');
      if (!dv.basisCategory) missing.push('Doubtful Validity #10 (Kategorya ng Batayan)');
      if (!dv.identifiedLegalOrFactualBasis.trim()) {
        missing.push('Maikling paliwanag ng legal o factual na batayan');
      }
      if (
        (dv.hasDocumentaryEvidence === 'oo' || dv.hasDocumentaryEvidence === 'bahagya') &&
        dv.availableEvidence.length === 0
      ) {
        missing.push('Mga hawak na sumusuportang ebidensiya');
      }
    }

    const showFi = state.selectedSituations.some((s) => s.startsWith('fi_'));
    if (showFi) {
      const fi = state.financialIncapacity;
      if (!fi.approximateMonthlyIncomeRange) missing.push('Tinatayang Buwanang Kita');
      if (!fi.otherIncomeSources) missing.push('Ibang Pinagkukunan ng Kita');
      if (!fi.cannotPayWithoutAffectingEssentials) {
        missing.push('Epekto ng buong bayad sa pangunahing gastos');
      }
      if (!fi.netWorth.hasAuditedFinancialStatements) {
        missing.push('Estado ng Audited Financial Statements (AFS)');
      }
      if (!fi.incurredLosses) missing.push('Tanong #5 (Pagkalugi ng negosyo)');
      if (fi.incurredLosses === 'oo') {
        if (!fi.consecutiveLossYears.trim()) missing.push('Bilang ng sunud-sunod na taong nalugi');
        if (!fi.capitalImpairmentPercent) missing.push('Antas ng Capital Impairment');
      }
      if (!fi.hasTccOnHandOrTransit) missing.push('Restriksyon: TCC on hand o in transit');
      if (!fi.hasPendingRefundOrTaxCredit) {
        missing.push('Restriksyon: Nakabinbing tax refund o tax credit');
      }
      if (!fi.hasEquityIncreaseProspect) missing.push('Restriksyon: Kasunduan sa pagtaas ng equity');
      if (!fi.willingBankSecrecyWaiver) {
        missing.push('Restriksyon: Kahandaan sa bank-deposit secrecy waiver');
      }
    }

    if (determination.requiresManualChoiceBetweenBoth && !state.chosenDualGround) {
      missing.push('Pagpili ng IISANG pangunahing legal na batayan (Doubtful Validity o Financial Incapacity)');
    }

    return {
      valid: missing.length === 0,
      missingFields: missing,
      errorMessage:
        missing.length > 0
          ? `Kumpletuhin muna ang lahat ng kinakailangang sagot sa Hakbang 3: ${missing.join(', ')}.`
          : '',
    };
  }

  if (step === 4) {
    if (state.taxRecords.length === 0) {
      missing.push('Kahit isang Assessment Record');
    } else {
      state.taxRecords.forEach((rec, idx) => {
        const prefix = state.taxRecords.length > 1 ? `Assessment #${idx + 1}: ` : '';
        if (rec.isIncrementsOnly) {
          if (!(Number(rec.surchargesAndInterest) > 0)) {
            missing.push(`${prefix}Halaga ng Surcharges, Interest & Penalties (> PHP 0.00)`);
          }
        } else if (!(Number(rec.basicAssessedTax) > 0)) {
          missing.push(`${prefix}Halaga ng Basic Assessed Tax (> PHP 0.00)`);
        }
      });
    }

    return {
      valid: missing.length === 0,
      missingFields: missing,
      errorMessage:
        missing.length > 0
          ? `Ilagay muna ang wastong halaga sa Calculator (Hakbang 4) bago magpatuloy: ${missing.join(', ')}.`
          : '',
    };
  }

  if (step === 5) {
    if (!state.checklistConfirmed) {
      missing.push('Kumpirmasyon na nasuri na ang Personalized Documentary Checklist');
    }
    return {
      valid: missing.length === 0,
      missingFields: missing,
      errorMessage:
        missing.length > 0
          ? 'Lagyan muna ng tsek ang kumpirmasyon sa ibaba ng Checklist (Hakbang 5) bago magpatuloy sa PDF Preview at Pag-download.'
          : '',
    };
  }

  return { valid: true, missingFields: [], errorMessage: '' };
}

export function validateUpToStep(
  targetStep: number,
  state: AssessmentStatePayload,
  determination: DeterminationResult
): { failedStep: number; result: PhaseValidationResult } | null {
  for (let s = 1; s < targetStep; s += 1) {
    const res = validatePhase(s, state, determination);
    if (!res.valid) {
      return { failedStep: s, result: res };
    }
  }
  return null;
}

export function getHighestReachableStep(
  state: AssessmentStatePayload,
  determination: DeterminationResult
): number {
  let highest = 1;
  for (let s = 1; s <= 5; s += 1) {
    if (validatePhase(s, state, determination).valid) {
      highest = s + 1;
    } else {
      break;
    }
  }
  return highest;
}
