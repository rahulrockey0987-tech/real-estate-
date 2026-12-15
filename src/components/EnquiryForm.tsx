import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, MessageCircle, Send } from 'lucide-react';
import type { ServiceItem, SiteContent } from '../types/agency';
import {
  BUDGET_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  buildWhatsAppUrl,
  validateEnquiryInput,
  type EnquiryFormInput,
} from '../lib/validation';
import { submitEnquiry } from '../lib/api';

interface EnquiryFormProps {
  content: SiteContent;
  services: ServiceItem[];
  initialService?: string;
  sourcePage?: string;
  compact?: boolean;
  onSuccess?: (enquiryId: string) => void;
}

export function EnquiryForm({
  content,
  services,
  initialService = '',
  sourcePage = '/contact',
  compact = false,
  onSuccess,
}: EnquiryFormProps) {
  const loadedAtRef = useRef<number>(Date.now());
  const serviceOptions = [
    ...services.map((s) => s.title),
    'Starter Marketing Package',
    'Growth Marketing Package',
    'Premium Marketing Package',
    'Complete Launch Strategy Consultation',
  ];

  const [form, setForm] = useState<EnquiryFormInput>({
    name: '',
    company: '',
    mobile: '',
    email: '',
    projectType: PROJECT_TYPE_OPTIONS[0],
    serviceRequired: initialService || serviceOptions[0] || 'Real Estate Digital Marketing',
    monthlyBudget: BUDGET_OPTIONS[1],
    description: '',
    marketingConsent: false,
    website_url: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryId: string;
    message: string;
    name: string;
    serviceRequired: string;
  } | null>(null);

  useEffect(() => {
    if (initialService) {
      setForm((prev) => ({ ...prev, serviceRequired: initialService }));
    }
  }, [initialService]);

  const updateField = <K extends keyof EnquiryFormInput>(key: K, value: EnquiryFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateEnquiryInput(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors as Record<string, string>);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEnquiry({
        ...form,
        formLoadedAt: loadedAtRef.current,
        sourcePage,
      });
      setSubmittedResult({
        enquiryId: res.enquiryId,
        message: res.message,
        name: form.name,
        serviceRequired: form.serviceRequired,
      });
      onSuccess?.(res.enquiryId);
    } catch (err) {
      const eObj = err as Error & { fieldErrors?: Record<string, string> };
      if (eObj.fieldErrors) {
        setFieldErrors(eObj.fieldErrors);
      }
      setServerError(eObj.message || 'Could not submit your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    const waFollowUp = buildWhatsAppUrl(
      content.whatsappNumber,
      `Hello ${content.brandName}, I just submitted enquiry ${submittedResult.enquiryId} for ${submittedResult.serviceRequired}. My name is ${submittedResult.name}.`
    );

    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-[#FBF8F1] border border-[#E2D4B7] rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#0B1B36] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
              Consultation Enquiry Received
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{submittedResult.message}</p>
            <p className="text-xs font-mono-tabular text-slate-600 pt-1">
              Reference ID: {submittedResult.enquiryId}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={waFollowUp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
            Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedResult(null);
              loadedAtRef.current = Date.now();
              setForm((prev) => ({
                ...prev,
                name: '',
                company: '',
                mobile: '',
                email: '',
                description: '',
                marketingConsent: false,
              }));
            }}
            className="px-4 py-2.5 text-sm font-medium text-[#0B1B36] border border-[#CBD5E1] hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    'w-full px-3.5 py-2.5 text-sm text-[#0B1B36] bg-white border rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-[#B88A38]/40 focus:border-[#B88A38]';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot anti-spam field — invisible to real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-field-${sourcePage}`}>Leave this field empty</label>
        <input
          id={`website-field-${sourcePage}`}
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website_url || ''}
          onChange={(e) => updateField('website_url', e.target.value)}
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor={`enq-name-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id={`enq-name-${sourcePage}`}
            type="text"
            required
            autoComplete="name"
            placeholder="e.g., Srinivas Reddy"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            className={`${inputBase} ${fieldErrors.name ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`enq-company-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Company / Developer Name <span className="text-red-600">*</span>
          </label>
          <input
            id={`enq-company-${sourcePage}`}
            type="text"
            required
            autoComplete="organization"
            placeholder="e.g., Horizon Infra Projects"
            value={form.company}
            onChange={(e) => updateField('company', e.target.value)}
            aria-invalid={Boolean(fieldErrors.company)}
            className={`${inputBase} ${fieldErrors.company ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          />
          {fieldErrors.company && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.company}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`enq-mobile-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Mobile Number (WhatsApp / Call) <span className="text-red-600">*</span>
          </label>
          <input
            id={`enq-mobile-${sourcePage}`}
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 98490 12345"
            value={form.mobile}
            onChange={(e) => updateField('mobile', e.target.value)}
            aria-invalid={Boolean(fieldErrors.mobile)}
            className={`${inputBase} tabular-nums ${fieldErrors.mobile ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          />
          {fieldErrors.mobile && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.mobile}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`enq-email-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Business Email <span className="text-red-600">*</span>
          </label>
          <input
            id={`enq-email-${sourcePage}`}
            type="email"
            required
            autoComplete="email"
            placeholder="name@company.in"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className={`${inputBase} ${fieldErrors.email ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`enq-project-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Project Type <span className="text-red-600">*</span>
          </label>
          <select
            id={`enq-project-${sourcePage}`}
            value={form.projectType}
            onChange={(e) => updateField('projectType', e.target.value)}
            className={`${inputBase} ${fieldErrors.projectType ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          >
            {PROJECT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {fieldErrors.projectType && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.projectType}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`enq-service-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
            Service Required <span className="text-red-600">*</span>
          </label>
          <select
            id={`enq-service-${sourcePage}`}
            value={form.serviceRequired}
            onChange={(e) => updateField('serviceRequired', e.target.value)}
            className={`${inputBase} ${fieldErrors.serviceRequired ? 'border-red-500' : 'border-[#CBD5E1]'}`}
          >
            {!serviceOptions.includes(form.serviceRequired) && form.serviceRequired && (
              <option value={form.serviceRequired}>{form.serviceRequired}</option>
            )}
            {serviceOptions.map((srv) => (
              <option key={srv} value={srv}>
                {srv}
              </option>
            ))}
          </select>
          {fieldErrors.serviceRequired && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {fieldErrors.serviceRequired}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`enq-budget-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
          Indicative Monthly Marketing Budget <span className="text-red-600">*</span>
        </label>
        <select
          id={`enq-budget-${sourcePage}`}
          value={form.monthlyBudget}
          onChange={(e) => updateField('monthlyBudget', e.target.value)}
          className={`${inputBase} ${fieldErrors.monthlyBudget ? 'border-red-500' : 'border-[#CBD5E1]'}`}
        >
          {BUDGET_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-slate-500">
          Note: Direct advertising spend on Meta/Google is always billed separately from agency fees.
        </p>
      </div>

      <div>
        <label htmlFor={`enq-desc-${sourcePage}`} className="block text-sm font-medium text-[#0B1B36] mb-1.5">
          Project Details &amp; Marketing Goals <span className="text-red-600">*</span>
        </label>
        <textarea
          id={`enq-desc-${sourcePage}`}
          rows={compact ? 3 : 4}
          required
          placeholder="Tell us about your project location in Hyderabad, launch timeline, unit inventory, and enquiry goals..."
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          className={`${inputBase} resize-y ${fieldErrors.description ? 'border-red-500' : 'border-[#CBD5E1]'}`}
        />
        {fieldErrors.description && (
          <p className="mt-1 text-xs text-red-700" role="alert">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.marketingConsent}
            onChange={(e) => updateField('marketingConsent', e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#0B1B36] rounded border-slate-300"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            I consent to {content.brandName} contacting me via phone, WhatsApp, or email regarding
            this enquiry in accordance with applicable Indian data protection guidelines. I
            understand that marketing outcomes depend on market conditions and no fixed property
            sales are guaranteed.
          </span>
        </label>
        {fieldErrors.marketingConsent && (
          <p className="mt-1 text-xs text-red-700" role="alert">
            {fieldErrors.marketingConsent}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <Send className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          {submitting ? 'Submitting Enquiry...' : 'Submit Consultation Enquiry'}
        </button>
      </div>
    </form>
  );
}
