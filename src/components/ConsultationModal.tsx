import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ServiceItem, SiteContent } from '../types/agency';
import { EnquiryForm } from './EnquiryForm';

interface ConsultationModalProps {
  open: boolean;
  onClose: () => void;
  content: SiteContent;
  services: ServiceItem[];
  preselectedService?: string;
}

export function ConsultationModal({
  open,
  onClose,
  content,
  services,
  preselectedService,
}: ConsultationModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061022]/70 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#E2E7EF] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E7EF]">
          <div>
            <p className="text-xs font-medium text-[#9A712A]">
              {content.brandName} · Hyderabad Real Estate Strategy
            </p>
            <h2
              id="consultation-modal-title"
              className="font-display text-2xl font-semibold text-[#0B1B36] mt-1"
            >
              Request a Free Strategy Consultation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close consultation modal"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-[#0B1B36] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <EnquiryForm
            content={content}
            services={services}
            initialService={preselectedService}
            sourcePage="/consultation-modal"
            compact
          />
        </div>
      </div>
    </div>
  );
}
