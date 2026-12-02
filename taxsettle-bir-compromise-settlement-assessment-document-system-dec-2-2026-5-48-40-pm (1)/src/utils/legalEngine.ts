import {
  AssessmentStatePayload,
  ChecklistDocumentItem,
  DeterminationResult,
  FinancialIncapacityAnswers,
  LegalCitationTrace,
  LegalSituationId,
  TaxAssessmentItem,
} from '../types/taxsettle';
import {
  FINANCIAL_INCAPACITY_CATEGORIES,
  INDUSTRY_DOCUMENTS_MAP,
  LEGAL_AUTHORITIES,
} from '../data/legalDatabase';

export function computeAdjustedNetWorth(nw: FinancialIncapacityAnswers['netWorth']) {
  const adjustedAssets = Math.max(
    0,
    (Number(nw.rawTotalAssets) || 0) -
      (Number(nw.appraisalIncreaseFixedAssets) || 0) -
      (Number(nw.prepaidExpensesAndDeferredCharges) || 0) -
      (Number(nw.preOperatingExpenses) || 0)
  );
  const adjustedLiabilities = Math.max(
    0,
    (Number(nw.rawTotalLiabilities) || 0) -
      (Number(nw.deferredCredits) || 0) -
      (Number(nw.payablesToStockholdersOrOwners) || 0)
  );
  const adjustedNetWorth = adjustedAssets - adjustedLiabilities;
  return {
    adjustedAssets,
    adjustedLiabilities,
    adjustedNetWorth,
  };
}

export function getRateForFinancialCategory(
  category: FinancialIncapacityAnswers['specialCategory']
): number | null {
  const found = FINANCIAL_INCAPACITY_CATEGORIES.find((c) => c.id === category);
  return found ? found.ratePercent : null;
}

export function getCategoryLabel(
  category: FinancialIncapacityAnswers['specialCategory']
): string {
  const found = FINANCIAL_INCAPACITY_CATEGORIES.find((c) => c.id === category);
  return found ? found.label : 'Hindi pa nakatakda ang tiyak na kategorya';
}

export function evaluateLegalGrounds(state: AssessmentStatePayload): DeterminationResult {
  const exclusionWarnings: string[] = [];
  const restrictionFlags: string[] = [];
  const supportingFacts: string[] = [];
  const missingEvidence: string[] = [];
  const unmetConditions: string[] = [];
  const citations: LegalCitationTrace[] = [LEGAL_AUTHORITIES.NIRC_204A];

  // 1. Check Exclusions from Screening & Tax Types
  const hasWithholdingTaxRecord = state.taxRecords.some(
    (r) => r.taxType === 'Withholding Tax (May Espesyal na Restriksyon)'
  );

  if (state.exclusionFollowUp.involvesFraud === 'oo_may_finding') {
    exclusionWarnings.push(
      'May pormal na natuklasang pandaraya (fraud) sa assessment — hindi pinapayagan ang compromise settlement sa ilalim ng Section 2 ng RR No. 30-2002.'
    );
  }
  if (state.exclusionFollowUp.criminalFiledInCourt === 'oo') {
    exclusionWarnings.push(
      'Ang kasong kriminal ay naisampa na sa hukuman — saklaw ito ng mga ipinagbabawal na kaso sa ilalim ng Section 2 ng RR No. 30-2002.'
    );
  }
  if (state.exclusionFollowUp.otherExcludedCase === 'oo') {
    exclusionWarnings.push(
      'May napiling kondisyon na kabilang sa mga hayagang ibinubukod ng batas at regulasyon.'
    );
  }
  if (state.exclusionFollowUp.involvesWithholdingTax === 'oo_walang_duda') {
    exclusionWarnings.push(
      'Ang kasong may kinalaman sa Withholding Tax ay karaniwang EXCLUDED maliban kung may matibay na legal na dudang sumasaklaw sa mismong obligasyong mag-withhold.'
    );
  } else if (
    hasWithholdingTaxRecord &&
    !state.taxRecords.some((r) => r.withholdingExceptionClaimed && (r.withholdingLegalBasis || '').trim().length > 10)
  ) {
    exclusionWarnings.push(
      'May nakatalang Withholding Tax assessment ngunit hindi pa nakasaad ang tiyak na legal na batayang kumukuwestiyon sa obligasyong mag-withhold.'
    );
  }

  if (exclusionWarnings.length > 0) {
    citations.push(LEGAL_AUTHORITIES.RR_30_2002_SEC2);
    return {
      outcomeCode: 'OUTCOME_5_POSSIBLE_EXCLUSION',
      headline: 'POSIBLENG SAKLAW NG EKSEPSIYON O LIMITASYON (OUTCOME 5)',
      selectedGround: 'none',
      selectedGroundLabel: 'Kinakailangan ng Manwal na Beripikasyon sa BIR (Possible Exclusion)',
      applicableRatePercent: null,
      specificCategoryLabel: 'May nakitang limitasyon sa ilalim ng RR No. 30-2002, Section 2',
      supportingFacts: [
        'May mga indikasyon na ang kaso ay maaaring kabilang sa mga kasong hindi pinapayagan o may mahigpit na limitasyon sa compromise settlement.',
      ],
      missingEvidence: [],
      unmetOrUnverifiedConditions: exclusionWarnings,
      exclusionWarnings,
      restrictionFlags,
      recommendedNextSteps: [
        'Itigil muna ang awtomatikong rekomendasyon at makipag-ugnayan nang direkta sa Assessment o Collection Section ng BIR RDO upang beripikahin kung may legal na eksepsiyong naaangkop.',
        'Kung Withholding Tax ang isyu, ihanda ang nakasulat na legal na paliwanag na nagdududa sa mismong obligasyong mag-withhold.',
      ],
      citations,
      requiresManualChoiceBetweenBoth: false,
    };
  }

  // 2. Check Financial Incapacity Restriction Flags
  const fi = state.financialIncapacity;
  if (fi.hasTccOnHandOrTransit === 'oo') {
    restrictionFlags.push(
      'May Tax Credit Certificate (TCC) on hand o in transit — kailangang suriin ng BIR kung magagamit ang TCC sa pagbabayad ng buwis bago pumayag sa Financial Incapacity.'
    );
  }
  if (fi.hasPendingRefundOrTaxCredit === 'oo') {
    restrictionFlags.push(
      'May nakabinbing claim para sa tax refund o tax credit — sa ilalim ng RR No. 30-2002 Sec. 5, kailangan ng sworn statement kung wala o kung paano makaaapekto ang pending claim.'
    );
  }
  if (fi.hasEquityIncreaseProspect === 'oo') {
    restrictionFlags.push(
      'May kasalukuyan o tiyak na kasunduang maaaring magpataas ng equity ng negosyo — nangangailangan ng legal review ng BIR.'
    );
  }
  if (fi.willingBankSecrecyWaiver === 'hindi') {
    restrictionFlags.push(
      'Hindi handang pumirma sa written waiver of bank-deposit secrecy — ito ay mandatory requirement sa lahat ng aplikasyong Financial Incapacity (RR No. 30-2002, Sec. 5).'
    );
  }

  // 3. Evaluate Plausible Doubtful Validity (Rule-based, not point-scoring)
  const dvSelected = state.selectedSituations.some((s) => s.startsWith('dv_'));
  const dv = state.doubtfulValidity;
  const dvHasRecognizedBasis =
    dv.basisCategory !== '' &&
    (dv.hasMathErrors === 'oo' ||
      dv.wronglyIncludedTransactions === 'oo' ||
      dv.omittedDeductionsOrPayments === 'oo' ||
      dv.reliedOnIncompleteRecords === 'oo' ||
      dv.identifiedLegalOrFactualBasis.trim().length >= 15);
  const dvHasNoticeAndEvidence =
    dv.receivedFanOrFdda === 'oo' &&
    (dv.hasDocumentaryEvidence === 'oo' || dv.hasDocumentaryEvidence === 'bahagya');

  const dvQualifies = dvSelected && dvHasRecognizedBasis && dvHasNoticeAndEvidence;

  // 4. Evaluate Plausible Financial Incapacity (Rule-based, verified Sec. 4 categories)
  const fiSelected = state.selectedSituations.some((s) => s.startsWith('fi_'));
  const nwCalc = computeAdjustedNetWorth(fi.netWorth);

  let derivedFiCategory = fi.specialCategory;
  if (derivedFiCategory === 'none') {
    if (
      state.businessProfile.taxpayerType === 'Indibidwal' &&
      state.selectedSituations.includes('fi_no_income')
    ) {
      derivedFiCategory = 'individual_no_income';
    } else if (state.businessProfile.operationStatus === 'Pormal nang Nabuwag') {
      derivedFiCategory = 'dissolved_corporation';
    } else if (state.businessProfile.operationStatus === 'Idineklarang Insolvent o Bankrupt') {
      derivedFiCategory = 'insolvent_or_bankrupt';
    } else if (nwCalc.adjustedNetWorth < 0 && fi.netWorth.rawTotalLiabilities > 0) {
      derivedFiCategory = 'negative_net_worth';
    } else if (
      nwCalc.adjustedNetWorth === 0 &&
      fi.netWorth.rawTotalAssets > 0 &&
      fi.netWorth.rawTotalLiabilities > 0
    ) {
      derivedFiCategory = 'zero_net_worth';
    } else if (fi.capitalImpairmentPercent === 'at_least_50') {
      derivedFiCategory = 'capital_impairment_50_plus';
    }
  }

  const fiHasVerifiedCategory = derivedFiCategory !== 'none';
  const fiHasFinancialData =
    fi.approximateMonthlyIncomeRange !== '' ||
    fi.netWorth.rawTotalAssets > 0 ||
    fi.netWorth.rawTotalLiabilities > 0 ||
    derivedFiCategory === 'individual_no_income' ||
    derivedFiCategory === 'dissolved_corporation' ||
    derivedFiCategory === 'insolvent_or_bankrupt';

  const fiQualifies = fiSelected && fiHasVerifiedCategory && fiHasFinancialData;

  // 5. Insufficient Information Check (Outcome 4)
  if (
    state.selectedSituations.length === 0 ||
    state.businessProfile.taxpayerType === '' ||
    state.taxRecords.length === 0 ||
    (!dvSelected && !fiSelected)
  ) {
    return {
      outcomeCode: 'OUTCOME_4_INSUFFICIENT_INFO',
      headline: 'HINDI PA SAPAT ANG IMPORMASYON (OUTCOME 4)',
      selectedGround: 'none',
      selectedGroundLabel: 'Kailangang Kumpletuhin ang Pagsusuri',
      applicableRatePercent: null,
      specificCategoryLabel: 'Kulang ang mga pangunahing detalye',
      supportingFacts: [],
      missingEvidence: [
        'Pumili ng kahit isang sitwasyon sa Step 3, kumpletuhin ang uri ng taxpayer at uri ng buwis sa Step 2.',
      ],
      unmetOrUnverifiedConditions: [
        'Hindi pa sapat ang impormasyong ibinigay upang matukoy ang posibleng legal na batayan. Mangyaring kumpletuhin ang mga kinakailangang tanong o humingi ng pagsusuri mula sa kinauukulang tanggapan ng BIR.',
      ],
      exclusionWarnings,
      restrictionFlags,
      recommendedNextSteps: [
        'Bumalik sa nakaraang hakbang at kumpletuhin ang mga nawawalang sagot.',
      ],
      citations,
      requiresManualChoiceBetweenBoth: false,
    };
  }

  // 6. Both Grounds Appear Applicable (Outcome 3) -> Require User Choice
  if (dvQualifies && fiQualifies && state.chosenDualGround === '') {
    citations.push(LEGAL_AUTHORITIES.RR_30_2002_SEC3, LEGAL_AUTHORITIES.RR_30_2002_SEC4);
    return {
      outcomeCode: 'OUTCOME_3_BOTH_NEED_SELECTION',
      headline: 'PAREHONG POSIBLE ANG DALAWANG BATAYAN — PUMILI NG ISA (OUTCOME 3)',
      selectedGround: 'none',
      selectedGroundLabel: 'Kailangang pumili ng IISANG pangunahing batayan',
      applicableRatePercent: null,
      specificCategoryLabel:
        'Alin sa dalawang pangunahing dahilan ang nais mong maging batayan ng iyong iisang aplikasyon?',
      supportingFacts: [
        'May mga nakitang impormasyon para sa Doubtful Validity at may sapat ding kategorya sa ilalim ng Financial Incapacity.',
      ],
      missingEvidence: [],
      unmetOrUnverifiedConditions: [
        'Sa iisang aplikasyon ng BIR Compromise Settlement, isang (1) legal na batayan lamang ang maaaring piliin at patunayan.',
      ],
      exclusionWarnings,
      restrictionFlags,
      recommendedNextSteps: [
        'Piliin sa ibaba kung alin sa Doubtful Validity o Financial Incapacity ang mas matibay mong nais gamitin.',
      ],
      citations,
      requiresManualChoiceBetweenBoth: true,
    };
  }

  // Determine final chosen ground if dual
  const finalUseDv =
    (dvQualifies && !fiQualifies) ||
    (dvQualifies && fiQualifies && state.chosenDualGround === 'doubtful_validity');
  const finalUseFi =
    (fiQualifies && !dvQualifies) ||
    (dvQualifies && fiQualifies && state.chosenDualGround === 'financial_incapacity');

  // Outcome 1: Potentially Supported by Doubtful Validity
  if (finalUseDv) {
    citations.push(LEGAL_AUTHORITIES.RR_30_2002_SEC3, LEGAL_AUTHORITIES.RR_30_2002_SEC4);
    supportingFacts.push(
      `May natanggap na opisyal na notice (FAN/FDDA) at may tinukoy na legal/factual na batayan (${dv.basisCategory}).`
    );
    if (dv.hasMathErrors === 'oo') {
      supportingFacts.push('May tinukoy na pagkakamali sa pagkalkula o arithmetic computation.');
    }
    if (dv.omittedDeductionsOrPayments === 'oo') {
      supportingFacts.push('May mga binayarang buwis o pinapayagang kaltas na hindi naisama.');
    }
    if (dv.wronglyIncludedTransactions === 'oo') {
      supportingFacts.push('May mga transaksiyong naisama o maling inuri bilang taxable.');
    }
    if (dv.hasDocumentaryEvidence === 'bahagya' || dv.availableEvidence.length === 0) {
      missingEvidence.push(
        'Kailangang makumpleto ang mga opisyal na ebidensiyang dokumentaryo (hal. FAN/FDDA, resibo, general ledger, at computation schedule).'
      );
    }
    if (dv.protestFiledOnTime === 'hindi') {
      unmetConditions.push(
        'Hindi nakapagsumite ng protest sa itinakdang panahon — kailangang ipaliwanag kung bakit nananatiling may pagdududa sa bisa ng assessment.'
      );
    }

    return {
      outcomeCode: 'OUTCOME_1_DOUBTFUL_VALIDITY',
      headline: 'PAUNANG RESULTA: POSIBLENG SUPORTADO NG DOUBTFUL VALIDITY (OUTCOME 1)',
      selectedGround: 'doubtful_validity',
      selectedGroundLabel: 'Doubtful Validity of the Assessment',
      applicableRatePercent: 40,
      specificCategoryLabel: 'Doubtful Validity — Minimum Rate: 40% ng Basic Assessed Tax',
      supportingFacts,
      missingEvidence,
      unmetOrUnverifiedConditions: unmetConditions,
      exclusionWarnings,
      restrictionFlags,
      recommendedNextSteps: [
        'Magpatuloy sa Pagkuwenta ng Compromise Amount (Step 4) gamit ang 40% minimum rate ng basic assessed tax.',
        'Ihanda ang detalyadong legal/factual explanation at lahat ng sumusuportang dokumento sa Step 5.',
        'Beripikahin sa iyong RDO kung may kinakailangang karagdagang ebidensiya o NEB justification kung hihiling ng halagang mas mababa sa 40%.',
      ],
      citations,
      requiresManualChoiceBetweenBoth: false,
    };
  }

  // Outcome 2: Potentially Supported by Financial Incapacity
  if (finalUseFi) {
    citations.push(
      LEGAL_AUTHORITIES.RR_30_2002_SEC3,
      LEGAL_AUTHORITIES.RR_30_2002_SEC4,
      LEGAL_AUTHORITIES.RR_30_2002_SEC5
    );
    const rate = getRateForFinancialCategory(derivedFiCategory) ?? 20;
    const catLabel = getCategoryLabel(derivedFiCategory);

    if (nwCalc.adjustedNetWorth < 0) {
      supportingFacts.push(
        `Adjusted Net Worth ay negatibo (PHP ${nwCalc.adjustedNetWorth.toLocaleString('en-PH', {
          minimumFractionDigits: 2,
        })}) matapos ibawas ang mga excluded accounting items.`
      );
    }
    if (fi.incurredLosses === 'oo') {
      supportingFacts.push(
        `Nakaranas ang negosyo ng pagkalugi (${fi.consecutiveLossYears || 'hindi tinukoy'} taon).`
      );
    }
    supportingFacts.push(`Natukoy na kategorya sa ilalim ng Section 4: ${catLabel}.`);

    if (fi.willingBankSecrecyWaiver !== 'oo') {
      unmetConditions.push(
        'Kinakailangang kumpirmahin ang kahandaang pumirma sa written waiver of bank-deposit secrecy (Section 5, RR No. 30-2002).'
      );
    }
    if (
      (derivedFiCategory === 'zero_net_worth' || derivedFiCategory === 'negative_net_worth') &&
      fi.netWorth.hasAuditedFinancialStatements !== 'oo'
    ) {
      missingEvidence.push(
        'Kailangan ng Latest Audited Financial Statements o Audited Account Information Form na isinumite sa BIR.'
      );
    }

    return {
      outcomeCode: 'OUTCOME_2_FINANCIAL_INCAPACITY',
      headline: 'PAUNANG RESULTA: POSIBLENG SUPORTADO NG FINANCIAL INCAPACITY (OUTCOME 2)',
      selectedGround: 'financial_incapacity',
      selectedGroundLabel: 'Financial Incapacity to Pay',
      applicableRatePercent: rate,
      specificCategoryLabel: `${catLabel} — Minimum Rate: ${rate}%`,
      supportingFacts,
      missingEvidence,
      unmetOrUnverifiedConditions: unmetConditions,
      exclusionWarnings,
      restrictionFlags,
      recommendedNextSteps: [
        `Magpatuloy sa Pagkuwenta ng Compromise Amount (Step 4) gamit ang ${rate}% minimum rate para sa napiling kategorya.`,
        'Ihanda ang mga mandatory Financial Incapacity documents tulad ng bank-deposit secrecy waiver at sworn statement na walang TCC o pending refund.',
      ],
      citations,
      requiresManualChoiceBetweenBoth: false,
    };
  }

  // Outcome 6: Manual Review Recommended (inconsistent, missing evidence, uncertain category, general business difficulty without Sec. 4 match)
  citations.push(LEGAL_AUTHORITIES.RR_30_2002_SEC2, LEGAL_AUTHORITIES.RR_30_2002_SEC3);
  if (dvSelected && !dvQualifies) {
    unmetConditions.push(
      'Napili ang pagkuwestiyon sa assessment ngunit kulang ang tiyak na legal/factual basis o opisyal na notice (FAN/FDDA) at ebidensiya.'
    );
  }
  if (fiSelected && !fiQualifies) {
    unmetConditions.push(
      'Ang pagkakaroon lamang ng pagkalugi o pagbaba ng benta ay hindi awtomatikong sapat kung hindi pasok sa mga tiyak na kategorya sa Section 4 ng RR No. 30-2002.'
    );
  }

  return {
    outcomeCode: 'OUTCOME_6_MANUAL_REVIEW',
    headline: 'INIREREKOMENDA ANG MANWAL NA PAGSUSURI (OUTCOME 6)',
    selectedGround: 'none',
    selectedGroundLabel: 'Inirerekomenda ang Manwal na Pagsusuri ng BIR o Tax Professional',
    applicableRatePercent: null,
    specificCategoryLabel:
      'Hindi pa tiyak ang legal classification o kulang ang ebidensiya para sa awtomatikong rekomendasyon',
    supportingFacts,
    missingEvidence: [
      'Maaaring kulang ang ebidensiyang magpapatunay sa alinman sa mga tiyak na kundisyon ng RR No. 30-2002.',
    ],
    unmetOrUnverifiedConditions: unmetConditions,
    exclusionWarnings,
    restrictionFlags,
    recommendedNextSteps: [
      'Kumonsulta sa Assessment o Collection Section ng BIR RDO (hal. RDO No. 59) o sa isang CPA/tax lawyer upang masuri ang iyong mga dokumento.',
      'Maaari ka pa ring magpatuloy sa Calculator at Checklist upang makapaghanda ng mga pangunahing dokumento para sa konsultasyon.',
    ],
    citations,
    requiresManualChoiceBetweenBoth: false,
  };
}

export function calculateTaxCompromise(
  record: TaxAssessmentItem,
  determination: DeterminationResult
) {
  const basic = Math.max(0, Number(record.basicAssessedTax) || 0);
  const increments = Math.max(0, Number(record.surchargesAndInterest) || 0);
  const defaultRate = determination.applicableRatePercent ?? 40;
  const activeRate =
    record.customRatePercent !== null &&
    record.customRatePercent !== undefined &&
    record.customRatePercent > 0
      ? record.customRatePercent
      : defaultRate;

  // RR No. 30-2002: Base is Basic Assessed Tax unless assessment consists solely of increments
  const computationBase = record.isIncrementsOnly ? increments : basic;
  const computedAmount = computationBase * (activeRate / 100);
  const remainingVsBasic = Math.max(0, computationBase - computedAmount);
  const rateMismatchWarning =
    determination.applicableRatePercent !== null &&
    activeRate < determination.applicableRatePercent;

  return {
    computationBase,
    defaultRate,
    activeRate,
    computedAmount,
    remainingVsBasic,
    totalOutstandingWithIncrements: basic + increments,
    rateMismatchWarning,
  };
}

export function generatePersonalizedChecklist(
  state: AssessmentStatePayload,
  determination: DeterminationResult
): ChecklistDocumentItem[] {
  const items: ChecklistDocumentItem[] = [];
  const tp = state.businessProfile.taxpayerType;
  const org = state.businessProfile.businessOrganization;
  const opStatus = state.businessProfile.operationStatus;
  const ground = determination.selectedGround;

  // 1. General Requirements (always applicable, tailored)
  items.push(
    {
      id: 'gen_written_offer',
      title: 'Nakasulat na Aplikasyon o Alok para sa Compromise Settlement',
      section: 'general',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Pormal na liham na humihiling ng compromise settlement at nagsasaad ng iniaalok na halaga.',
      whyRequiredFil: 'Walang iisang pre-numbered application form sa RR No. 30-2002 kaya ang nakasulat na alok ang pangunahing dokumento.',
      whereToObtainFil: 'Inihahanda at pinipirmahan ng nagbabayad ng buwis o awtorisadong kinatawan.',
      supportsGroundFil: 'Lahat ng aplikasyon sa ilalim ng Section 204(A) NIRC.',
      legalBasis: 'RR No. 30-2002, Sec. 2 & 6',
    },
    {
      id: 'gen_liability_details',
      title: 'Kumpletong Detalye ng Pananagutan sa Buwis (FAN / FDDA / Assessment Details)',
      section: 'general',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Kopya ng Final Assessment Notice (FAN), FDDA, o Statement of Delinquent Account.',
      whyRequiredFil: 'Upang matiyak ng BIR ang eksaktong halaga ng basic tax, uri ng buwis, at panahon ng assessment.',
      whereToObtainFil: 'Kopya mula sa iyong file o mula sa BIR Assessment/Collection Section.',
      supportsGroundFil: 'Lahat ng uri ng aplikasyon.',
      legalBasis: 'RR No. 30-2002, Sec. 2',
    },
    {
      id: 'gen_facts_statement',
      title: 'Salaysay ng mga Pangyayari at Nakasulat na Paliwanag ng Legal na Batayan',
      section: 'general',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Detalyadong salaysay kung paano at bakit naaangkop ang napiling legal na batayan.',
      whyRequiredFil: 'Tinutulungan nito ang Revenue Evaluation Board (REB/NEB) na suriin ang katotohanan ng kaso.',
      whereToObtainFil: 'Inihahanda ng aplikante o tagapayo sa buwis.',
      supportsGroundFil: determination.selectedGroundLabel,
      legalBasis: 'RR No. 30-2002, Sec. 3',
    },
    {
      id: 'gen_payment_proof',
      title: 'Katibayan ng Buong Pagbabayad ng Iniaalok na Compromise Amount (RR No. 9-2013)',
      section: 'general',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Validated BIR Payment Form (0605/0608) at opisyal na resibo ng bangko (AAB) o RCO.',
      whyRequiredFil: 'Hindi ipoproseso ng BIR ang aplikasyon kung hindi nabayaran nang buo ang iniaalok na halaga upon filing.',
      whereToObtainFil: 'Authorized Agent Bank (AAB) o Revenue Collection Officer (RCO) ng RDO.',
      supportsGroundFil: 'Mandatory requirement para sa lahat ng aplikasyon.',
      legalBasis: 'RR No. 9-2013',
    },
    {
      id: 'gen_tin_reg',
      title: 'Impormasyon ng TIN at BIR Certificate of Registration (COR / Form 2303)',
      section: 'general',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Patunay ng pagkakarehistro ng negosyo o indibidwal sa BIR.',
      whyRequiredFil: 'Kinakailangan upang matukoy ang tamang RDO at rehistro ng taxpayer.',
      whereToObtainFil: 'Kopya ng iyong BIR COR (Form 2303) o TIN ID.',
      supportsGroundFil: 'Lahat ng aplikasyon.',
      legalBasis: 'NIRC Registration Rules',
    },
    {
      id: 'gen_spa',
      title: 'Authorization Letter o Special Power of Attorney (SPA) at ID ng Kinatawan',
      section: 'general',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Kinakailangan kung ibang tao o kinatawan ang magsusumite at mag-aasikaso ng aplikasyon.',
      whyRequiredFil: 'Proteksiyon sa seguridad ng taxpayer sa ilalim ng Data Privacy Act at BIR rules.',
      whereToObtainFil: 'Notaryadong SPA kasama ang dalawang valid ID ng aplikante at kinatawan.',
      supportsGroundFil: 'Kung may authorized representative.',
      legalBasis: 'BIR Administrative Procedures',
    }
  );

  // 2. Entity-Specific Requirements (Individual vs Corporation vs Partnership vs Cooperative)
  if (tp === 'Indibidwal' || org === 'Sole Proprietorship') {
    items.push(
      {
        id: 'ent_ind_id',
        title: 'Valid Government-Issued Identification ng Aplikante',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Kopya ng pasaporte, driver’s license, PhilSys ID, o iba pang opisyal na ID.',
        whyRequiredFil: 'Pagpapatunay ng pagkakakilanlan ng indibidwal na nagbabayad ng buwis.',
        whereToObtainFil: 'Personal na dokumento ng aplikante.',
        supportsGroundFil: 'Individual taxpayer verification.',
        legalBasis: 'BIR Filing Rules',
      },
      {
        id: 'ent_ind_itr',
        title: 'Income Tax Returns (BIR Form 1700 / 1701 / 1701A) at Financial Statements',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga kopya ng isinumiteng ITR para sa mga kaugnay na taon.',
        whyRequiredFil: 'Nagpapatunay ng dineklarang kita, gastos, at buwis ng indibidwal.',
        whereToObtainFil: 'Personal tax file o eBIRForms archive.',
        supportsGroundFil: 'Doubtful Validity at Financial Incapacity.',
        legalBasis: 'RR No. 30-2002',
      }
    );
  } else if (tp === 'Korporasyon' || org === 'Corporation') {
    items.push(
      {
        id: 'ent_corp_sec',
        title: 'SEC Certificate of Incorporation, Articles of Incorporation, at By-Laws',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga opisyal na dokumento ng pagkakatatag ng korporasyon.',
        whyRequiredFil: 'Nagpapatunay ng legal na pag-iral ng korporasyon at orihinal na kapital.',
        whereToObtainFil: 'Securities and Exchange Commission (SEC) / Corporate Secretary.',
        supportsGroundFil: 'Corporate authority at capital verification.',
        legalBasis: 'RR No. 30-2002',
      },
      {
        id: 'ent_corp_gis',
        title: 'Pinakabagong General Information Sheet (GIS)',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Listahan ng kasalukuyang mga direktor, opisyal, at stockholders.',
        whyRequiredFil: 'Upang makilala ang mga awtorisadong opisyal at pagmamay-ari.',
        whereToObtainFil: 'SEC filing records ng korporasyon.',
        supportsGroundFil: 'Corporate verification.',
        legalBasis: 'RR No. 30-2002',
      },
      {
        id: 'ent_corp_board',
        title: 'Board Resolution at Secretary’s Certificate na Nag-aawtorisa sa Aplikasyon',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Notaryadong resolusyon ng Board of Directors at ID ng mga awtorisadong signatory.',
        whyRequiredFil: 'Patunay na pinapayagan ng korporasyon ang aplikasyon ng compromise settlement.',
        whereToObtainFil: 'Corporate Secretary ng kompanya.',
        supportsGroundFil: 'Lahat ng corporate compromise applications.',
        legalBasis: 'Corporation Code & BIR Rules',
      },
      {
        id: 'ent_corp_afs',
        title: 'Latest Audited Financial Statements (AFS) at Corporate ITR (BIR Form 1702)',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Audited financial statements na may tatak ng pagtanggap ng BIR/SEC.',
        whyRequiredFil: 'Pangunahing basehan sa pagsusuri ng net worth, kita, at capital impairment.',
        whereToObtainFil: 'External CPA auditor o BIR eAFS system.',
        supportsGroundFil: 'Financial Incapacity & Doubtful Validity.',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      }
    );
  } else if (tp === 'Partnership' || org === 'Partnership') {
    items.push(
      {
        id: 'ent_part_sec',
        title: 'SEC Certificate of Recording at Articles of Partnership',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Opisyal na dokumento ng pagkakarehistro ng partnership sa SEC.',
        whyRequiredFil: 'Nagpapatunay ng mga kasosyo at kanilang bahagi sa kapital.',
        whereToObtainFil: 'SEC o managing partner.',
        supportsGroundFil: 'Partnership verification.',
        legalBasis: 'RR No. 30-2002',
      },
      {
        id: 'ent_part_res',
        title: 'Partners’ Resolution na Nag-aawtorisa sa Aplikasyon at Valid IDs ng mga Kasosyo',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Kasunduan ng mga partner na nagtatalaga ng kinatawan para sa compromise settlement.',
        whyRequiredFil: 'Kinakailangan upang maging may-bisa ang alok sa ngalan ng partnership.',
        whereToObtainFil: 'Pinirmahan ng mga kasosyo at notaryado.',
        supportsGroundFil: 'Lahat ng partnership applications.',
        legalBasis: 'BIR Administrative Rules',
      }
    );
  } else if (tp === 'Cooperative' || org === 'Cooperative') {
    items.push(
      {
        id: 'ent_coop_cda',
        title: 'CDA Certificate of Registration at Articles of Cooperation',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Katibayan ng pagkakarehistro ng kooperatiba sa Cooperative Development Authority.',
        whyRequiredFil: 'Nagpapatunay ng legal na pagkakakilanlan at estado ng kooperatiba.',
        whereToObtainFil: 'Cooperative Development Authority (CDA).',
        supportsGroundFil: 'Cooperative verification.',
        legalBasis: 'BIR Rules on Cooperatives',
      },
      {
        id: 'ent_coop_res',
        title: 'Board Resolution ng Kooperatiba at Certificate of Authority ng Kinatawan',
        section: 'entity',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Pormal na awtorisasyon mula sa Board of Directors ng kooperatiba.',
        whyRequiredFil: 'Nagpapahintulot sa pagsusumite at pagbabayad ng compromise offer.',
        whereToObtainFil: 'Board Secretary ng kooperatiba.',
        supportsGroundFil: 'Lahat ng cooperative applications.',
        legalBasis: 'BIR Administrative Rules',
      }
    );
  }

  // 3. Legal-Ground-Specific Requirements
  if (ground === 'doubtful_validity' || determination.outcomeCode === 'OUTCOME_6_MANUAL_REVIEW') {
    const dv = state.doubtfulValidity;
    if (state.selectedSituations.some((s) => s.startsWith('dv_'))) {
      items.push(
        {
          id: 'dv_protest',
          title: 'Letter of Protest at Katibayan ng Tamang Oras ng Paghahain (Proof of Timely Filing)',
          section: 'legal_ground',
          level: 'Kinakailangan lamang kung naaangkop',
          descriptionFil: 'Kopya ng inihaing protesta sa FAN/PAN na may receiving stamp ng BIR.',
          whyRequiredFil: 'Nagpapatunay na nasa tamang panahon at patuloy na pinagtatalunan ang assessment.',
          whereToObtainFil: 'Receiving copy ng taxpayer.',
          supportsGroundFil: 'Doubtful Validity of the Assessment.',
          legalBasis: 'RR No. 30-2002, Sec. 3.1',
        },
        {
          id: 'dv_memo',
          title: 'Legal Memorandum / Written Explanation at Computation of Disputed Amounts',
          section: 'legal_ground',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Paliwanag sa batas o katotohanan at pagkukumpara ng kuwenta ng BIR laban sa tamang kuwenta.',
          whyRequiredFil: 'Ito ang mismong nagpapakita ng makatwirang pagdududa sa bisa ng assessment.',
          whereToObtainFil: 'Inihahanda ng CPA o abugado ng nagbabayad ng buwis.',
          supportsGroundFil: 'Doubtful Validity of the Assessment.',
          legalBasis: 'RR No. 30-2002, Sec. 3.1',
        }
      );

      if (dv.hasMathErrors === 'oo' || state.selectedSituations.includes('dv_wrong_computation')) {
        items.push({
          id: 'dv_math_recomp',
          title: 'Orihinal na Assessment Schedule at Corrected Tax Computation',
          section: 'legal_ground',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Side-by-side na paghahambing ng maling kalkulasyon sa FAN at ang tamang arithmetic computation.',
          whyRequiredFil: 'Kinakailangan upang malinaw na makita ng evaluator ang eksaktong mathematical error.',
          whereToObtainFil: 'Accounting reconciliation ng negosyo o CPA.',
          supportsGroundFil: 'Pagkakamali sa pagkalkula (Doubtful Validity).',
          legalBasis: 'RR No. 30-2002, Sec. 3.1',
        });
      }

      if (dv.omittedDeductionsOrPayments === 'oo' || state.selectedSituations.includes('dv_omitted_payments')) {
        items.push({
          id: 'dv_omitted_pay',
          title: 'Opisyal na Katibayan ng mga Nabayarang Buwis at Tax Returns na Hindi Naisama',
          section: 'legal_ground',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Mga validated BIR payment forms, eFPS confirmations, at tax credits na nakaligtaan sa audit.',
          whyRequiredFil: 'Direktang nagpapatunay na nabayaran na o may kredito na ang buwis na sinisingil.',
          whereToObtainFil: 'eFPS/eBIRForms payment confirmation at bangko.',
          supportsGroundFil: 'Omitted tax payments (Doubtful Validity).',
          legalBasis: 'RR No. 30-2002, Sec. 3.1',
        });
      }

      if (
        dv.wronglyIncludedTransactions === 'oo' ||
        state.selectedSituations.includes('dv_misclassified_taxable') ||
        state.selectedSituations.includes('dv_excluded_transactions')
      ) {
        items.push({
          id: 'dv_tx_records',
          title: 'Transaction-Level Records (General Ledger, Sales/Purchase Journals, Official Receipts, Contracts)',
          section: 'legal_ground',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Detalyadong mga resibo at kontrata na nagpapatunay na exempt o hindi taxable ang transaksiyon.',
          whyRequiredFil: 'Pinatutunayan nito na mali ang pagkaka-uri sa mga transaksiyon sa BIR audit.',
          whereToObtainFil: 'Accounting files ng negosyo.',
          supportsGroundFil: 'Misclassified o excluded transactions (Doubtful Validity).',
          legalBasis: 'RR No. 30-2002, Sec. 3.1',
        });
      }
    }
  }

  // 4. Financial Incapacity Specific Requirements (Section 5 of RR No. 30-2002)
  if (ground === 'financial_incapacity' || state.selectedSituations.some((s) => s.startsWith('fi_'))) {
    const fi = state.financialIncapacity;
    items.push(
      {
        id: 'fi_bank_waiver',
        title: 'Written Waiver of Secrecy of Bank Deposits (Mandatory sa Financial Incapacity)',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Nakasulat na pagtalikod sa lihim ng mga bank deposit upang mapatunayan ang kawalan ng pondo.',
        whyRequiredFil: 'Tuwirang iniaatas ng Section 5 ng RR No. 30-2002 para sa lahat ng Financial Incapacity applications.',
        whereToObtainFil: 'Notaryadong dokumento na pinirmahan ng taxpayer o awtorisadong opisyal.',
        supportsGroundFil: 'Lahat ng Financial Incapacity cases.',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      },
      {
        id: 'fi_sworn_no_tcc',
        title: 'Sworn Statement na Walang Tax Credit Certificate (TCC) o Pending Refund Claim',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Sinumpaang salaysay na walang nakabinbing tax refund, TCC, o inaasahang equity infusion.',
        whyRequiredFil: 'Pinipigilan nito ang pagbibigay ng kompromiso kung may iba pang makukuha ang taxpayer mula sa gobyerno.',
        whereToObtainFil: 'Notaryadong affidavit ng aplikante.',
        supportsGroundFil: 'Lahat ng Financial Incapacity cases.',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      }
    );

    if (fi.specialCategory === 'employed_qualifying_salary') {
      items.push(
        {
          id: 'fi_emp_cert',
          title: 'Employer Certification ng Kasalukuyang Buwanang Sahod (kasama ang Allowances)',
          section: 'financial',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Opisyal na sertipikasyon mula sa employer na nagpapakita ng kabuuang suweldo at benepisyo.',
          whyRequiredFil: 'Pinatutunayan na pasok ang suweldo sa itinakdang salary threshold ng Section 4.',
          whereToObtainFil: 'Human Resources / Payroll Department ng employer.',
          supportsGroundFil: 'Qualifying Employed Individual.',
          legalBasis: 'RR No. 30-2002, Sec. 4 & 5',
        },
        {
          id: 'fi_emp_no_other',
          title: 'Sworn Statement of No Other Income & Asset Declaration (Walang Ibang Leviable Assets Maliban sa Family Home)',
          section: 'financial',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Sinumpaang pahayag na walang ibang kita at walang ibang ari-ariang maaaring samsamin.',
          whyRequiredFil: 'Mandatory condition ng Section 5 para sa employed individuals.',
          whereToObtainFil: 'Notaryadong affidavit kasama ang deklarasyon ng ari-arian.',
          supportsGroundFil: 'Qualifying Employed Individual.',
          legalBasis: 'RR No. 30-2002, Sec. 5',
        }
      );
    }

    if (fi.specialCategory === 'individual_no_income' || state.selectedSituations.includes('fi_no_income')) {
      items.push({
        id: 'fi_no_income_sworn',
        title: 'Sworn Statement na Walang Anumang Pinagkukunan ng Kita (No Income from Any Source)',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Notaryadong salaysay na nagpapatunay na ang indibidwal ay walang anumang trabaho o negosyo.',
        whyRequiredFil: 'Direktang dokumentong hinihingi ng Section 5 para sa mga indibidwal na walang kita.',
        whereToObtainFil: 'Notaryadong affidavit kasama ang barangay certificate o patunay kung hinihingi ng RDO.',
        supportsGroundFil: 'Individual Without Source of Income (10% rate).',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      });
    }

    if (
      fi.specialCategory === 'zero_net_worth' ||
      fi.specialCategory === 'negative_net_worth' ||
      computeAdjustedNetWorth(fi.netWorth).adjustedNetWorth <= 0
    ) {
      items.push(
        {
          id: 'fi_nw_afs',
          title: 'Latest Audited Financial Statements o Audited Account Information Form na Isinumite sa BIR',
          section: 'financial',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Pinakabagong AFS at detalyadong Statement of Assets and Liabilities.',
          whyRequiredFil: 'Mandatory proof ng Zero o Negative Net Worth sa ilalim ng Section 5.',
          whereToObtainFil: 'External CPA Auditor at BIR eAFS.',
          supportsGroundFil: 'Zero / Negative Net Worth (10% rate).',
          legalBasis: 'RR No. 30-2002, Sec. 5',
        },
        {
          id: 'fi_nw_comp',
          title: 'Computation of Adjusted Net Worth & Supporting Records ng Excluded Items',
          section: 'financial',
          level: 'Pangunahing kinakailangan',
          descriptionFil: 'Talaan ng pagbabawas ng deferred credits, stockholder payables, prepaid expenses, at appraisal increases.',
          whyRequiredFil: 'Tinitiyak na sumusunod sa espisipikong formula ng RR No. 30-2002 at hindi sa ordinaryong accounting net worth lamang.',
          whereToObtainFil: 'Inihahanda ng accountant o CPA ng negosyo.',
          supportsGroundFil: 'Zero / Negative Net Worth.',
          legalBasis: 'RR No. 30-2002, Sec. 3.2 & 4',
        }
      );
    }

    if (fi.specialCategory === 'dissolved_corporation' || opStatus === 'Pormal nang Nabuwag') {
      items.push({
        id: 'fi_dissolved_sec',
        title: 'Notice of Dissolution na Isinumite sa SEC (o Katumbas na Opisyal na Dokumento) at Final Financial Statements',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'SEC Certificate/Notice of Dissolution, Board Resolution ng pagbuwag, at mga dokumento ng pagsasara.',
        whyRequiredFil: 'Mandatory document sa Section 5 para sa mga nabuwag na korporasyon.',
        whereToObtainFil: 'Securities and Exchange Commission (SEC).',
        supportsGroundFil: 'Dissolved Corporation (20% rate).',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      });
    }

    if (
      fi.specialCategory === 'non_operating_3_plus_years' ||
      fi.specialCategory === 'non_operating_less_3_years' ||
      opStatus === 'Hindi na Nag-o-operate' ||
      opStatus === 'Pansamantalang Hindi Nag-o-operate' ||
      opStatus === 'Nasa Proseso ng Pagsasara'
    ) {
      items.push({
        id: 'fi_non_op_proof',
        title: 'Patunay ng Pagtigil ng Operasyon at Eksaktong Petsa ng Pagsasara (BIR Form 1905 / LGU Closure / FS)',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Nagpapatunay kung kailan eksaktong tumigil ang negosyo (higit sa 3 taon = 10%, wala pang 3 taon = 20%).',
        whyRequiredFil: 'Ang tagal ng kawalan ng operasyon ang nagtatakda kung 10% o 20% ang naaangkop na rate.',
        whereToObtainFil: 'LGU Business Permit Office, BIR RDO, at Financial Statements.',
        supportsGroundFil: 'Non-operating Company.',
        legalBasis: 'RR No. 30-2002, Sec. 4.1.2',
      });
    }

    if (fi.specialCategory === 'capital_impairment_50_plus' || fi.capitalImpaired === 'oo') {
      items.push({
        id: 'fi_cap_impair',
        title: 'Original Capitalization Records, Current Capital, Retained Earnings/Deficit Schedules, at Computation ng >=50% Impairment',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Nagpapakita ng porsiyento ng pagkabawas ng orihinal na puhunan dulot ng surplus o earnings deficit.',
        whyRequiredFil: 'Kinakailangan upang mapatunayan ang hindi bababa sa 50% capital impairment.',
        whereToObtainFil: 'Articles of Incorporation at Audited Financial Statements.',
        supportsGroundFil: 'Capital Impairment >= 50% (40% rate).',
        legalBasis: 'RR No. 30-2002, Sec. 4.1.2(d)',
      });
    }

    if (fi.specialCategory === 'insolvent_or_bankrupt' || opStatus === 'Idineklarang Insolvent o Bankrupt') {
      items.push({
        id: 'fi_insolvent_order',
        title: 'Opisyal na Kautusan o Deklarasyon ng Pagiging Bankrupt o Insolvent mula sa Hukuman',
        section: 'financial',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Certified true copy ng court order o tribunal declaration ng insolvency.',
        whyRequiredFil: 'Mandatory proof sa ilalim ng Section 5 ng RR No. 30-2002.',
        whereToObtainFil: 'Regional Trial Court (Commercial Court) o kaukulang hukuman.',
        supportsGroundFil: 'Declared Insolvent or Bankrupt (20% rate).',
        legalBasis: 'RR No. 30-2002, Sec. 5',
      });
    }

    if (fi.incurredLosses === 'oo') {
      items.push({
        id: 'fi_losses_docs',
        title: 'Income Statements, Cash Flow Statements, Sales Records, at Operating Expense Schedules',
        section: 'financial',
        level: 'Karagdagang sumusuportang dokumento',
        descriptionFil: 'Talaan ng sunud-sunod na pagkalugi at kawalan ng kakayahang tugunan ang gastusin.',
        whyRequiredFil: 'Pantulong na ebidensiya ng tunay na kahirapang pinansiyal ng negosyo.',
        whereToObtainFil: 'Accounting department o CPA ng negosyo.',
        supportsGroundFil: 'Business Losses verification.',
        legalBasis: 'RR No. 30-2002, Sec. 3.2',
      });
    }
  }

  // 5. Tax-Type-Specific Documents (based on entered taxRecords)
  const uniqueTaxTypes = Array.from(new Set(state.taxRecords.map((r) => r.taxType).filter(Boolean)));
  uniqueTaxTypes.forEach((taxType) => {
    if (taxType === 'Income Tax') {
      items.push({
        id: 'tax_it_returns',
        title: 'Mga Kaugnay na Income Tax Returns (BIR Form 1701/1702) at Alphalist / Schedules',
        section: 'tax_type',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga isinumiteng Income Tax Return para sa saklaw na panahon ng assessment.',
        whyRequiredFil: 'Basehan sa pagsusuri ng kita, kaltas, at nakaraang bayad sa Income Tax.',
        whereToObtainFil: 'eBIRForms / eFPS file ng taxpayer.',
        supportsGroundFil: 'Income Tax Assessment.',
        legalBasis: 'NIRC Income Tax Provisions',
      });
    } else if (taxType === 'Value-Added Tax (VAT)') {
      items.push({
        id: 'tax_vat_returns',
        title: 'Quarterly VAT Returns (BIR Form 2550Q) at Summary Lists of Sales & Purchases (SLSP)',
        section: 'tax_type',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga VAT return at schedule ng input/output VAT para sa sakop na panahon.',
        whyRequiredFil: 'Mahalaga upang patunayan ang input tax credits o tamang VAT base.',
        whereToObtainFil: 'eFPS/eBIRForms at Relief/SLSP submission files.',
        supportsGroundFil: 'VAT Assessment.',
        legalBasis: 'NIRC VAT Provisions',
      });
    } else if (taxType === 'Percentage Tax') {
      items.push({
        id: 'tax_pct_returns',
        title: 'Quarterly Percentage Tax Returns (BIR Form 2551Q) at Gross Receipts Schedule',
        section: 'tax_type',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga return na nagpapakita ng gross sales o receipts para sa non-VAT business.',
        whyRequiredFil: 'Sumusuporta sa beripikasyon ng Percentage Tax liability.',
        whereToObtainFil: 'Tax file ng negosyo.',
        supportsGroundFil: 'Percentage Tax Assessment.',
        legalBasis: 'NIRC Percentage Tax Provisions',
      });
    } else if (taxType === 'Excise Tax') {
      items.push({
        id: 'tax_excise_returns',
        title: 'Excise Tax Returns (BIR Form 2200 Series) at Removal/Production Permits',
        section: 'tax_type',
        level: 'Kinakailangan lamang kung naaangkop',
        descriptionFil: 'Mga kaukulang dokumento ng excise tax removal at pagbabayad.',
        whyRequiredFil: 'Pinatutunayan ang dami at halaga ng mga produktong saklaw ng excise tax.',
        whereToObtainFil: 'BIR Excise LT/RDO records.',
        supportsGroundFil: 'Excise Tax Assessment.',
        legalBasis: 'NIRC Excise Tax Provisions',
      });
    } else if (taxType === 'Documentary Stamp Tax') {
      items.push({
        id: 'tax_dst_returns',
        title: 'Documentary Stamp Tax Returns (BIR Form 2000/2000-OT) at Kopya ng mga Instrumento',
        section: 'tax_type',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Mga kontrata, loan agreements, o deed na pinatawan ng DST kasama ang returns.',
        whyRequiredFil: 'Upang masuri ang tamang tax base at pagkaka-uri ng instrumento.',
        whereToObtainFil: 'Legal/accounting files ng negosyo.',
        supportsGroundFil: 'Documentary Stamp Tax Assessment.',
        legalBasis: 'NIRC Title VII (DST)',
      });
    } else if (taxType === 'Withholding Tax (May Espesyal na Restriksyon)') {
      items.push({
        id: 'tax_wt_exception',
        title: 'Legal Memorandum sa Eksepsiyon ng Withholding Tax at Withholding Returns (1601-EQ/1601-C)',
        section: 'tax_type',
        level: 'Pangunahing kinakailangan',
        descriptionFil: 'Espesyal na legal na patunay na may makatwirang pagdududa sa mismong obligasyong mag-withhold.',
        whyRequiredFil: 'Ang withholding tax ay hindi eligible sa compromise kung walang matibay na statutory exception.',
        whereToObtainFil: 'Inihahanda ng tax lawyer/CPA kasama ng mga kontrata at returns.',
        supportsGroundFil: 'Statutory Exception para sa Withholding Tax.',
        legalBasis: 'RR No. 30-2002, Sec. 2',
      });
    }
  });

  // 6. Industry-Specific Conditional Supporting Documents
  const sector = state.businessProfile.businessSector;
  if (sector && INDUSTRY_DOCUMENTS_MAP[sector]) {
    INDUSTRY_DOCUMENTS_MAP[sector].forEach((docTmpl) => {
      items.push({
        id: docTmpl.id,
        title: docTmpl.title,
        section: 'industry',
        level: docTmpl.level,
        descriptionFil: docTmpl.descriptionFil,
        whyRequiredFil: `Sumusuportang dokumento batay sa sektor ng negosyo (${sector}). Hindi lahat ng halimbawa ay unibersal na sapilitan—gamitin ayon sa aktwal na operasyon.`,
        whereToObtainFil: docTmpl.whereToObtainFil,
        supportsGroundFil: `Patunay sa operasyon ng negosyo (${sector}).`,
        legalBasis: 'Supplementary Industry Evidence (RR No. 30-2002)',
      });
    });
  }

  return items;
}
