export type AuthMode = 'guest' | 'authenticated';

export type AppView =
  | 'home'
  | 'dashboard'
  | 'assessment'
  | 'forms'
  | 'contact'
  | 'faq'
  | 'admin_updates';

export type ScreeningCircumstanceId =
  | 'has_fan'
  | 'has_fdda'
  | 'delinquent_account'
  | 'pending_protest'
  | 'civil_case'
  | 'collection_case'
  | 'non_excluded_criminal'
  | 'other_liability';

export type ExclusionFollowUpState = {
  involvesWithholdingTax: 'hindi' | 'oo_walang_duda' | 'oo_may_duda_sa_obligasyon' | '';
  involvesFraud: 'hindi' | 'oo_may_finding' | 'hindi_tiyak' | '';
  criminalFiledInCourt: 'hindi' | 'oo' | '';
  otherExcludedCase: 'hindi' | 'oo' | '';
  withholdingLegalBasisNote: string;
};

export type BusinessSector =
  | 'Agribusiness at Pagsasaka'
  | 'Pagtitingi at Pakyawan (Retail and Wholesale)'
  | 'Propesyonal na Serbisyo'
  | 'Pagmamanupaktura'
  | 'Konstruksyon'
  | 'Akomodasyon at Panuluyan'
  | 'Pagkain at Inumin'
  | 'Transportasyon at Logistics'
  | 'Kalusugan at Serbisyong Medikal'
  | 'Edukasyon at Pagsasanay'
  | 'Real Estate at Paupahang Negosyo'
  | 'Information Technology at Digital Services'
  | 'Iba pang Industriya';

export type TaxpayerType =
  | 'Indibidwal'
  | 'Korporasyon'
  | 'Partnership'
  | 'Cooperative'
  | 'Iba pang hindi-indibidwal na entidad';

export type BusinessOrganization =
  | 'Sole Proprietorship'
  | 'Partnership'
  | 'Corporation'
  | 'Cooperative'
  | 'Other';

export type OperationStatus =
  | 'Aktibong Nagnenegosyo'
  | 'Pansamantalang Hindi Nag-o-operate'
  | 'Hindi na Nag-o-operate'
  | 'Pormal nang Nabuwag'
  | 'Nasa Proseso ng Pagsasara'
  | 'Idineklarang Insolvent o Bankrupt';

export type CoveredTaxType =
  | 'Income Tax'
  | 'Value-Added Tax (VAT)'
  | 'Percentage Tax'
  | 'Excise Tax'
  | 'Documentary Stamp Tax'
  | 'Iba pang Internal Revenue Tax na Saklaw ng Regulasyon'
  | 'Withholding Tax (May Espesyal na Restriksyon)';

export type PeriodKind = 'Taon' | 'Quarter' | 'Buwan' | 'Iba pa';

export interface TaxAssessmentItem {
  id: string;
  taxType: CoveredTaxType | '';
  otherTaxSpecify?: string;
  periodKind: PeriodKind | '';
  periodStart: string;
  periodEnd: string;
  assessmentYear: string;
  assessmentNumber: string;
  isIncrementsOnly: boolean;
  basicAssessedTax: number;
  surchargesAndInterest: number;
  withholdingExceptionClaimed?: boolean;
  withholdingLegalBasis?: string;
  customRatePercent?: number | null;
}

export interface BusinessProfileData {
  applicantName: string;
  contactNumber: string;
  email: string;
  businessSector: BusinessSector | '';
  otherSectorSpecify: string;
  taxpayerType: TaxpayerType | '';
  businessOrganization: BusinessOrganization | '';
  operationStatus: OperationStatus | '';
  dateOperationsCeased: string;
  inactivityDurationYears: string;
  registeredBusinessName: string;
  tradeName: string;
  tin: string;
  registeredAddress: string;
  rdoNumber: string;
  dateOfRegistration: string;
  dateOperationsCommenced: string;
  numberOfBranches: string;
  registrationStatus: 'Aktibo' | 'Suspendido / Pansamantalang Sarado' | 'Kanselado / Sarado' | '';
}

export type LegalSituationId =
  // Doubtful validity situations
  | 'dv_wrong_computation'
  | 'dv_excluded_transactions'
  | 'dv_omitted_payments'
  | 'dv_disallowed_deductions'
  | 'dv_record_mismatch'
  | 'dv_contrary_law'
  | 'dv_misclassified_taxable'
  | 'dv_supporting_docs_error'
  | 'dv_other_reasonable'
  // Financial incapacity situations
  | 'fi_business_losses'
  | 'fi_liabilities_exceed_assets'
  | 'fi_no_income'
  | 'fi_ceased_operations'
  | 'fi_dissolved_corp'
  | 'fi_sharp_income_drop'
  | 'fi_capital_impaired'
  | 'fi_heavy_debt'
  | 'fi_declared_insolvent'
  | 'fi_insufficient_resources'
  | 'other_situation';

export interface DoubtfulValidityAnswers {
  receivedFanOrFdda: 'oo' | 'hindi' | 'hindi_tiyak' | '';
  dateReceived: string;
  protestFiledOnTime: 'oo' | 'hindi' | 'hindi_angkop' | '';
  assessmentStatus: 'nakabinbin_disputed' | 'final_executory' | 'hindi_tiyak' | '';
  hasMathErrors: 'oo' | 'hindi' | '';
  wronglyIncludedTransactions: 'oo' | 'hindi' | '';
  omittedDeductionsOrPayments: 'oo' | 'hindi' | '';
  reliedOnIncompleteRecords: 'oo' | 'hindi' | '';
  hasDocumentaryEvidence: 'oo' | 'hindi' | 'bahagya' | '';
  identifiedLegalOrFactualBasis: string;
  basisCategory:
    | 'arbitrary_lacking_basis'
    | 'jeopardy_assessment'
    | 'failure_to_receive_notice'
    | 'defective_demand_notice'
    | 'questionable_waiver_prescription'
    | 'arithmetic_or_payment_omission'
    | 'legal_interpretation_dispute'
    | '';
  availableEvidence: string[];
}

export interface NetWorthInputs {
  rawTotalAssets: number;
  appraisalIncreaseFixedAssets: number;
  prepaidExpensesAndDeferredCharges: number;
  preOperatingExpenses: number;
  rawTotalLiabilities: number;
  deferredCredits: number;
  payablesToStockholdersOrOwners: number;
  hasAuditedFinancialStatements: 'oo' | 'hindi' | '';
}

export interface FinancialIncapacityAnswers {
  // 4 areas
  approximateMonthlyIncomeRange: string;
  otherIncomeSources: 'wala' | 'mayroon_limitado' | 'mayroon_malaki' | '';
  cannotPayWithoutAffectingEssentials: 'oo' | 'hindi' | '';
  // Business losses
  incurredLosses: 'oo' | 'hindi' | 'hindi_angkop' | '';
  consecutiveLossYears: string;
  lossCause: string;
  salesDeclined: 'oo' | 'hindi' | '';
  unableToMeetOperatingExpenses: 'oo' | 'hindi' | '';
  capitalImpaired: 'oo' | 'hindi' | '';
  capitalImpairmentPercent: 'below_50' | 'at_least_50' | 'hindi_tiyak' | '';
  isOperational: 'oo' | 'hindi' | '';
  // Net worth
  netWorth: NetWorthInputs;
  // Sec 4 Special Financial Category
  specialCategory:
    | 'none'
    | 'employed_qualifying_salary'
    | 'individual_no_income'
    | 'zero_net_worth'
    | 'negative_net_worth'
    | 'dissolved_corporation'
    | 'non_operating_3_plus_years'
    | 'non_operating_less_3_years'
    | 'capital_impairment_50_plus'
    | 'insolvent_or_bankrupt';
  // Restrictions
  hasTccOnHandOrTransit: 'oo' | 'hindi' | 'hindi_tiyak' | '';
  hasPendingRefundOrTaxCredit: 'oo' | 'hindi' | 'hindi_tiyak' | '';
  hasEquityIncreaseProspect: 'oo' | 'hindi' | '';
  willingBankSecrecyWaiver: 'oo' | 'hindi' | 'nag_aalinlangan' | '';
}

export type PrincipalGround = 'doubtful_validity' | 'financial_incapacity' | 'none';

export type DeterminationOutcomeCode =
  | 'OUTCOME_1_DOUBTFUL_VALIDITY'
  | 'OUTCOME_2_FINANCIAL_INCAPACITY'
  | 'OUTCOME_3_BOTH_NEED_SELECTION'
  | 'OUTCOME_4_INSUFFICIENT_INFO'
  | 'OUTCOME_5_POSSIBLE_EXCLUSION'
  | 'OUTCOME_6_MANUAL_REVIEW';

export interface LegalCitationTrace {
  issuance: string;
  section: string;
  title: string;
  summaryFil: string;
  officialUrl: string;
  lastVerified: string;
}

export interface DeterminationResult {
  outcomeCode: DeterminationOutcomeCode;
  headline: string;
  selectedGround: PrincipalGround;
  selectedGroundLabel: string;
  applicableRatePercent: number | null;
  specificCategoryLabel: string;
  supportingFacts: string[];
  missingEvidence: string[];
  unmetOrUnverifiedConditions: string[];
  exclusionWarnings: string[];
  restrictionFlags: string[];
  recommendedNextSteps: string[];
  citations: LegalCitationTrace[];
  requiresManualChoiceBetweenBoth: boolean;
}

export type DocumentRequirementLevel =
  | 'Pangunahing kinakailangan'
  | 'Karagdagang sumusuportang dokumento'
  | 'Kinakailangan lamang kung naaangkop';

export type ChecklistSectionKey =
  | 'general'
  | 'entity'
  | 'legal_ground'
  | 'financial'
  | 'industry'
  | 'tax_type';

export interface ChecklistDocumentItem {
  id: string;
  title: string;
  section: ChecklistSectionKey;
  level: DocumentRequirementLevel;
  descriptionFil: string;
  whyRequiredFil: string;
  whereToObtainFil: string;
  supportsGroundFil: string;
  legalBasis: string;
}

export type FormVerificationStatus =
  | 'Beripikadong Opisyal na Form'
  | 'May Kondisyong Gagamitin'
  | 'Hindi Pa Beripikado';

export interface BirFormItem {
  id: string;
  formNumber: string;
  officialTitle: string;
  filipinoDescription: string;
  purposeFil: string;
  applicableTaxpayer: string;
  applicableTaxType: string;
  whenNeededFil: string;
  requirementType: 'Mandatory' | 'Conditional' | 'Supplementary' | 'Reference Only';
  categoryIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  categoryLabel: string;
  verificationStatus: FormVerificationStatus;
  officialDownloadUrl?: string;
  isDirectPdf: boolean;
  sourceName: string;
  lastVerifiedDate: string;
}

export interface AssessmentStatePayload {
  privacyConsentAccepted: boolean;
  privacyConsentTimestamp: string;
  screeningCircumstances: ScreeningCircumstanceId[];
  exclusionFollowUp: ExclusionFollowUpState;
  businessProfile: BusinessProfileData;
  taxRecords: TaxAssessmentItem[];
  selectedSituations: LegalSituationId[];
  otherSituationText: string;
  doubtfulValidity: DoubtfulValidityAnswers;
  financialIncapacity: FinancialIncapacityAnswers;
  chosenDualGround: 'doubtful_validity' | 'financial_incapacity' | '';
  checklistConfirmed?: boolean;
}

export interface SavedAssessmentDocument {
  id: string;
  ownerId: string;
  referenceNumber: string;
  status: 'in_progress' | 'completed';
  currentStep: number;
  applicantName: string;
  businessName: string;
  businessSector: string;
  taxpayerType: string;
  selectedGroundLabel: string;
  outcomeCode: string;
  totalBasicTax: number;
  totalCompromiseAmount: number;
  checklistVersion: string;
  downloadCount: number;
  lastDownloadedAt?: string;
  payload: AssessmentStatePayload;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  registeredBusinessName?: string;
  tradeName?: string;
  tin?: string;
  rdoNumber?: string;
  businessAddress?: string;
  businessSector?: string;
  taxpayerType?: string;
  businessOrganization?: string;
  contactNumber?: string;
  privacyConsentAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalReferenceRecord {
  id: string;
  issuanceNumber: string;
  section?: string;
  title: string;
  summaryFil?: string;
  officialSourceUrl: string;
  effectivityDate?: string;
  lastVerifiedDate: string;
  verifiedBy: string;
  isVerified: boolean;
  category: 'rates' | 'exclusions' | 'documents' | 'forms' | 'contacts' | 'procedures';
  updatedAt?: unknown;
}
