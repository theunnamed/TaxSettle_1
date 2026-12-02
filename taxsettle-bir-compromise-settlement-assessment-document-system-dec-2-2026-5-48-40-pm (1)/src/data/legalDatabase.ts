import {
  BusinessOrganization,
  BusinessSector,
  CoveredTaxType,
  LegalCitationTrace,
  OperationStatus,
  ScreeningCircumstanceId,
  TaxpayerType,
  DocumentRequirementLevel,
} from '../types/taxsettle';

export const CHECKLIST_VERSION = 'v2026.1-RR30-2002';
export const LAST_LEGAL_VERIFICATION_DATE = 'Mayo 2026 (Beripikado laban sa RR No. 30-2002, RR No. 9-2013, at RR No. 8-2004)';

export const OFFICIAL_BIR_LINKS = {
  homepage: 'https://www.bir.gov.ph/',
  formsDirectory: 'https://www.bir.gov.ph/bir-forms',
  paymentForms: 'https://www.bir.gov.ph/bir-forms#payment-forms',
  incomeTaxForms: 'https://www.bir.gov.ph/bir-forms#income-tax',
  vatForms: 'https://www.bir.gov.ph/bir-forms#vat',
  percentageTaxForms: 'https://www.bir.gov.ph/bir-forms#percentage-tax',
  exciseTaxForms: 'https://www.bir.gov.ph/bir-forms#excise-tax',
  withholdingTaxForms: 'https://www.bir.gov.ph/bir-forms#withholding-tax',
  dstForms: 'https://www.bir.gov.ph/bir-forms#doc-stamp-tax',
  revenueRegulations: 'https://www.bir.gov.ph/revenue-issuances-details',
  eAppointmentRdo59: 'https://web-services.bir.gov.ph/eappointment/',
  supremeCourtRr302002: 'https://elibrary.judiciary.gov.ph/',
};

export const RDO_59_DIRECTORY = {
  officeName: 'BIR Revenue District Office No. 59 – Lipa City, East Batangas',
  address: 'BIR Building, Barangay Marawoy, Lipa City, Batangas, Philippines',
  email: 'rdo_59@bir.gov.ph',
  sourceNote: 'Pinagmulan: BIR 2025 Tax Calendar at Opisyal na Direktoryo ng BIR. Tiyaking beripikahin ang mga numero bago makipagtransaksiyon.',
  appointmentNote:
    'Paalala sa eAppointment: Ang RDO 59 eAppointment portal ay may mga nakatakdang kategorya ng serbisyo lamang. Hindi awtomatikong nakalista ang Compromise Settlement sa appointment portal; makipag-ugnayan muna nang direkta sa RDO 59 upang makumpirma ang tamang tanggapan, proseso ng pagsusumite, at iskedyul.',
  contacts: [
    { label: 'RDO Office / ONETT', number: '(043) 756-3806' },
    { label: 'ARDO Office', number: '(043) 756-2454' },
    { label: 'Assessment Section', number: '(043) 756-6954' },
    { label: 'Client Support Services', number: '(043) 757-2657' },
    { label: 'Collection Section', number: '(043) 333-9443' },
  ],
};

export const LEGAL_AUTHORITIES: Record<string, LegalCitationTrace> = {
  NIRC_204A: {
    issuance: 'Section 204(A), National Internal Revenue Code (NIRC), as amended',
    section: 'Section 204(A)',
    title: 'Authority of the Commissioner to Compromise Internal Revenue Taxes',
    summaryFil:
      'Nagbibigay ng kapangyarihan sa Commissioner of Internal Revenue na makipag-kompromiso sa pagbabayad ng buwis kapag may makatwirang pagdududa sa bisa ng assessment (Doubtful Validity) o malinaw na kawalan ng kakayahang magbayad (Financial Incapacity).',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_30_2002_SEC2: {
    issuance: 'Revenue Regulations No. 30-2002',
    section: 'Section 2',
    title: 'Cases Which May Be Compromised and Exceptions',
    summaryFil:
      'Nagtatakda kung aling mga kaso sa buwis ang maaaring isailalim sa compromise settlement (gaya ng delinquent accounts, pending protests, civil at collection cases) at kung alin ang mga hindi pinahihintulutan (gaya ng withholding tax maliban sa tiyak na eksepsiyon, kasong may fraud, at mga kasong kriminal na naisampa na sa hukuman).',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_30_2002_SEC3: {
    issuance: 'Revenue Regulations No. 30-2002',
    section: 'Section 3',
    title: 'Basis for Acceptance of Compromise Settlement',
    summaryFil:
      'Naglalahad ng mga tiyak na legal at factual na batayan para sa Doubtful Validity (hal. arbitrary assessment, jeopardy assessment, hindi natanggap na notice, depektibong demand, kuwestiyonableng waiver) at Financial Incapacity (hal. dissolution, non-operation, capital impairment >= 50%, zero/negative net worth, insolvency).',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_30_2002_SEC4: {
    issuance: 'Revenue Regulations No. 30-2002',
    section: 'Section 4',
    title: 'Prescribed Minimum Compromise Rates',
    summaryFil:
      'Nagtatakda ng minimum na porsiyento ng basic assessed tax: 40% para sa Doubtful Validity, at 10%, 20%, o 40% para sa Financial Incapacity depende sa tiyak na kategorya ng kalagayan.',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_30_2002_SEC5: {
    issuance: 'Revenue Regulations No. 30-2002',
    section: 'Section 5',
    title: 'Documentary Requirements for Financial Incapacity',
    summaryFil:
      'Nag-uutos ng mga tiyak na dokumento tulad ng written waiver of bank-deposit secrecy, sworn statement na walang TCC o pending refund claim, audited financial statements, SEC Notice of Dissolution, employer salary certification, o court declaration ng insolvency.',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_9_2013: {
    issuance: 'Revenue Regulations No. 9-2013',
    section: 'Amending Section 6 of RR No. 30-2002',
    title: 'Payment of Compromise Offer Upon Filing',
    summaryFil:
      'Nag-aatas na ang buong halagang iniaalok sa compromise settlement ay dapat bayaran agad sa oras ng pagsusumite ng aplikasyon. Hindi ipoproseso ang aplikasyon kung walang buong bayad. Kung hindi maaprubahan, ibabawas ang ibinayad mula sa kabuuang utang sa buwis.',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
  RR_8_2004: {
    issuance: 'Revenue Regulations No. 8-2004',
    section: 'Amending Approval Procedures of RR No. 30-2002',
    title: 'Evaluation Board and Approval Authority',
    summaryFil:
      'Naglilinaw sa mga pamamaraan ng pag-apruba sa pamamagitan ng National Evaluation Board (NEB) o Regional Evaluation Board (REB) depende sa halaga ng basic tax at kung mas mababa sa minimum rate ang hinihiling.',
    officialUrl: OFFICIAL_BIR_LINKS.revenueRegulations,
    lastVerified: 'Mayo 2026',
  },
};

export const SCREENING_CIRCUMSTANCES: {
  id: ScreeningCircumstanceId;
  label: string;
  relevanceFil: string;
}[] = [
  {
    id: 'has_fan',
    label: 'May natanggap akong Final Assessment Notice (FAN).',
    relevanceFil:
      'Mahalaga ito dahil ang FAN ay nagtatakda ng pormal na pananagutan sa buwis at panimula ng reglementary period para sa protesta o posibleng compromise under Section 2 ng RR No. 30-2002.',
  },
  {
    id: 'has_fdda',
    label: 'May natanggap akong Final Decision on Disputed Assessment (FDDA).',
    relevanceFil:
      'Ipinapakita nito ang pinal na desisyon ng BIR sa administrative protest at nakatutulong upang matukoy kung ang kaso ay sakop pa ng administrative remedy o delinquent account.',
  },
  {
    id: 'delinquent_account',
    label: 'Mayroon akong delinquent tax account.',
    relevanceFil:
      'Sa ilalim ng Section 2 ng RR No. 30-2002, ang mga delinquent accounts ay kabilang sa mga kasong maaaring isaalang-alang para sa compromise settlement kung may sapat na legal na batayan.',
  },
  {
    id: 'pending_protest',
    label: 'May nakabinbing administrative protest matapos matanggap ang FAN.',
    relevanceFil:
      'Ang mga kasong nasa ilalim ng administrative protest ay maaaring ipasuri para sa compromise settlement lalo na kung may makatwirang legal o factual na batayan (Doubtful Validity).',
  },
  {
    id: 'civil_case',
    label: 'May kasong sibil tungkol sa buwis na nakabinbin sa hukuman.',
    relevanceFil:
      'Ang mga civil tax cases na dinidinig sa hukuman ay maaari ring saklawin ng compromise settlement bago maging pinal ang hatol, depende sa pagsusuri ng BIR at ng hukuman.',
  },
  {
    id: 'collection_case',
    label: 'May collection case na isinampa sa hukuman.',
    relevanceFil:
      'Maaaring suriin ang collection case para sa compromise settlement upang mabayaran ang kwalipikadong halaga nang may pagsang-ayon ng BIR at kaukulang legal clearance.',
  },
  {
    id: 'non_excluded_criminal',
    label: 'May kaugnay na kasong kriminal na hindi pa saklaw ng mga ipinagbabawal na kaso.',
    relevanceFil:
      'Kung hindi pa naisasampa sa hukuman at hindi kinasasangkutan ng criminal tax fraud, maaari pa itong isailalim sa paunang beripikasyon sa ilalim ng Section 2 ng RR No. 30-2002.',
  },
  {
    id: 'other_liability',
    label: 'May iba pang pananagutang buwis na nais kong ipasuri.',
    relevanceFil:
      'Gagamitin ang karagdagang detalye ng iyong buwis upang matiyak kung saklaw ito ng internal revenue taxes na maaaring i-compromise.',
  },
];

export const EXCLUSION_WARNINGS = [
  {
    title: 'Mga Kaso ng Withholding Tax',
    detail:
      'Sa pangkalahatan, ang withholding tax ay hindi maaaring i-compromise dahil ito ay perang ipinagkatiwala lamang sa withholding agent. Eksepsiyon lamang kung may malinaw na legal na batayan na nagdududa sa mismong obligasyong mag-withhold (RR No. 30-2002, Sec. 2).',
  },
  {
    title: 'Mga Assessment na May Kinalaman sa Pandaraya (Fraud)',
    detail:
      'Hindi pinapayagan ang compromise settlement kung may pormal na natuklasang pandaraya sa buwis o criminal tax fraud sa assessment.',
  },
  {
    title: 'Mga Kasong Kriminal na Naisampa na sa Hukuman',
    detail:
      'Ang mga kasong kriminal sa buwis na naisampa na sa hukuman at iba pang ipinagbabawal na kasong kriminal ay hindi saklaw ng compromise settlement.',
  },
  {
    title: 'Iba Pang Kasong Hayagang Ipinagbabawal ng Batas at Regulasyon',
    detail:
      'Kabilang dito ang mga kasong may pinal nang hatol ng hukuman, mga estate tax case na ibinabatay lamang sa financial incapacity (maliban kung pinapayagan ng tiyak na batas), at mga hindi internal revenue tax.',
  },
];

export const BUSINESS_SECTORS: BusinessSector[] = [
  'Agribusiness at Pagsasaka',
  'Pagtitingi at Pakyawan (Retail and Wholesale)',
  'Propesyonal na Serbisyo',
  'Pagmamanupaktura',
  'Konstruksyon',
  'Akomodasyon at Panuluyan',
  'Pagkain at Inumin',
  'Transportasyon at Logistics',
  'Kalusugan at Serbisyong Medikal',
  'Edukasyon at Pagsasanay',
  'Real Estate at Paupahang Negosyo',
  'Information Technology at Digital Services',
  'Iba pang Industriya',
];

export const TAXPAYER_TYPES: TaxpayerType[] = [
  'Indibidwal',
  'Korporasyon',
  'Partnership',
  'Cooperative',
  'Iba pang hindi-indibidwal na entidad',
];

export const BUSINESS_ORGANIZATIONS: BusinessOrganization[] = [
  'Sole Proprietorship',
  'Partnership',
  'Corporation',
  'Cooperative',
  'Other',
];

export const OPERATION_STATUSES: OperationStatus[] = [
  'Aktibong Nagnenegosyo',
  'Pansamantalang Hindi Nag-o-operate',
  'Hindi na Nag-o-operate',
  'Pormal nang Nabuwag',
  'Nasa Proseso ng Pagsasara',
  'Idineklarang Insolvent o Bankrupt',
];

export const COVERED_TAX_TYPES: {
  value: CoveredTaxType;
  note: string;
  restricted?: boolean;
}[] = [
  {
    value: 'Income Tax',
    note: 'Buwis sa kita ng indibidwal, korporasyon, o partnership (Section 204(A) NIRC).',
  },
  {
    value: 'Value-Added Tax (VAT)',
    note: 'Buwis sa pagbebenta ng mga produkto at serbisyo na saklaw ng VAT.',
  },
  {
    value: 'Percentage Tax',
    note: 'Buwis sa porsiyento para sa mga non-VAT registered taxpayers.',
  },
  {
    value: 'Excise Tax',
    note: 'Saklaw ng compromise settlement alinsunod sa mga espesyal na limitasyon at alituntunin ng RR No. 30-2002.',
  },
  {
    value: 'Documentary Stamp Tax',
    note: 'Buwis sa mga dokumento, instrumento, at kasunduan na sakop ng NIRC.',
  },
  {
    value: 'Iba pang Internal Revenue Tax na Saklaw ng Regulasyon',
    note: 'Ibang internal revenue tax na tuwirang sakop ng BIR compromise settlement rules (hindi kasama ang LGU local taxes o customs duties).',
  },
  {
    value: 'Withholding Tax (May Espesyal na Restriksyon)',
    note: 'Pangkalahatang EXCLUDED sa compromise settlement maliban kung may malinaw na legal na batayan na nagdududa sa mismong obligasyon na mag-withhold.',
    restricted: true,
  },
];

export const FINANCIAL_INCAPACITY_CATEGORIES: {
  id:
    | 'employed_qualifying_salary'
    | 'individual_no_income'
    | 'zero_net_worth'
    | 'negative_net_worth'
    | 'dissolved_corporation'
    | 'non_operating_3_plus_years'
    | 'non_operating_less_3_years'
    | 'capital_impairment_50_plus'
    | 'insolvent_or_bankrupt';
  label: string;
  ratePercent: number;
  legalNote: string;
}[] = [
  {
    id: 'employed_qualifying_salary',
    label:
      'Indibidwal na may kita mula sa trabaho na pasok sa itinakdang salary threshold at walang ibang leviable o distrainable assets maliban sa family home',
    ratePercent: 10,
    legalNote:
      'RR No. 30-2002, Sec. 4.1.1(a): Tiyakin sa BIR ang kasalukuyang itinakdang threshold dahil ang mga halagang nakasaad sa orihinal na regulasyon ay historical figures.',
  },
  {
    id: 'individual_no_income',
    label: 'Indibidwal na walang anumang pinagkukunan ng kita (No source of income)',
    ratePercent: 10,
    legalNote: 'RR No. 30-2002, Sec. 4.1.1(b) — 10% minimum compromise rate ng basic assessed tax.',
  },
  {
    id: 'zero_net_worth',
    label: 'Zero Net Worth (Pantay ang Adjusted Assets at Adjusted Liabilities)',
    ratePercent: 10,
    legalNote: 'RR No. 30-2002, Sec. 4.1.3.1 — 10% minimum compromise rate.',
  },
  {
    id: 'negative_net_worth',
    label: 'Negative Net Worth (Mas mataas ang Adjusted Liabilities kaysa Adjusted Assets)',
    ratePercent: 10,
    legalNote: 'RR No. 30-2002, Sec. 4.1.3.2 — 10% minimum compromise rate.',
  },
  {
    id: 'dissolved_corporation',
    label: 'Pormal nang nabuwag na korporasyon (Dissolved Corporation)',
    ratePercent: 20,
    legalNote: 'RR No. 30-2002, Sec. 4.1.2(a) — 20% minimum compromise rate.',
  },
  {
    id: 'non_operating_3_plus_years',
    label: 'Kompanyang hindi na nag-o-operate nang hindi bababa sa tatlong (3) taon',
    ratePercent: 10,
    legalNote: 'RR No. 30-2002, Sec. 4.1.2(c) — 10% minimum compromise rate.',
  },
  {
    id: 'non_operating_less_3_years',
    label: 'Kompanyang hindi na nag-o-operate nang wala pang tatlong (3) taon',
    ratePercent: 20,
    legalNote: 'RR No. 30-2002, Sec. 4.1.2(b) — 20% minimum compromise rate.',
  },
  {
    id: 'capital_impairment_50_plus',
    label:
      'May pagkabawas sa orihinal na puhunan na hindi bababa sa 50% dahil sa surplus o earnings deficit (Capital Impairment >= 50%)',
    ratePercent: 40,
    legalNote: 'RR No. 30-2002, Sec. 4.1.2(d) — 40% minimum compromise rate.',
  },
  {
    id: 'insolvent_or_bankrupt',
    label: 'Idineklarang Insolvent o Bankrupt ng may kakayahang hukuman o awtoridad',
    ratePercent: 20,
    legalNote:
      'RR No. 30-2002, Sec. 4.1.2(e) — 20% minimum rate, napapailalim sa mga tiyak na kondisyon ng pagiging insolvent.',
  },
];

export interface IndustryDocTemplate {
  id: string;
  title: string;
  level: DocumentRequirementLevel;
  descriptionFil: string;
  whereToObtainFil: string;
}

export const INDUSTRY_DOCUMENTS_MAP: Record<BusinessSector, IndustryDocTemplate[]> = {
  'Agribusiness at Pagsasaka': [
    {
      id: 'ind_agri_income',
      title: 'Farm Income and Expense Records (Talaan ng Kita at Gastos sa Sakahan)',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Nagpapakita ng aktwal na benta ng ani at mga gastos sa pagtatanim o pag-aalaga.',
      whereToObtainFil: 'Sariling talaan ng bookkeeping o accounting records ng sakahan.',
    },
    {
      id: 'ind_agri_harvest',
      title: 'Crop Production and Harvest Records (Talaan ng Produksiyon at Ani)',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Nagpapatunay sa dami ng produksiyon at posibleng pagbaba ng ani o pagkalugi.',
      whereToObtainFil: 'Farm operations logbook o kooperatiba ng magsasaka.',
    },
    {
      id: 'ind_agri_invoices',
      title: 'Purchase and Sales Invoices',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Opisyal na resibo ng pagbili ng binhi/pataba at pagbebenta ng produkto.',
      whereToObtainFil: 'Kopya ng mga naibigay at natanggap na resibo ng negosyo.',
    },
    {
      id: 'ind_agri_inventory',
      title: 'Inventory of Agricultural Products',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Listahan ng natitirang imbentaryo ng mga produktong agrikultural.',
      whereToObtainFil: 'Year-end o kasalukuyang inventory sheet ng negosyo.',
    },
    {
      id: 'ind_agri_equipment',
      title: 'Equipment and Machinery Schedules',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Listahan at halaga ng mga traktora at makinarya para sa pagtatasa ng ari-arian.',
      whereToObtainFil: 'Fixed asset register o accounting schedules.',
    },
    {
      id: 'ind_agri_land',
      title: 'Land Lease or Ownership Documents',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Kontrata ng upa sa lupa o titulo upang patunayan ang gastos o asset ownership.',
      whereToObtainFil: 'Kontrata mula sa may-ari ng lupa o Registry of Deeds.',
    },
    {
      id: 'ind_agri_permits',
      title: 'Production Cost Records at Kaugnay na Permits/Registrations',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Detalye ng gastos sa produksiyon at mga rehistro mula sa DA o LGU kung kinakailangan.',
      whereToObtainFil: 'Lokal na pamahalaan o Department of Agriculture.',
    },
  ],
  'Pagtitingi at Pakyawan (Retail and Wholesale)': [
    {
      id: 'ind_ret_sales',
      title: 'Sales Journals at Point-of-Sale (POS) Summaries',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Detalyadong tala ng araw-araw o buwanang benta ng tindahan o bodega.',
      whereToObtainFil: 'POS system reports o BIR-registered books of accounts.',
    },
    {
      id: 'ind_ret_purchase',
      title: 'Purchase Journals at Supplier Invoices',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga resibo mula sa mga supplier upang patunayan ang halaga ng pinamiling paninda.',
      whereToObtainFil: 'Accounting records at file ng mga supplier receipts.',
    },
    {
      id: 'ind_ret_inventory',
      title: 'Inventory Records at Stock Count Reports',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Nagpapakita ng halaga ng natitirang paninda at posibleng pagbagal ng benta.',
      whereToObtainFil: 'Warehouse o store physical inventory count.',
    },
    {
      id: 'ind_ret_recon',
      title: 'Sales Reconciliation at Accounts Receivable/Payable Schedules',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Pagtutugma ng deklaradong benta laban sa mga natitirang pautang at utang sa supplier.',
      whereToObtainFil: 'Bookkeeper o accountant ng negosyo.',
    },
  ],
  'Propesyonal na Serbisyo': [
    {
      id: 'ind_prof_contracts',
      title: 'Service Contracts at Billing Statements',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Nagpapatunay ng mga kasunduan at aktwal na sinisingil na bayad sa mga kliyente.',
      whereToObtainFil: 'Kopya ng mga pinirmahang kontrata at billing file.',
    },
    {
      id: 'ind_prof_fees',
      title: 'Professional Fee Records at Collection Reports',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Talaan ng nakolektang professional fees laban sa mga hindi pa nababayarang singil.',
      whereToObtainFil: 'Cash receipts book at bank deposit records.',
    },
    {
      id: 'ind_prof_clients',
      title: 'Client Transaction Schedules at Expense Records',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Buod ng bawat transaksiyon ng kliyente at mga operasyonal na gastos.',
      whereToObtainFil: 'Bookkeeping ledger at resibo ng mga gastos.',
    },
    {
      id: 'ind_prof_prc',
      title: 'Relevant Professional Registration or Accreditation (hal. PRC ID)',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Nagpapatunay ng propesyonal na pagkakakilanlan o lisensiya ng aplikante.',
      whereToObtainFil: 'Professional Regulation Commission (PRC) o kaukulang ahensiya.',
    },
  ],
  Pagmamanupaktura: [
    {
      id: 'ind_mfg_inv',
      title: 'Raw Material, Work-in-Process, at Finished Goods Inventory',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Kompletong tala ng imbentaryo sa iba’t ibang yugto ng pagmamanupaktura.',
      whereToObtainFil: 'Factory inventory system at year-end schedules.',
    },
    {
      id: 'ind_mfg_cogm',
      title: 'Cost of Goods Manufactured Schedules at Production Cost Statements',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Nagpapakita ng direktang materyales, sahod, at factory overhead.',
      whereToObtainFil: 'Cost accounting records ng kompanya.',
    },
    {
      id: 'ind_mfg_prod',
      title: 'Production Reports at Machinery/Equipment Records',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Tala ng produksiyon at listahan ng mga makinarya para sa pagtatasa ng ari-arian.',
      whereToObtainFil: 'Plant operations at fixed asset schedule.',
    },
    {
      id: 'ind_mfg_invoices',
      title: 'Supplier and Customer Invoices',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Opisyal na dokumento ng pagbili ng hilaw na materyales at pagbenta ng yaring produkto.',
      whereToObtainFil: 'Sales at purchasing department files.',
    },
  ],
  Konstruksyon: [
    {
      id: 'ind_con_contracts',
      title: 'Construction Contracts at Subcontractor Agreements',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga kontrata sa proyekto na nagpapakita ng presyo, saklaw, at mga subcontractor.',
      whereToObtainFil: 'Legal o project management files.',
    },
    {
      id: 'ind_con_billing',
      title: 'Progress Billings at Project Accomplishment Reports',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Nagpapakita ng porsiyento ng natapos na proyekto at tamang panahon ng pagkilala sa kita.',
      whereToObtainFil: 'Engineering department at billing records.',
    },
    {
      id: 'ind_con_retention',
      title: 'Retention Money Schedules at Accounts Receivable Schedules',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Tala ng mga pondong naka-hold pa ng kliyente at mga hindi pa nakokolektang bayad.',
      whereToObtainFil: 'Accounting schedule ng mga proyekto.',
    },
    {
      id: 'ind_con_materials',
      title: 'Materials Purchase Records at Project Expense Breakdowns',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Mga resibo ng semento, bakal, at gastos sa paggawa para sa bawat proyekto.',
      whereToObtainFil: 'Project cost ledger.',
    },
  ],
  'Akomodasyon at Panuluyan': [
    {
      id: 'ind_acc_occ',
      title: 'Occupancy Reports at Booking Summaries',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Nagpapakita ng aktwal na antas ng okupasyon at posibleng pagbaba ng bisita.',
      whereToObtainFil: 'Property management system (PMS) o front-desk logs.',
    },
    {
      id: 'ind_acc_billing',
      title: 'Guest Billing Records at Room Revenue Schedules',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Opisyal na tala ng kita mula sa mga kuwarto at singil sa bisita.',
      whereToObtainFil: 'Accounting department ng hotel o resort.',
    },
    {
      id: 'ind_acc_ota',
      title: 'Online Booking Platform Statements (hal. Agoda, Airbnb, Booking.com)',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Nagpapatunay ng mga benta at komisyon mula sa mga online travel platforms.',
      whereToObtainFil: 'Merchant dashboard ng kaukulang booking platform.',
    },
    {
      id: 'ind_acc_fb',
      title: 'Food and Beverage Sales Records at Operating Expense Records',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Karagdagang tala kung may kainan o serbisyong pagkain sa loob ng pasilidad.',
      whereToObtainFil: 'POS at accounting ledger ng pasilidad.',
    },
  ],
  'Pagkain at Inumin': [
    {
      id: 'ind_fb_sales',
      title: 'Daily Sales Summaries at POS Reports',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Buod ng pang-araw-araw na benta mula sa cash register o POS.',
      whereToObtainFil: 'BIR-accredited POS Z-reading reports.',
    },
    {
      id: 'ind_fb_inv',
      title: 'Food Inventory, Purchase Invoices, at Cost of Sales Schedules',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Tala ng biniling sangkap at halaga ng mga naibentang pagkain.',
      whereToObtainFil: 'Kitchen inventory at supplier receipts.',
    },
    {
      id: 'ind_fb_delivery',
      title: 'Delivery Platform Sales Reports (hal. GrabFood, foodpanda)',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Payout statements na nagpapakita ng gross sales at platform commissions.',
      whereToObtainFil: 'Merchant portal ng delivery partner.',
    },
    {
      id: 'ind_fb_spoilage',
      title: 'Waste and Spoilage Records',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Nagpapatunay ng pagkalugi dahil sa nasirang pagkain o imbentaryo.',
      whereToObtainFil: 'Daily kitchen wastage log.',
    },
  ],
  'Transportasyon at Logistics': [
    {
      id: 'ind_tr_trips',
      title: 'Trip and Delivery Records at Proof of Service',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Waybills, delivery receipts, at trip tickets na nagpapatunay ng biyahe.',
      whereToObtainFil: 'Dispatch office at operations file.',
    },
    {
      id: 'ind_tr_freight',
      title: 'Freight Billing Documents at Customer Contracts',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga kontrata at singil sa paghahatid ng kargamento.',
      whereToObtainFil: 'Billing department ng logistics company.',
    },
    {
      id: 'ind_tr_fuel',
      title: 'Fuel Expense Schedules at Vehicle Maintenance Records',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Mga resibo ng krudo, toll, at pagkukumpuni ng mga sasakyan.',
      whereToObtainFil: 'Fleet management logs at resibo ng gastos.',
    },
    {
      id: 'ind_tr_vehicles',
      title: 'Vehicle Inventory (OR/CR at Asset Schedule)',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Listahan ng mga sasakyan ng negosyo at kasalukuyang halaga nito.',
      whereToObtainFil: 'Asset register at LTO registration copies.',
    },
  ],
  'Kalusugan at Serbisyong Medikal': [
    {
      id: 'ind_med_billing',
      title: 'Service Billing Records at Collection Reports',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Tala ng mga singil sa pasyente at aktwal na nakolektang bayad.',
      whereToObtainFil: 'Clinic o hospital billing system.',
    },
    {
      id: 'ind_med_fees',
      title: 'Professional Fee Schedules',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Paghihiwalay ng kita ng klinika at kita ng mga doktor.',
      whereToObtainFil: 'Accounting department ng klinika.',
    },
    {
      id: 'ind_med_inv',
      title: 'Medical Supply Inventory, Equipment Records, at Purchase Invoices',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Tala ng gamot, kagamitang medikal, at mga resibo mula sa supplier.',
      whereToObtainFil: 'Pharmacy/supply log at fixed asset list.',
    },
  ],
  'Edukasyon at Pagsasanay': [
    {
      id: 'ind_edu_enroll',
      title: 'Enrollment Records at Tuition Billing Schedules',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Listahan ng mga estudyante at kaukulang matrikula bawat semestre.',
      whereToObtainFil: 'Registrar at accounting office ng paaralan.',
    },
    {
      id: 'ind_edu_collect',
      title: 'Collection Reports at Learning Service Revenue Records',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Tala ng aktwal na bayad at mga diskwento o scholarship.',
      whereToObtainFil: 'Cashier at financial records ng paaralan.',
    },
    {
      id: 'ind_edu_contracts',
      title: 'Training Contracts at Expense Schedules',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Mga kasunduan sa pagsasanay at gastos sa mga guro o pasilidad.',
      whereToObtainFil: 'Administration files ng training center.',
    },
  ],
  'Real Estate at Paupahang Negosyo': [
    {
      id: 'ind_re_lease',
      title: 'Lease Contracts at Rental Schedules',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga pinirmahang kontrata ng upa at iskedyul ng buwanang singilin.',
      whereToObtainFil: 'Property administration office.',
    },
    {
      id: 'ind_re_ownership',
      title: 'Property Ownership Records (TCT / CCT / Tax Declaration)',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Nagpapatunay ng pagmamay-ari ng lupa o gusali para sa tamang pagtatasa ng ari-arian.',
      whereToObtainFil: 'Registry of Deeds o City/Municipal Assessor’s Office.',
    },
    {
      id: 'ind_re_reports',
      title: 'Rental Collection Reports, Property Expense Schedules, at Sale/Lease Transaction Records',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Nagpapakita ng aktwal na nakolektang upa, hindi nabayarang upa, at gastos sa pagpapanatili.',
      whereToObtainFil: 'Accounting ledger ng real estate business.',
    },
  ],
  'Information Technology at Digital Services': [
    {
      id: 'ind_it_contracts',
      title: 'Client Service Agreements at Software Service Billing Records',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga kontrata sa kliyente at tala ng paniningil sa mga serbisyong IT.',
      whereToObtainFil: 'Client management system at invoicing archive.',
    },
    {
      id: 'ind_it_subs',
      title: 'Subscription Revenue Reports at Platform Transaction Summaries',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Buod ng kita mula sa SaaS subscriptions o digital platforms.',
      whereToObtainFil: 'Billing dashboard at platform analytics.',
    },
    {
      id: 'ind_it_gateway',
      title: 'Payment Gateway Statements at Operating Expense Schedules',
      level: 'Karagdagang sumusuportang dokumento',
      descriptionFil: 'Pahayag mula sa PayMongo, Stripe, PayPal, o bangko at gastos sa server/software.',
      whereToObtainFil: 'Payment gateway merchant dashboard at accounting records.',
    },
  ],
  'Iba pang Industriya': [
    {
      id: 'ind_other_sales',
      title: 'Pangunahing Talaan ng Benta, Resibo, at Kontrata ng Negosyo',
      level: 'Pangunahing kinakailangan',
      descriptionFil: 'Mga dokumentong nagpapatunay sa operasyon at kita ng iyong tiyak na industriya.',
      whereToObtainFil: 'Opisyal na bookkeeping at operational files ng negosyo.',
    },
    {
      id: 'ind_other_exp',
      title: 'Talaan ng mga Gastos at Imbentaryo (kung naaangkop)',
      level: 'Kinakailangan lamang kung naaangkop',
      descriptionFil: 'Sumusuportang talaan ng mga gastusin o ari-arian ng negosyo.',
      whereToObtainFil: 'Accounting records ng negosyo.',
    },
  ],
};

export const FILING_GUIDE_STEPS: {
  step: number;
  title: string;
  description: string;
  legalNote?: string;
}[] = [
  {
    step: 1,
    title: 'Suriin ang Paunang Pagsusuri at Napiling Legal na Batayan',
    description:
      'Tiyaking malinaw kung ang iyong aplikasyon ay nakabatay lamang sa iisang prinsipal na batayan (Doubtful Validity o Financial Incapacity) at walang naaangkop na eksepsiyon.',
  },
  {
    step: 2,
    title: 'Tipunin ang Lahat ng Pangunahin at Sumusuportang Dokumento',
    description:
      'Ihanda ang mga nakalistang dokumento sa iyong personalized checklist, kabilang ang mga mandatory affidavits at financial schedules kung kinakailangan.',
  },
  {
    step: 3,
    title: 'Ihanda ang Nakasulat na Alok (Written Offer for Compromise) at Paliwanag',
    description:
      'Gumawa ng pormal na liham na nagsasaad ng mga pangyayari, legal na batayan sa ilalim ng Section 204(A) NIRC at RR No. 30-2002, at ang eksaktong halagang iniaalok.',
  },
  {
    step: 4,
    title: 'Kumpirmahin ang Tamang Tanggapan ng BIR at Awtoridad na Mag-aapruba',
    description:
      'I-verify sa iyong RDO (hal. RDO No. 59 Lipa City) ang tamang receiving section. Ang pag-apruba ay hindi laging nasa lokal na RDO lamang—nakasalalay ito sa statutory approval structure ng Regional Evaluation Board (REB) o National Evaluation Board (NEB) sa ilalim ng RR No. 8-2004.',
    legalNote: 'RR No. 8-2004 / RR No. 30-2002',
  },
  {
    step: 5,
    title: 'Beripikahin ang Minimum na Halaga ng Compromise',
    description:
      'Tiyaking tama ang pagkalkula para sa bawat uri ng buwis at panahon ng assessment gamit ang naaangkop na porsiyento (10%, 20%, o 40% ng basic assessed tax).',
  },
  {
    step: 6,
    title: 'Bayaran nang Buo ang Halagang Iniaalok sa Oras ng Pagsusumite',
    description:
      'Alinsunod sa RR No. 9-2013, ang buong halagang iniaalok ay dapat bayaran agad upon filing sa Authorized Agent Bank (AAB) o Revenue Collection Officer gamit ang kaukulang payment form. Hindi ipoproseso ang aplikasyon nang walang buong bayad.',
    legalNote: 'RR No. 9-2013',
  },
  {
    step: 7,
    title: 'Isumite ang Aplikasyon at Kumpletong Dokumento sa Tamang Tanggapan ng BIR',
    description:
      'Ipasa ang aplikasyon kasama ang opisyal na patunay ng pagbabayad at lahat ng kalakip na ebidensiya sa receiving unit ng RDO o kaukulang tanggapan ng BIR.',
  },
  {
    step: 8,
    title: 'Kumuha ng Opisyal na Patunay ng Pagtanggap (Receiving Copy / Acknowledgement)',
    description:
      'Tiyaking may stamp ng BIR receiving unit ang iyong kopya ng liham at checklist kasama ang petsa ng pagtanggap. Itago ang buong kopya ng aplikasyon at resibo ng bayad.',
  },
  {
    step: 9,
    title: 'Tumugon sa Mga Hiling para sa Karagdagang Dokumento',
    description:
      'Maging handa kung hihingi ang evaluating officer ng karagdagang paliwanag, reconciliation schedule, o beripikasyon ng bank waiver.',
  },
  {
    step: 10,
    title: 'Subaybayan ang Estado ng Aplikasyon sa Tamang Channel ng BIR',
    description:
      'Makipag-ugnayan sa Collection o Assessment Section ng iyong RDO upang malaman ang progreso ng evaluation ng REB o NEB.',
  },
  {
    step: 11,
    title: 'Hintayin ang Opisyal na Desisyon ng BIR',
    description:
      'Kung maaprubahan, ilalabas ang Certificate of Availment. Kung hindi maaprubahan, ang halagang ibinayad upon filing ay ibabawas sa iyong kabuuang natitirang pananagutan sa buwis (RR No. 9-2013).',
  },
];

export const FAQ_ITEMS: { question: string; answer: string; legalBasis: string }[] = [
  {
    question: 'Ano ang Compromise Settlement?',
    answer:
      'Ang BIR Compromise Settlement ay isang legal na remedyo sa ilalim ng Section 204(A) ng National Internal Revenue Code (NIRC) at RR No. 30-2002 kung saan maaaring bayaran ng kwalipikadong nagbabayad ng buwis ang isang pananagutan sa halagang mas mababa kaysa sa buong assessed liability, kapag may makatwirang batayan sa batas at aprubado ng BIR.',
    legalBasis: 'Section 204(A), NIRC; RR No. 30-2002',
  },
  {
    question: 'Ano ang pagkakaiba ng dalawang legal na batayan?',
    answer:
      'Sa Doubtful Validity, kinukuwestiyon ang mismong legal o factual na pagiging wasto ng assessment ng BIR (hal. arbitrary assessment, depektibong notice, o maling kuwenta na may dokumentadong ebidensiya). Sa Financial Incapacity, kinikilala ang buwis ngunit may sapat na ebidensiyang pinansiyal na walang kakayahan ang taxpayer na magbayad nang buo (hal. negative net worth, dissolution, o >=50% capital impairment). Isang pangunahing batayan lamang ang maaaring gamitin sa isang aplikasyon.',
    legalBasis: 'RR No. 30-2002, Section 3',
  },
  {
    question: 'Sino ang maaaring mag-apply?',
    answer:
      'Maaaring mag-apply ang mga indibidwal at hindi-indibidwal na nagbabayad ng buwis (tulad ng korporasyon, partnership, o cooperative) na may kwalipikadong tax liability (hal. delinquent account, pending administrative protest, civil/collection case) at pumapasa sa mga kondisyon ng Section 2 at Section 3 ng RR No. 30-2002.',
    legalBasis: 'RR No. 30-2002, Sections 2 & 3',
  },
  {
    question: 'Ano ang mga kasong hindi maaaring isailalim?',
    answer:
      'Hindi karaniwang pinapayagan ang mga kaso ng withholding tax (maliban kung may tiyak na legal na dudang sumasaklaw sa obligasyong mag-withhold), mga assessment na may natuklasang pandaraya (fraud), mga kasong kriminal na naisampa na sa hukuman, mga kasong may pinal nang hatol ng hukuman, at iba pang kasong hayagang ibinubukod ng batas at regulasyon.',
    legalBasis: 'RR No. 30-2002, Section 2',
  },
  {
    question: 'Paano kinakalkula ang compromise amount?',
    answer:
      'Kinakalkula ito sa bawat uri ng buwis at panahon ng assessment gamit ang pormulang: Minimum Compromise Amount = Basic Assessed Tax × Applicable Minimum Rate. Sa Doubtful Validity, ang minimum rate ay 40%. Sa Financial Incapacity, ito ay 10%, 20%, o 40% depende sa tiyak na kategorya sa Section 4 ng RR No. 30-2002. Hindi isinasama ang surcharge at interest maliban kung ang assessment ay binubuo lamang ng increments.',
    legalBasis: 'RR No. 30-2002, Section 4',
  },
  {
    question: 'Kailan kailangang magbayad?',
    answer:
      'Sa ilalim ng Revenue Regulations No. 9-2013, ang buong halagang iniaalok sa compromise settlement ay dapat bayaran agad sa oras ng pagsusumite (upon filing) ng aplikasyon. Hindi ipoproseso ng BIR ang aplikasyon kung walang patunay ng buong bayad ng iniaalok na halaga.',
    legalBasis: 'RR No. 9-2013',
  },
  {
    question: 'Ano ang mangyayari kung hindi maaprubahan?',
    answer:
      'Kung hindi maaprubahan ng BIR, REB, o NEB ang iyong aplikasyon para sa compromise settlement, hindi mawawala ang perang iyong ibinayad—ito ay awtomatikong ibabawas mula sa iyong kabuuang natitirang pananagutan sa buwis alinsunod sa RR No. 9-2013.',
    legalBasis: 'RR No. 9-2013',
  },
  {
    question: 'Saan isusumite ang aplikasyon?',
    answer:
      'Isinusumite ang aplikasyon at mga dokumento sa Revenue District Office (RDO) o tanggapan ng BIR kung saan nakarehistro ang taxpayer o kung saan nakabinbin ang assessment (hal. BIR RDO No. 59 sa Lipa City). Gayunpaman, ang pinal na pag-apruba ay nakasalalay sa Evaluation Board (REB o NEB) alinsunod sa RR No. 8-2004.',
    legalBasis: 'RR No. 30-2002 & RR No. 8-2004',
  },
  {
    question: 'Ano ang gagawin kung kulang ang dokumento?',
    answer:
      'Huwag munang magsumite kung kulang ang pangunahing dokumentong hinihingi ng BIR dahil maaari itong maging dahilan ng pagkaantala o pagtanggi. Gamitin ang personalized checklist ng TaxSettle upang makita kung saan kukunin ang bawat dokumento at makipag-ugnayan sa iyong RDO bago mag-file.',
    legalBasis: 'RR No. 30-2002, Section 5',
  },
];
