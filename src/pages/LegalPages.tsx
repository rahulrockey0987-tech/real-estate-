import type { SiteContent } from '../types/agency';

interface LegalPageProps {
  content: SiteContent;
}

export function PrivacyPolicyPage({ content }: LegalPageProps) {
  return (
    <article className="py-16 lg:py-24 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E2E7EF]">
          <p className="text-sm font-medium text-[#9A712A]">Legal &amp; Data Protection</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36]">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500">
            Effective for {content.brandName}, {content.city}, {content.state}, {content.country}
          </p>
        </header>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            1. Information We Collect
          </h2>
          <p>
            When you submit an enquiry or request a marketing consultation on our website, we
            collect only the business contact details you voluntarily provide: your full name,
            company or developer name, mobile number, business email address, project type, service
            requirement, indicative budget, and project description.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            2. Purpose of Processing &amp; Consent (DPDP Act, 2023)
          </h2>
          <p>
            We process your contact details solely to respond to your enquiry, schedule a strategy
            consultation, prepare a tailored marketing proposal, and communicate relevant service
            updates where you have provided explicit consent. We never sell, rent, or trade client
            or prospect contact lists to third-party brokers or data aggregators.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            3. Cookies &amp; Technical Logs
          </h2>
          <p>
            Essential browser storage is used strictly to preserve your cookie preference and secure
            form anti-spam checks. Optional analytics cookies are disabled unless you explicitly
            accept them via the preference banner.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            4. Data Security, Retention &amp; Your Rights
          </h2>
          <p>
            Enquiry records are stored in access-controlled databases protected by role-based
            authentication. Under applicable Indian data protection law, you may request access to,
            correction of, or erasure of your enquiry details, or withdraw marketing consent at any
            time by emailing <span className="font-medium text-[#0B1B36]">{content.email}</span>.
          </p>
        </section>
      </div>
    </article>
  );
}

export function TermsPage({ content }: LegalPageProps) {
  return (
    <article className="py-16 lg:py-24 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E2E7EF]">
          <p className="text-sm font-medium text-[#9A712A]">Commercial Governance</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36]">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-slate-500">
            {content.brandName} · Real Estate Digital Marketing Agency, Hyderabad
          </p>
        </header>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            1. Agency Scope (Not a Property Portal or Brokerage)
          </h2>
          <p>
            {content.brandName} provides digital marketing, creative production, advertising
            management, and web development services for real estate businesses. We do not act as a
            real estate broker, property dealer, or listing marketplace, nor do we verify property
            titles on behalf of buyers.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            2. Separation of Agency Fees &amp; Advertising Spend
          </h2>
          <p>
            Agency retainers cover strategy, creative production, technical setup, and campaign
            management only. Third-party media budgets paid to Google, Meta (Instagram/Facebook),
            YouTube, or LinkedIn are strictly separate from agency fees and are billed directly by
            those platforms to the client’s ad account unless explicitly agreed otherwise in a
            signed Master Services Agreement.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            3. No Guaranteed Property Sales or Fixed Lead Volumes
          </h2>
          <p>
            Digital marketing outcomes depend on project pricing, location demand, market cycles,
            RERA approvals, ad budgets, and client sales-team responsiveness. Accordingly,{' '}
            {content.brandName} makes no guarantee of fixed enquiry numbers, site-visit conversion
            rates, or property unit sales.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            4. Advertising Compliance &amp; Sample Showcase Disclosure
          </h2>
          <p>
            Clients are responsible for furnishing accurate RERA registration numbers, approved floor
            plans, and truthful project specifications for all promotional material in compliance
            with Telangana RERA and ASCI advertising standards. Projects labeled “Sample Concept” or
            “Demonstration Work” on this website are conceptual showcases illustrating agency
            capability and do not represent completed third-party engagements.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
            5. Governing Law &amp; Contact
          </h2>
          <p>
            These terms are governed by the laws of India, with jurisdiction in Hyderabad,
            Telangana. For legal notices or questions, contact{' '}
            <span className="font-medium text-[#0B1B36]">{content.email}</span> or call{' '}
            <span className="tabular-nums">{content.phoneDisplay}</span>.
          </p>
        </section>
      </div>
    </article>
  );
}
