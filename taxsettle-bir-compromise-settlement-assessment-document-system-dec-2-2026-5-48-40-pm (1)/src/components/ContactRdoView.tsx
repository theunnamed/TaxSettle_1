import React from 'react';
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  Scale,
} from 'lucide-react';
import { OFFICIAL_BIR_LINKS, RDO_59_DIRECTORY } from '../data/legalDatabase';

interface ContactRdoViewProps {
  onGoToForms: () => void;
}

export const ContactRdoView: React.FC<ContactRdoViewProps> = ({ onGoToForms }) => {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-medium text-slate-500">
          Opisyal na Direktoryo at Online Resources ng BIR
        </p>
        <h1 className="font-display text-3xl text-[#0B2D5B] sm:text-4xl">
          MAKIPAG-UGNAYAN SA BIR
        </h1>
        <p className="text-sm text-slate-700">
          Gamitin ang beripikadong impormasyon sa ibaba upang kumpirmahin ang mga dokumento,
          tamang tanggapan, at iskedyul bago magsumite ng aplikasyon para sa Compromise Settlement.
        </p>
      </div>

      {/* RDO No. 59 Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl text-[#0B2D5B]">{RDO_59_DIRECTORY.officeName}</h2>
          <p className="flex items-start gap-2 text-sm text-slate-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
            <span>{RDO_59_DIRECTORY.address}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RDO_59_DIRECTORY.contacts.map((c) => (
            <div key={c.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-600">{c.label}</p>
              <a
                href={`tel:${c.number.replace(/[^0-9+]/g, '')}`}
                className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#0B2D5B] hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {c.number}
              </a>
            </div>
          ))}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-600">Opisyal na Email Address</p>
            <a
              href={`mailto:${RDO_59_DIRECTORY.email}`}
              className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#0B2D5B] hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {RDO_59_DIRECTORY.email}
            </a>
          </div>
        </div>

        {/* Required 4 Action Buttons */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2">
          <a
            href={OFFICIAL_BIR_LINKS.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-3 text-xs font-semibold text-white hover:bg-[#133C73] min-h-[44px]"
          >
            <Globe className="h-4 w-4" />
            BUMISITA SA OPISYAL NA WEBSITE NG BIR
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <a
            href={OFFICIAL_BIR_LINKS.eAppointmentRdo59}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-3 text-xs font-semibold text-white hover:bg-red-800 min-h-[44px]"
          >
            <Calendar className="h-4 w-4" />
            MAG-BOOK NG APPOINTMENT
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={onGoToForms}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-[#0B2D5B] hover:bg-slate-50 cursor-pointer min-h-[44px]"
          >
            <FileText className="h-4 w-4" />
            TINGNAN ANG MGA BIR FORM
          </button>

          <a
            href={OFFICIAL_BIR_LINKS.revenueRegulations}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-[#0B2D5B] hover:bg-slate-50 min-h-[44px]"
          >
            <Scale className="h-4 w-4" />
            TINGNAN ANG MGA BATAS AT REGULASYON
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* eAppointment & Directory Change Notice */}
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2 text-xs text-slate-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04]" />
            <p>{RDO_59_DIRECTORY.appointmentNote}</p>
          </div>
          <p className="text-[11px] text-slate-600 pl-6">
            {RDO_59_DIRECTORY.sourceNote} Maaaring magbago ang mga contact detail at iskedyul ng
            appointment nang walang paunang abiso.
          </p>
        </div>
      </section>
    </main>
  );
};
