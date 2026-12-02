import { jsPDF } from 'jspdf';
import {
  AssessmentStatePayload,
  ChecklistDocumentItem,
  DeterminationResult,
} from '../types/taxsettle';
import {
  CHECKLIST_VERSION,
  FILING_GUIDE_STEPS,
  LAST_LEGAL_VERIFICATION_DATE,
  RDO_59_DIRECTORY,
} from '../data/legalDatabase';
import { calculateTaxCompromise } from './legalEngine';

export interface TrifoldExportInput {
  referenceNumber: string;
  state: AssessmentStatePayload;
  determination: DeterminationResult;
  checklist: ChecklistDocumentItem[];
}

function pdfSafe(text: string): string {
  return (text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-');
}

export function generateTrifoldChecklistPdf({
  referenceNumber,
  state,
  determination,
  checklist,
}: TrifoldExportInput): void {
  // A4 Landscape: 297mm x 210mm -> 3 panels of 99mm width each
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 297;
  const pageHeight = 210;
  const margin = 3.5;
  const panelWidth = pageWidth / 3; // 99mm
  const padX = 4.5;

  const generatedAt = new Date().toLocaleDateString('fil-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const totalBasic = state.taxRecords.reduce((s, r) => s + (Number(r.basicAssessedTax) || 0), 0);
  const totalCompromise = state.taxRecords.reduce(
    (s, r) => s + calculateTaxCompromise(r, determination).computedAmount,
    0
  );

  const getPanelBounds = (panelIndex: number) => {
    const leftEdge = panelIndex === 0 ? margin : panelIndex * panelWidth;
    const rightEdge = panelIndex === 2 ? pageWidth - margin : (panelIndex + 1) * panelWidth;
    const startX = leftEdge + padX;
    const contentW = rightEdge - leftEdge - padX * 2;
    return { leftEdge, rightEdge, startX, contentW };
  };

  const drawOutsideSheetChrome = () => {
    // Panel 1 subtle background tint matching Print Preview
    doc.setFillColor(248, 250, 252);
    doc.rect(panelWidth * 2, margin, panelWidth - margin, pageHeight - margin * 2, 'F');

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2, 2, 2, 'S');

    // Dashed vertical fold lines between panels
    doc.setLineDashPattern([1.8, 1.8], 0);
    doc.line(panelWidth, margin, panelWidth, pageHeight - margin);
    doc.line(panelWidth * 2, margin, panelWidth * 2, pageHeight - margin);
    doc.setLineDashPattern([], 0);
  };

  const drawInsideSheetChrome = () => {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2, 2, 2, 'S');

    doc.setLineDashPattern([1.8, 1.8], 0);
    doc.line(panelWidth, margin, panelWidth, pageHeight - margin);
    doc.line(panelWidth * 2, margin, panelWidth * 2, pageHeight - margin);
    doc.setLineDashPattern([], 0);
  };

  const drawPanelHeaderPill = (
    panelIndex: number,
    title: string,
    bgRgb: [number, number, number]
  ) => {
    const bounds = getPanelBounds(panelIndex);
    doc.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]);
    doc.roundedRect(bounds.startX, 7.5, bounds.contentW, 8.8, 1.8, 1.8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.text(pdfSafe(title), bounds.startX + 3.2, 13.1);
    doc.setTextColor(15, 23, 42);
    return bounds;
  };

  const drawPanelFooter = (panelIndex: number, text: string) => {
    const bounds = getPanelBounds(panelIndex);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(bounds.startX, pageHeight - 13, bounds.startX + bounds.contentW, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    const lines = doc.splitTextToSize(pdfSafe(text), bounds.contentW) as string[];
    doc.text(lines, bounds.startX, pageHeight - 9.2);
  };

  // =========================================================
  // PAGE 1: OUTSIDE PANELS (Left: 2, Middle: 3, Right: 1 Front Cover)
  // Full-height balanced layout filling 100% of usable vertical panel space
  // =========================================================
  drawOutsideSheetChrome();
  const bodyTop = 19.5;
  const bodyBottom = pageHeight - 16; // 194mm -> 174.5mm vertical body space

  // ----- PANEL 2 (Outside Left): PAALALA SA PAGHAIN AT CONTACT -----
  {
    const p2 = drawPanelHeaderPill(0, '2. PAALALA SA PAGHAIN AT CONTACT', [19, 60, 115]);

    const reminders = [
      'Ang buong halagang iniaalok ay dapat bayaran agad sa oras ng pagsusumite (RR No. 9-2013).',
      'Hindi ipoproseso ang aplikasyon kung kulang o walang patunay ng buong pagbabayad.',
      'Kung hindi maaprubahan, awtomatikong ibabawas ang ibinayad sa kabuuang utang sa buwis.',
    ];

    // Measure Block A: Reminders Card
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const remWrapped = reminders.map((r) => doc.splitTextToSize(pdfSafe(r), p2.contentW - 10) as string[]);
    const remH =
      10.5 +
      remWrapped.reduce((sum, lines) => sum + lines.length * 4.0 + 1.8, 0);

    // Measure Block B: RDO 59 Contact Card
    const rdoRows: { text: string; bold?: boolean; mono?: boolean; color: [number, number, number] }[] = [
      { text: RDO_59_DIRECTORY.officeName, bold: true, color: [11, 45, 91] },
      { text: RDO_59_DIRECTORY.address, color: [51, 65, 85] },
      { text: `Email: ${RDO_59_DIRECTORY.email}`, color: [51, 65, 85] },
      ...RDO_59_DIRECTORY.contacts.map((c) => ({
        text: `${c.label}: ${c.number}`,
        mono: true,
        color: [30, 41, 59] as [number, number, number],
      })),
    ];
    const rdoWrapped = rdoRows.map((item) => {
      doc.setFont(item.mono ? 'courier' : 'helvetica', item.bold ? 'bold' : 'normal');
      doc.setFontSize(item.mono ? 7.8 : 8.1);
      return doc.splitTextToSize(pdfSafe(item.text), p2.contentW - 7) as string[];
    });
    const rdoH =
      8 +
      rdoWrapped.reduce((sum, lines, i) => sum + lines.length * 3.9 + (i === 2 ? 2.2 : 1.0), 0);

    // Block C fills remaining height down to bodyBottom: Payment Channel & eAppointment Notice
    const totalAvailable = bodyBottom - bodyTop;
    const gapBetweenCards = 4;
    const apptH = Math.max(42, totalAvailable - remH - rdoH - gapBetweenCards * 2);

    // Draw Block A
    let y = bodyTop;
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(191, 219, 254);
    doc.setLineWidth(0.35);
    doc.roundedRect(p2.startX, y, p2.contentW, remH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(11, 45, 91);
    doc.text('Mga Paalala sa Pagbabayad (RR No. 9-2013):', p2.startX + 3.5, y + 5.5);

    let ry = y + 10.5;
    remWrapped.forEach((lines) => {
      doc.setFillColor(11, 45, 91);
      doc.circle(p2.startX + 4.8, ry - 1.2, 0.65, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 41, 59);
      doc.text(lines, p2.startX + 7.5, ry);
      ry += lines.length * 4.0 + 1.8;
    });

    // Draw Block B
    y += remH + gapBetweenCards;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(p2.startX, y, p2.contentW, rdoH, 2, 2, 'FD');

    let dy = y + 5.5;
    rdoRows.forEach((item, idx) => {
      doc.setFont(item.mono ? 'courier' : 'helvetica', item.bold ? 'bold' : 'normal');
      doc.setFontSize(item.mono ? 7.8 : 8.1);
      doc.setTextColor(item.color[0], item.color[1], item.color[2]);
      doc.text(rdoWrapped[idx], p2.startX + 3.5, dy);
      dy += rdoWrapped[idx].length * 3.9 + (idx === 2 ? 2.2 : 1.0);
    });

    // Draw Block C (expands to fill bottom space cleanly)
    y += rdoH + gapBetweenCards;
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(p2.startX, y, p2.contentW, apptH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(146, 64, 14);
    doc.text('Gabay sa Pagbabayad at eAppointment:', p2.startX + 3.5, y + 5.6);

    const apptLines1 = doc.splitTextToSize(
      pdfSafe(
        'Magbayad gamit ang BIR Form 0605/0608 sa Authorized Agent Bank (AAB) o Revenue Collection Officer (RCO) bago isumite ang tatlong (3) set ng dokumento.'
      ),
      p2.contentW - 7
    ) as string[];
    const apptLines2 = doc.splitTextToSize(
      pdfSafe(RDO_59_DIRECTORY.appointmentNote),
      p2.contentW - 7
    ) as string[];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(51, 65, 85);
    doc.text(apptLines1, p2.startX + 3.5, y + 10.6);
    const nextY = y + 10.6 + apptLines1.length * 3.9 + 2.5;
    doc.text(apptLines2, p2.startX + 3.5, nextY);

    drawPanelFooter(0, 'Itago ang kopya ng buong aplikasyon at validated payment receipt.');
  }

  // ----- PANEL 3 (Outside Middle): LEGAL DISCLAIMER AT BERSYON -----
  {
    const p3 = drawPanelHeaderPill(1, '3. LEGAL DISCLAIMER AT BERSYON', [185, 28, 28]);

    const disclaimerBody =
      'Ang TaxSettle ay isang pang-edukasyong proyekto at hindi opisyal na aplikasyon ng Bureau of Internal Revenue. Ang mga resulta nito ay paunang pagsusuri lamang at hindi katumbas ng opisyal na desisyon, pagtanggap, o pag-apruba ng BIR. Maaaring magbago ang mga patakaran at dokumentong hinihingi. Tiyaking beripikahin ang mga ito sa kinauukulang tanggapan ng BIR bago magsumite.';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const discLines = doc.splitTextToSize(pdfSafe(disclaimerBody), p3.contentW - 7) as string[];
    const discBoxH = 10 + discLines.length * 4.1 + 3;

    // Measure metadata block
    const metaRows: [string, string][] = [
      ['Reference No.: ', referenceNumber],
      ['Petsa ng Pagbuo: ', generatedAt],
      ['Bersyon ng Checklist: ', CHECKLIST_VERSION],
      ['Huling Verification: ', LAST_LEGAL_VERIFICATION_DATE],
      ['Batayan: ', 'Sec. 204(A) NIRC, RR 30-2002, RR 9-2013, RR 8-2004'],
    ];
    let metaH = 7;
    const measuredMeta = metaRows.map(([k, v]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.0);
      const keyW = doc.getTextWidth(pdfSafe(k));
      const lines = doc.splitTextToSize(pdfSafe(`${k}${v}`), p3.contentW - 7) as string[];
      metaH += lines.length * 4.0 + 1.0;
      return { k, keyW, lines };
    });

    const totalAvailable = bodyBottom - bodyTop;
    const gap = 4;
    const evalBoxH = Math.max(36, totalAvailable - discBoxH - metaH - gap * 2);

    // Draw Block 1: Red Disclaimer Box
    let y = bodyTop;
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(254, 202, 202);
    doc.setLineWidth(0.35);
    doc.roundedRect(p3.startX, y, p3.contentW, discBoxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(185, 28, 28);
    doc.text('MAHALAGANG PAUNAWA:', p3.startX + 3.5, y + 5.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    doc.text(discLines, p3.startX + 3.5, y + 10.2);

    // Draw Block 2: Version & Legal Metadata Card
    y += discBoxH + gap;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(p3.startX, y, p3.contentW, metaH, 2, 2, 'FD');

    let my = y + 5.5;
    measuredMeta.forEach((m) => {
      m.lines.forEach((ln, idx) => {
        if (idx === 0) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.0);
          doc.setTextColor(15, 23, 42);
          doc.text(pdfSafe(m.k), p3.startX + 3.5, my);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(51, 65, 85);
          doc.text(pdfSafe(ln.slice(m.k.length)), p3.startX + 3.5 + m.keyW, my);
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.0);
          doc.setTextColor(51, 65, 85);
          doc.text(pdfSafe(ln), p3.startX + 3.5, my);
        }
        my += 4.0;
      });
      my += 1.0;
    });

    // Draw Block 3: Approval Authority & Outcome Summary (fills remaining bottom area)
    y += metaH + gap;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(p3.startX, y, p3.contentW, evalBoxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(11, 45, 91);
    doc.text('Awtoridad sa Pag-apruba (RR No. 8-2004):', p3.startX + 3.5, y + 5.5);

    const authBody =
      'Ang pag-apruba ay nakasalalay sa Regional Evaluation Board (REB) o National Evaluation Board (NEB) depende sa halaga ng basic tax at kung mas mababa sa minimum rate ang alok.';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(51, 65, 85);
    const authLines = doc.splitTextToSize(pdfSafe(authBody), p3.contentW - 7) as string[];
    doc.text(authLines, p3.startX + 3.5, y + 10.2);

    const outcomeTopY = y + 10.2 + authLines.length * 3.8 + 2.5;
    if (outcomeTopY < y + evalBoxH - 6) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.9);
      doc.setTextColor(11, 45, 91);
      doc.text('Resulta ng Pagsusuri:', p3.startX + 3.5, outcomeTopY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      const outLines = doc.splitTextToSize(
        pdfSafe(`${determination.selectedGroundLabel} — ${determination.specificCategoryLabel}`),
        p3.contentW - 7
      ) as string[];
      doc.text(outLines, p3.startX + 3.5, outcomeTopY + 4.1);
    }

    drawPanelFooter(
      1,
      'Data Privacy Act of 2012 (RA 10173): Gamitin lamang para sa personal na paghahanda.'
    );
  }

  // ----- PANEL 1 (Outside Right - Front Cover): TAXSETTLE BRANDING & FULL-HEIGHT SUMMARY TABLE -----
  {
    const p1 = drawPanelHeaderPill(2, '1. HARAP NG BROCHURE · TAXSETTLE', [11, 45, 91]);
    let y = bodyTop + 4;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(11, 45, 91);
    doc.text('TAXSETTLE', p1.startX, y);
    y += 5.2;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(185, 28, 28);
    const tagLines = doc.splitTextToSize(
      '"Unawain ang Iyong Opsyon. Ihanda ang Iyong mga Dokumento."',
      p1.contentW
    ) as string[];
    doc.text(tagLines, p1.startX, y);
    y += tagLines.length * 4.1 + 2.5;

    const bp = state.businessProfile;
    const summaryRows: {
      label: string;
      value: string;
      valueColor?: [number, number, number];
      bold?: boolean;
    }[] = [
      { label: 'Aplikante', value: bp.applicantName || '-', bold: true },
      { label: 'Negosyo', value: bp.registeredBusinessName || '-', bold: true },
      { label: 'TIN / RDO', value: `${bp.tin || '-'} / ${bp.rdoNumber || '-'}`, bold: true },
      { label: 'Sektor', value: bp.businessSector || '-', bold: true },
      { label: 'Taxpayer Type', value: bp.taxpayerType || '-', bold: true },
      { label: 'Estado', value: bp.operationStatus || '-', bold: true },
      {
        label: 'Legal Ground',
        value: determination.selectedGroundLabel || '-',
        valueColor: [11, 45, 91],
        bold: true,
      },
      {
        label: 'Basic Assessed Tax',
        value: `PHP ${totalBasic.toLocaleString('en-PH', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        bold: true,
      },
      {
        label: 'Compromise Rate',
        value:
          determination.applicableRatePercent !== null
            ? `${determination.applicableRatePercent}%`
            : 'Manwal',
        bold: true,
      },
      {
        label: 'Compromise Offer',
        value: `PHP ${totalCompromise.toLocaleString('en-PH', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        valueColor: [185, 28, 28],
        bold: true,
      },
    ];

    const availableTableH = bodyBottom - y;
    const baseMeasured = summaryRows.map((row) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.0);
      const labelW = doc.getTextWidth(pdfSafe(row.label));
      const maxValW = Math.max(38, p1.contentW - 7 - Math.min(labelW, 30) - 4);
      doc.setFont('helvetica', row.bold ? 'bold' : 'normal');
      doc.setFontSize(8.1);
      const valLines = doc.splitTextToSize(pdfSafe(row.value), maxValW) as string[];
      const minRowH = Math.max(8.5, valLines.length * 4.0 + 3.6);
      return { ...row, valLines, minRowH };
    });

    const minTotalH = baseMeasured.reduce((s, r) => s + r.minRowH, 0);
    const extraPerRow = Math.max(0, (availableTableH - minTotalH) / baseMeasured.length);
    const finalTableH = minTotalH + extraPerRow * baseMeasured.length;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(p1.startX, y, p1.contentW, finalTableH, 2, 2, 'FD');

    let rowY = y;
    baseMeasured.forEach((row, idx) => {
      const rowH = row.minRowH + extraPerRow;
      if (idx > 0) {
        doc.setDrawColor(226, 232, 240);
        doc.line(p1.startX + 3, rowY, p1.startX + p1.contentW - 3, rowY);
      }
      const contentBlockH = row.valLines.length * 4.0;
      const textY = rowY + (rowH - contentBlockH) / 2 + 3.0;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.0);
      doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(row.label), p1.startX + 3.2, textY);

      doc.setFont('helvetica', row.bold ? 'bold' : 'normal');
      doc.setFontSize(8.1);
      const vc = row.valueColor || [15, 23, 42];
      doc.setTextColor(vc[0], vc[1], vc[2]);
      row.valLines.forEach((ln, li) => {
        doc.text(pdfSafe(ln), p1.startX + p1.contentW - 3.2, textY + li * 4.0, {
          align: 'right',
        });
      });

      rowY += rowH;
    });

    drawPanelFooter(
      2,
      `Trade Name: ${bp.tradeName || 'N/A'} · Contact: ${bp.contactNumber || 'N/A'}`
    );
  }

  // =========================================================
  // PAGE 2: INSIDE PANELS (4, 5, 6) — FULL-HEIGHT AUTO-SCALED LAYOUT
  // Manual checkable boxes ONLY (no digital status field)
  // =========================================================
  doc.addPage('a4', 'landscape');
  drawInsideSheetChrome();

  const generalAndEntity = checklist.filter(
    (d) => d.section === 'general' || d.section === 'entity'
  );
  const groundAndFinancial = checklist.filter(
    (d) => d.section === 'legal_ground' || d.section === 'financial'
  );
  const industryAndTax = checklist.filter(
    (d) => d.section === 'industry' || d.section === 'tax_type'
  );

  interface PreparedDocEntry {
    item: ChecklistDocumentItem;
    tLines: string[];
    mLines: string[];
    dLines: string[];
    titleFont: number;
    subFont: number;
    titleLH: number;
    subLH: number;
    baseHeight: number;
  }

  const measureChecklistForSpace = (
    items: ChecklistDocumentItem[],
    contentW: number,
    availH: number
  ): { entries: PreparedDocEntry[]; extraGap: number; fittedCount: number } => {
    // Try rich mode (title + level/basis + whereToObtain), then compact mode if needed
    const configs = [
      { titleFont: 8.4, subFont: 7.3, titleLH: 3.9, subLH: 3.4, includeWhere: true, baseGap: 2.5 },
      { titleFont: 7.8, subFont: 6.9, titleLH: 3.6, subLH: 3.2, includeWhere: true, baseGap: 2.0 },
      { titleFont: 7.4, subFont: 6.6, titleLH: 3.4, subLH: 3.0, includeWhere: false, baseGap: 1.8 },
    ];

    for (const cfg of configs) {
      const entries: PreparedDocEntry[] = items.map((item) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(cfg.titleFont);
        const tLines = doc.splitTextToSize(pdfSafe(item.title), contentW - 6.5) as string[];

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(cfg.subFont);
        const mLines = doc.splitTextToSize(
          pdfSafe(`${item.level} · ${item.legalBasis}`),
          contentW - 6.5
        ) as string[];
        const dLines = cfg.includeWhere
          ? (doc.splitTextToSize(
              pdfSafe(`Saan: ${item.whereToObtainFil}`),
              contentW - 6.5
            ) as string[])
          : [];

        const baseHeight =
          tLines.length * cfg.titleLH +
          mLines.length * cfg.subLH +
          dLines.length * cfg.subLH +
          cfg.baseGap;

        return {
          item,
          tLines,
          mLines,
          dLines,
          titleFont: cfg.titleFont,
          subFont: cfg.subFont,
          titleLH: cfg.titleLH,
          subLH: cfg.subLH,
          baseHeight,
        };
      });

      const totalH = entries.reduce((sum, e) => sum + e.baseHeight, 0);
      if (totalH <= availH || cfg === configs[configs.length - 1]) {
        // Count how many fit if even the compact config overflows
        let acc = 0;
        let fittedCount = 0;
        for (const e of entries) {
          if (acc + e.baseHeight <= availH) {
            acc += e.baseHeight;
            fittedCount += 1;
          } else {
            break;
          }
        }
        const usedH = entries.slice(0, fittedCount).reduce((s, e) => s + e.baseHeight, 0);
        const rawExtra = fittedCount > 1 ? (availH - usedH) / fittedCount : 0;
        const extraGap = Math.min(8, Math.max(0, rawExtra));
        return { entries: entries.slice(0, fittedCount), extraGap, fittedCount };
      }
    }

    return { entries: [], extraGap: 0, fittedCount: 0 };
  };

  const renderPanelChecklist = (
    panelIdx: number,
    title: string,
    items: ChecklistDocumentItem[],
    startY = bodyTop,
    endY = bodyBottom,
    fallbackContextNote?: { heading: string; bullets: string[] }
  ): number => {
    const ph = drawPanelHeaderPill(panelIdx, title, [11, 45, 91]);
    const availH = endY - startY;

    if (items.length === 0) {
      let cy = startY + 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      const emptyLines = doc.splitTextToSize(
        'Walang karagdagang dokumento sa kategoryang ito batay sa kasalukuyang sagot.',
        ph.contentW
      ) as string[];
      doc.text(emptyLines, ph.startX, cy);
      cy += emptyLines.length * 4.0 + 4;

      if (fallbackContextNote) {
        const boxH = Math.max(36, endY - cy);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(ph.startX, cy, ph.contentW, boxH, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.3);
        doc.setTextColor(11, 45, 91);
        doc.text(pdfSafe(fallbackContextNote.heading), ph.startX + 3.5, cy + 5.5);
        let by = cy + 10.5;
        fallbackContextNote.bullets.forEach((b) => {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.9);
          doc.setTextColor(51, 65, 85);
          const bl = doc.splitTextToSize(pdfSafe(`- ${b}`), ph.contentW - 7) as string[];
          if (by + bl.length * 3.9 < cy + boxH - 2) {
            doc.text(bl, ph.startX + 3.5, by);
            by += bl.length * 3.9 + 2.2;
          }
        });
      }
      return endY;
    }

    // Reserve space for fallback note at bottom of Panel 5 if items occupy < 62% of panel height
    let checklistEndY = endY;
    const probe = measureChecklistForSpace(items, ph.contentW, availH);
    const rawUsed = probe.entries.reduce((s, e) => s + e.baseHeight, 0);
    const shouldRenderSummaryCard = Boolean(fallbackContextNote && rawUsed < availH * 0.65);
    if (shouldRenderSummaryCard) {
      checklistEndY = startY + Math.max(rawUsed + 4, availH * 0.62);
    }

    const { entries, extraGap } = measureChecklistForSpace(
      items,
      ph.contentW,
      checklistEndY - startY
    );

    let curY = startY + 1.5;
    entries.forEach((entry) => {
      // Manual checkable box ONLY
      doc.setDrawColor(11, 45, 91);
      doc.setLineWidth(0.38);
      doc.roundedRect(ph.startX, curY - 2.8, 3.6, 3.6, 0.5, 0.5, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(entry.titleFont);
      doc.setTextColor(15, 23, 42);
      doc.text(entry.tLines, ph.startX + 5.4, curY);
      curY += entry.tLines.length * entry.titleLH;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(entry.subFont);
      doc.setTextColor(185, 28, 28);
      doc.text(entry.mLines, ph.startX + 5.4, curY);
      curY += entry.mLines.length * entry.subLH;

      if (entry.dLines.length > 0) {
        doc.setTextColor(71, 85, 105);
        doc.text(entry.dLines, ph.startX + 5.4, curY);
        curY += entry.dLines.length * entry.subLH;
      }

      curY += entry.baseHeight - (entry.tLines.length * entry.titleLH + entry.mLines.length * entry.subLH + entry.dLines.length * entry.subLH) + extraGap;
    });

    if (shouldRenderSummaryCard && fallbackContextNote) {
      const boxTop = Math.max(curY + 1, checklistEndY + 2);
      const boxH = Math.max(24, endY - boxTop);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(ph.startX, boxTop, ph.contentW, boxH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(11, 45, 91);
      doc.text(pdfSafe(fallbackContextNote.heading), ph.startX + 3.5, boxTop + 5.2);

      let by = boxTop + 9.8;
      fallbackContextNote.bullets.forEach((b) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.7);
        doc.setTextColor(51, 65, 85);
        const bl = doc.splitTextToSize(pdfSafe(`- ${b}`), ph.contentW - 7) as string[];
        if (by + bl.length * 3.7 < boxTop + boxH - 2) {
          doc.text(bl, ph.startX + 3.5, by);
          by += bl.length * 3.7 + 1.8;
        }
      });
    }

    return curY;
  };

  renderPanelChecklist(0, '4. PANGKALAHATAN AT PANG-ENTIDAD', generalAndEntity);
  drawPanelFooter(0, 'Markahan nang manu-mano kapag handa na ang orihinal at certified copy.');

  const panel5Fallback = {
    heading: 'Mahalagang Gabay sa Batayang Legal:',
    bullets: [
      ...(determination.supportingFacts.length > 0
        ? determination.supportingFacts.slice(0, 2)
        : [`Napiling Batayan: ${determination.selectedGroundLabel}`]),
      ...(determination.restrictionFlags.length > 0
        ? determination.restrictionFlags.slice(0, 2)
        : determination.recommendedNextSteps.slice(0, 2)),
    ],
  };
  renderPanelChecklist(
    1,
    '5. LEGAL NA BATAYAN AT PINANSIYAL',
    groundAndFinancial,
    bodyTop,
    bodyBottom,
    panel5Fallback
  );
  drawPanelFooter(1, 'Tiyaking kumpleto ang mga notaryadong salaysay at financial schedules.');

  // Panel 6: Sector & Tax Docs + Complete Summary of 11 Filing Steps filling down to bottom
  {
    const p6 = getPanelBounds(2);
    // Give Sector/Tax docs up to 44% of panel height, or exact fit if shorter
    const upperCapY = bodyTop + (bodyBottom - bodyTop) * 0.44;
    const afterDocsY = renderPanelChecklist(
      2,
      '6. SEKTOR, URI NG BUWIS, AT PROSESO',
      industryAndTax,
      bodyTop,
      upperCapY
    );

    const procStartY = Math.min(Math.max(afterDocsY + 2, bodyTop + 26), upperCapY + 2);
    const procAvailH = bodyBottom - procStartY;

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(p6.startX, procStartY - 1.5, p6.startX + p6.contentW, procStartY - 1.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(11, 45, 91);
    doc.text('Buod ng Paghahain (11 Hakbang):', p6.startX, procStartY + 3.0);

    const stepsStartY = procStartY + 7.2;
    const stepsAvailH = bodyBottom - stepsStartY;

    // Fit all 11 filing step titles evenly across remaining height
    const stepFont = stepsAvailH >= 95 ? 7.7 : 7.1;
    const stepLH = stepsAvailH >= 95 ? 3.55 : 3.25;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(stepFont);

    const measuredSteps = FILING_GUIDE_STEPS.map((s) => {
      const lines = doc.splitTextToSize(pdfSafe(`${s.step}. ${s.title}`), p6.contentW) as string[];
      return { lines, h: lines.length * stepLH };
    });
    const rawStepsH = measuredSteps.reduce((sum, s) => sum + s.h, 0);
    const stepGap = Math.max(0.6, Math.min(2.6, (stepsAvailH - rawStepsH) / measuredSteps.length));

    let sy = stepsStartY;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(stepFont);
    doc.setTextColor(30, 41, 59);
    measuredSteps.forEach((st) => {
      if (sy + st.h <= bodyBottom + 1) {
        doc.text(st.lines, p6.startX, sy);
        sy += st.h + stepGap;
      }
    });

    drawPanelFooter(2, 'Beripikahin sa BIR RDO bago ang opisyal na pagsusumite at pagbabayad.');
  }

  // =========================================================
  // PAGE 3+: FULL-LENGTH CHECKLIST (2-column cards filling entire sheet)
  // =========================================================
  doc.addPage('a4', 'landscape');
  const fullMarginX = 6;
  const drawFullLengthChrome = (pageNum: number) => {
    doc.setFillColor(11, 45, 91);
    doc.roundedRect(fullMarginX, 6, pageWidth - fullMarginX * 2, 12.5, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.text(
      pdfSafe(`KUMPLETONG LISTAHAN NG MGA DOKUMENTO (FULL-LENGTH CHECKLIST) - ${referenceNumber}`),
      fullMarginX + 4,
      11.6
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.text(
      pdfSafe(
        `Aplikante: ${state.businessProfile.applicantName || '-'} | Negosyo: ${
          state.businessProfile.registeredBusinessName || '-'
        } | Batayan: ${determination.selectedGroundLabel} | Pahina ${pageNum}`
      ),
      fullMarginX + 4,
      16.3
    );
    doc.setTextColor(15, 23, 42);

    // Bottom edge guide
    doc.setDrawColor(226, 232, 240);
    doc.line(fullMarginX, pageHeight - 9.5, pageWidth - fullMarginX, pageHeight - 9.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      pdfSafe(
        'Paalala: Walang digital status column upang manu-manong mamarkahan. Beripikahin ang mga dokumento sa kinauukulang tanggapan ng BIR.'
      ),
      fullMarginX,
      pageHeight - 5.5
    );
  };

  const colGap = 5;
  const colW = (pageWidth - fullMarginX * 2 - colGap) / 2;
  const colX = [fullMarginX, fullMarginX + colW + colGap];
  const fullTopY = 22;
  const fullBottomY = pageHeight - 12; // 198mm -> 176mm usable vertical height

  // Pre-measure every row pair with full details (title + level/basis + description + whereToObtain)
  interface MeasuredRowPair {
    rowH: number;
    cards: {
      tLines: string[];
      mLines: string[];
      dLines: string[];
      wLines: string[];
    }[];
  }

  const allRows: MeasuredRowPair[] = [];
  for (let i = 0; i < checklist.length; i += 2) {
    const pair = [checklist[i], checklist[i + 1]].filter(Boolean);
    const cards = pair.map((item, idx) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      const tLines = doc.splitTextToSize(pdfSafe(`${i + idx + 1}. ${item.title}`), colW - 13) as string[];

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      const mLines = doc.splitTextToSize(
        pdfSafe(`${item.level} · ${item.legalBasis}`),
        colW - 13
      ) as string[];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      const dLines = doc.splitTextToSize(pdfSafe(item.descriptionFil), colW - 13) as string[];
      const wLines = doc.splitTextToSize(
        pdfSafe(`Saan kukunin: ${item.whereToObtainFil}`),
        colW - 13
      ) as string[];

      const h =
        5.5 +
        tLines.length * 3.8 +
        mLines.length * 3.3 +
        dLines.length * 3.4 +
        wLines.length * 3.4 +
        3.5;

      return { tLines, mLines, dLines, wLines, h };
    });

    const rowH = Math.max(...cards.map((c) => c.h));
    allRows.push({
      rowH,
      cards: cards.map(({ tLines, mLines, dLines, wLines }) => ({
        tLines,
        mLines,
        dLines,
        wLines,
      })),
    });
  }

  // Group rows into pages first so each page stretches its row spacing cleanly to fill the paper!
  const pages: MeasuredRowPair[][] = [];
  let currentPageRows: MeasuredRowPair[] = [];
  let accPageH = 0;
  const minRowGap = 3.2;

  allRows.forEach((row) => {
    const projected = accPageH + (currentPageRows.length > 0 ? minRowGap : 0) + row.rowH;
    if (projected > fullBottomY - fullTopY && currentPageRows.length > 0) {
      pages.push(currentPageRows);
      currentPageRows = [row];
      accPageH = row.rowH;
    } else {
      currentPageRows.push(row);
      accPageH = projected;
    }
  });
  if (currentPageRows.length > 0) {
    pages.push(currentPageRows);
  }

  pages.forEach((pageRows, pageIdx) => {
    if (pageIdx > 0) {
      doc.addPage('a4', 'landscape');
    }
    drawFullLengthChrome(pageIdx + 1);

    const usedContentH = pageRows.reduce((s, r) => s + r.rowH, 0);
    const totalSlack = fullBottomY - fullTopY - usedContentH;
    // Expand row heights slightly + gaps proportionally so the sheet looks full and well-proportioned
    const perRowExtraH =
      pageRows.length > 0 ? Math.min(8, Math.max(0, (totalSlack * 0.6) / pageRows.length)) : 0;
    const remainingForGaps = totalSlack - perRowExtraH * pageRows.length;
    const rowGap =
      pageRows.length > 1
        ? Math.min(7, Math.max(minRowGap, remainingForGaps / (pageRows.length - 1)))
        : minRowGap;

    let rowTopY = fullTopY;
    pageRows.forEach((row) => {
      const cardH = row.rowH + perRowExtraH;
      row.cards.forEach((c, colIdx) => {
        const cx = colX[colIdx];
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.35);
        doc.roundedRect(cx, rowTopY, colW, cardH, 1.8, 1.8, 'FD');

        // Manual checkbox ONLY (no digital status field)
        doc.setDrawColor(11, 45, 91);
        doc.setLineWidth(0.4);
        doc.roundedRect(cx + 3.5, rowTopY + 4.2, 3.8, 3.8, 0.5, 0.5, 'S');

        let ty = rowTopY + 6.8;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.4);
        doc.setTextColor(15, 23, 42);
        doc.text(c.tLines, cx + 9.5, ty);
        ty += c.tLines.length * 3.8;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(185, 28, 28);
        doc.text(c.mLines, cx + 9.5, ty);
        ty += c.mLines.length * 3.3 + 0.6;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(51, 65, 85);
        doc.text(c.dLines, cx + 9.5, ty);
        ty += c.dLines.length * 3.4 + 0.4;

        doc.setTextColor(11, 45, 91);
        doc.text(c.wLines, cx + 9.5, ty);
      });

      rowTopY += cardH + rowGap;
    });

    // If the final page has unused space at the bottom (>= 38mm), fill it with filing & payment instructions
    const remainingH = fullBottomY - rowTopY;
    if (pageIdx === pages.length - 1 && remainingH >= 38) {
      const boxW = pageWidth - fullMarginX * 2;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.35);
      doc.roundedRect(fullMarginX, rowTopY, boxW, remainingH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(11, 45, 91);
      doc.text(
        'GABAY SA PAGSUSUMITE, PAGBABAYAD (RR NO. 9-2013), AT PAG-APRUBA (RR NO. 8-2004)',
        fullMarginX + 4,
        rowTopY + 6
      );

      const guideCols = [
        FILING_GUIDE_STEPS.slice(0, 6),
        FILING_GUIDE_STEPS.slice(6, 11),
      ];
      const gColW = (boxW - 14) / 2;
      guideCols.forEach((colSteps, gIdx) => {
        const gx = fullMarginX + 4 + gIdx * (gColW + 6);
        let gy = rowTopY + 11.2;
        colSteps.forEach((s) => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.4);
          doc.setTextColor(15, 23, 42);
          const line = doc.splitTextToSize(
            pdfSafe(`${s.step}. ${s.title}`),
            gColW
          ) as string[];
          if (gy + line.length * 3.4 <= rowTopY + remainingH - 2.5) {
            doc.text(line, gx, gy);
            gy += line.length * 3.4 + 1.4;
          }
        });
      });
    }
  });

  doc.save(`TaxSettle-Trifold-Checklist-${referenceNumber}.pdf`);
}
