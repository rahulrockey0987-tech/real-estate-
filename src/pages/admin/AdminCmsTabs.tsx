import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type {
  AdminRole,
  AdminUserPublic,
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ServiceItem,
  SiteContent,
  VerifiedTestimonial,
} from '../../types/agency';
import {
  createAdminUser,
  deleteAdminUser,
  deletePackage,
  deletePortfolioItem,
  deleteService,
  fetchAdminUsers,
  savePackage,
  savePortfolioItem,
  saveService,
  updateSiteContent,
} from '../../lib/api';

const PRESET_PORTFOLIO_IMAGES = [
  {
    label: 'Hyderabad Skyline Towers',
    url: '/src/assets/images/hero_hyderabad_skyline_1797345601334.jpg',
  },
  {
    label: 'Gated Luxury Villas',
    url: '/src/assets/images/portfolio_luxury_villas_1797345599985.jpg',
  },
  {
    label: 'Township Aerial Drone',
    url: '/src/assets/images/portfolio_drone_aerial_1797345601072.jpg',
  },
  {
    label: 'Penthouse Interior',
    url: '/src/assets/images/portfolio_penthouse_interior_1797345602027.jpg',
  },
  {
    label: 'Commercial Glass Tower',
    url: '/src/assets/images/portfolio_commercial_tower_1797345602393.jpg',
  },
  {
    label: 'Agency Executive Studio',
    url: '/src/assets/images/about_agency_studio_1797345603652.jpg',
  },
];

// ================= SERVICES CMS =================
export function AdminServicesTab({
  token,
  services,
  onSaved,
}: {
  token: string;
  services: ServiceItem[];
  onSaved: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [benefitsText, setBenefitsText] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const openEditor = (item?: ServiceItem) => {
    setStatusMsg('');
    if (item) {
      setEditing({ ...item });
      setBenefitsText(item.benefits.join('\n'));
      setDeliverablesText(item.deliverables.join('\n'));
    } else {
      setEditing({
        title: '',
        shortDescription: '',
        fullDescription: '',
        idealFor: '',
        featured: false,
        order: services.length + 1,
      });
      setBenefitsText('');
      setDeliverablesText('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setStatusMsg('');
    try {
      await saveService(token, {
        ...editing,
        benefits: benefitsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        deliverables: deliverablesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onSaved();
      setEditing(null);
      setStatusMsg('Service saved and published.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setStatusMsg('');
    try {
      await deleteService(token, id);
      await onSaved();
      setStatusMsg('Service removed.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">Manage Services</h2>
          <p className="text-sm text-slate-600">
            Configure the real estate marketing services shown on the Home and Services pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          Add Service
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="px-4 py-2.5 text-sm bg-[#FBF8F1] border border-[#E2D4B7] rounded-md">
          {statusMsg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-4"
        >
          <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
            {editing.id ? 'Edit Service' : 'New Service'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Title</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Ideal For</label>
              <input
                type="text"
                value={editing.idealFor || ''}
                onChange={(e) => setEditing({ ...editing, idealFor: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Short Summary</label>
            <textarea
              rows={2}
              value={editing.shortDescription || ''}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Full Service Description
            </label>
            <textarea
              rows={3}
              value={editing.fullDescription || ''}
              onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
                Benefits (one per line)
              </label>
              <textarea
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
                Deliverables (one per line)
              </label>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              Feature on Home page
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm border border-[#CBD5E1] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                {saving ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E2E7EF] rounded-lg divide-y divide-[#E2E7EF]">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-mono-tabular text-[#9A712A]">
                {String(srv.order).padStart(2, '0')} · {srv.featured ? 'Featured on Home' : 'Services Page'}
              </p>
              <h3 className="font-semibold text-[#0B1B36]">{srv.title}</h3>
              <p className="text-xs text-slate-600 line-clamp-1">{srv.shortDescription}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEditor(srv)}
                className="px-3 py-1.5 text-xs font-semibold text-[#0B1B36] border border-[#CBD5E1] hover:bg-[#F7F8FA] rounded cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Delete service ${srv.title}`}
                onClick={() => handleDelete(srv.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= PACKAGES CMS =================
export function AdminPackagesTab({
  token,
  packages,
  onSaved,
}: {
  token: string;
  packages: PricingPackage[];
  onSaved: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<PricingPackage> | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const openEditor = (pkg?: PricingPackage) => {
    setStatusMsg('');
    if (pkg) {
      setEditing({ ...pkg });
      setFeaturesText(pkg.features.join('\n'));
    } else {
      setEditing({
        tier: '',
        subtitle: '',
        targetAudience: '',
        ctaLabel: 'Request a Quote',
        highlighted: false,
        adSpendNote:
          'Agency retainer fee is billed separately from Meta/Google advertising spend.',
        order: packages.length + 1,
      });
      setFeaturesText('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await savePackage(token, {
        ...editing,
        features: featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onSaved();
      setEditing(null);
      setStatusMsg('Pricing package updated.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
            Manage Pricing Packages
          </h2>
          <p className="text-sm text-slate-600">
            Configure Starter, Growth, and Premium package inclusions and ad-spend disclosures.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          Add Package
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="px-4 py-2.5 text-sm bg-[#FBF8F1] border border-[#E2D4B7] rounded-md">
          {statusMsg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Tier Name</label>
              <input
                type="text"
                required
                value={editing.tier || ''}
                onChange={(e) => setEditing({ ...editing, tier: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">CTA Label</label>
              <input
                type="text"
                value={editing.ctaLabel || ''}
                onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
                Target Audience
              </label>
              <input
                type="text"
                value={editing.targetAudience || ''}
                onChange={(e) => setEditing({ ...editing, targetAudience: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Subtitle</label>
            <input
              type="text"
              value={editing.subtitle || ''}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Included Deliverables (one per line)
            </label>
            <textarea
              rows={5}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Advertising Spend Separation Note
            </label>
            <input
              type="text"
              value={editing.adSpendNote || ''}
              onChange={(e) => setEditing({ ...editing, adSpendNote: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.highlighted)}
                onChange={(e) => setEditing({ ...editing, highlighted: e.target.checked })}
              />
              Highlight as recommended tier
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm border border-[#CBD5E1] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Package'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white border border-[#E2E7EF] rounded-lg p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-mono-tabular text-[#9A712A]">
                {pkg.tier} {pkg.highlighted ? '· Highlighted' : ''}
              </p>
              <p className="text-sm text-slate-600">{pkg.subtitle}</p>
              <p className="text-xs text-slate-500">{pkg.features.length} deliverable(s)</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#E2E7EF]">
              <button
                type="button"
                onClick={() => openEditor(pkg)}
                className="text-xs font-semibold text-[#0B1B36] hover:text-[#9A712A] cursor-pointer"
              >
                Edit Package
              </button>
              <button
                type="button"
                aria-label={`Delete package ${pkg.tier}`}
                onClick={async () => {
                  await deletePackage(token, pkg.id);
                  await onSaved();
                  setStatusMsg(`Deleted ${pkg.tier} package.`);
                }}
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= PORTFOLIO CMS =================
const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Property Campaigns',
  'Sample Advertisements',
  'Social Creatives',
  'Promotional Videos',
  'Website Projects',
  'Campaign Case Studies',
];

export function AdminPortfolioTab({
  token,
  portfolio,
  onSaved,
}: {
  token: string;
  portfolio: PortfolioItem[];
  onSaved: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<PortfolioItem> | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const openEditor = (item?: PortfolioItem) => {
    setStatusMsg('');
    if (item) {
      setEditing({ ...item });
      setDeliverablesText(item.deliverables.join('\n'));
    } else {
      setEditing({
        title: '',
        category: 'Property Campaigns',
        isSample: true,
        microMarket: 'Hyderabad, Telangana',
        propertySegment: 'Residential Development',
        summary: '',
        strategyOverview: '',
        imageUrl: PRESET_PORTFOLIO_IMAGES[0].url,
        featured: false,
        order: portfolio.length + 1,
      });
      setDeliverablesText('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await savePortfolioItem(token, {
        ...editing,
        deliverables: deliverablesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onSaved();
      setEditing(null);
      setStatusMsg('Portfolio item saved.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">Manage Portfolio</h2>
          <p className="text-sm text-slate-600">
            Maintain demonstration concepts and publish verified real estate campaigns clearly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          Add Project
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="px-4 py-2.5 text-sm bg-[#FBF8F1] border border-[#E2D4B7] rounded-md">
          {statusMsg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Title</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Category</label>
              <select
                value={editing.category || 'Property Campaigns'}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as PortfolioCategory })
                }
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white"
              >
                {PORTFOLIO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
                Hyderabad Micro-Market
              </label>
              <input
                type="text"
                value={editing.microMarket || ''}
                onChange={(e) => setEditing({ ...editing, microMarket: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
                Property Segment
              </label>
              <input
                type="text"
                value={editing.propertySegment || ''}
                onChange={(e) => setEditing({ ...editing, propertySegment: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Visual Asset</label>
            <select
              value={editing.imageUrl || PRESET_PORTFOLIO_IMAGES[0].url}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white"
            >
              {PRESET_PORTFOLIO_IMAGES.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Short Summary</label>
            <textarea
              rows={2}
              value={editing.summary || ''}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Campaign Strategy Overview
            </label>
            <textarea
              rows={3}
              value={editing.strategyOverview || ''}
              onChange={(e) => setEditing({ ...editing, strategyOverview: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Deliverables (one per line)
            </label>
            <textarea
              rows={3}
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isSample !== false}
                  onChange={(e) => setEditing({ ...editing, isSample: e.target.checked })}
                />
                Mark as Sample Demonstration Work
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Feature on Home
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm border border-[#CBD5E1] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E2E7EF] rounded-lg divide-y divide-[#E2E7EF]">
        {portfolio.map((item) => (
          <div
            key={item.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-xs text-[#9A712A]">
                {item.isSample ? 'Sample Concept' : 'Client Project'} · {item.category} ·{' '}
                {item.microMarket}
              </p>
              <h3 className="font-semibold text-[#0B1B36]">{item.title}</h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEditor(item)}
                className="px-3 py-1.5 text-xs font-semibold text-[#0B1B36] border border-[#CBD5E1] hover:bg-[#F7F8FA] rounded cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Delete portfolio item ${item.title}`}
                onClick={async () => {
                  await deletePortfolioItem(token, item.id);
                  await onSaved();
                  setStatusMsg(`Removed "${item.title}".`);
                }}
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= WEBSITE CONTENT CMS =================
export function AdminContentTab({
  token,
  content,
  onSaved,
}: {
  token: string;
  content: SiteContent;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<SiteContent>({ ...content });
  const [areasText, setAreasText] = useState(content.serviceAreas.join(', '));
  const [newTestimonial, setNewTestimonial] = useState<Omit<VerifiedTestimonial, 'id' | 'verifiedAt'>>({
    authorName: '',
    role: '',
    company: '',
    projectType: '',
    quote: '',
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    setDraft({ ...content });
    setAreasText(content.serviceAreas.join(', '));
  }, [content]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      await updateSiteContent(token, {
        ...draft,
        phoneHref: `tel:${draft.phoneDisplay.replace(/[^\d+]/g, '')}`,
        serviceAreas: areasText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onSaved();
      setStatusMsg('Website identity and content updated live.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTestimonial = async () => {
    if (!newTestimonial.authorName.trim() || !newTestimonial.quote.trim()) return;
    const nextList: VerifiedTestimonial[] = [
      ...draft.testimonials,
      {
        ...newTestimonial,
        id: `tst-${Date.now().toString(36)}`,
        verifiedAt: new Date().toISOString().split('T')[0],
      },
    ];
    setSaving(true);
    try {
      await updateSiteContent(token, { testimonials: nextList });
      setNewTestimonial({ authorName: '', role: '', company: '', projectType: '', quote: '' });
      await onSaved();
      setStatusMsg('Verified client testimonial added.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
          Manage Website Content &amp; Brand Identity
        </h2>
        <p className="text-sm text-slate-600">
          Update the configurable agency name, hero copy, WhatsApp/phone contact details, Hyderabad
          corridors, and verified client testimonials.
        </p>
      </div>

      {statusMsg && (
        <div role="status" className="px-4 py-2.5 text-sm bg-[#FBF8F1] border border-[#E2D4B7] rounded-md">
          {statusMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cms-brand-name" className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Configurable Agency Brand Name
            </label>
            <input
              id="cms-brand-name"
              type="text"
              required
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label htmlFor="cms-email" className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Business Email
            </label>
            <input
              id="cms-email"
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label htmlFor="cms-phone" className="block text-xs font-semibold text-[#0B1B36] mb-1">
              Phone Number Display
            </label>
            <input
              id="cms-phone"
              type="text"
              value={draft.phoneDisplay}
              onChange={(e) => setDraft({ ...draft, phoneDisplay: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label htmlFor="cms-whatsapp" className="block text-xs font-semibold text-[#0B1B36] mb-1">
              WhatsApp Number (digits with country code, e.g. 919849012345)
            </label>
            <input
              id="cms-whatsapp"
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md font-mono-tabular"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cms-hero-headline" className="block text-xs font-semibold text-[#0B1B36] mb-1">
            Hero Headline
          </label>
          <input
            id="cms-hero-headline"
            type="text"
            value={draft.heroHeadline}
            onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>

        <div>
          <label htmlFor="cms-hero-sub" className="block text-xs font-semibold text-[#0B1B36] mb-1">
            Hero Subtitle
          </label>
          <input
            id="cms-hero-sub"
            type="text"
            value={draft.heroSubtitle}
            onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>

        <div>
          <label htmlFor="cms-address" className="block text-xs font-semibold text-[#0B1B36] mb-1">
            Hyderabad Office / Corridor Address
          </label>
          <input
            id="cms-address"
            type="text"
            value={draft.officeAddress}
            onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>

        <div>
          <label htmlFor="cms-areas" className="block text-xs font-semibold text-[#0B1B36] mb-1">
            Hyderabad Service Areas (comma-separated)
          </label>
          <input
            id="cms-areas"
            type="text"
            value={areasText}
            onChange={(e) => setAreasText(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Mission</label>
            <textarea
              rows={3}
              value={draft.mission}
              onChange={(e) => setDraft({ ...draft, mission: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Vision</label>
            <textarea
              rows={3}
              value={draft.vision}
              onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md cursor-pointer"
        >
          <Save className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          {saving ? 'Publishing...' : 'Save Website Content'}
        </button>
      </form>

      {/* Genuine Testimonials Manager */}
      <div className="bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-5">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
            Genuine Client Testimonials
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Publish verified client testimonials only after receiving written approval from real
            developers or builders.
          </p>
        </div>

        {draft.testimonials.length > 0 && (
          <div className="divide-y divide-[#E2E7EF] border border-[#E2E7EF] rounded-md">
            {draft.testimonials.map((t) => (
              <div key={t.id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-[#0B1B36]">“{t.quote}”</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t.authorName} · {t.role}, {t.company} ({t.projectType})
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove testimonial by ${t.authorName}`}
                  onClick={async () => {
                    await updateSiteContent(token, {
                      testimonials: draft.testimonials.filter((x) => x.id !== t.id),
                    });
                    await onSaved();
                  }}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <input
            type="text"
            placeholder="Client Full Name"
            value={newTestimonial.authorName}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, authorName: e.target.value })}
            className="px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
          <input
            type="text"
            placeholder="Role (e.g., Managing Director)"
            value={newTestimonial.role}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, role: e.target.value })}
            className="px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
          <input
            type="text"
            placeholder="Developer / Company Name"
            value={newTestimonial.company}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, company: e.target.value })}
            className="px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
          <input
            type="text"
            placeholder="Project Type (e.g., Kokapet Villas)"
            value={newTestimonial.projectType}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, projectType: e.target.value })}
            className="px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Verified client quote..."
          value={newTestimonial.quote}
          onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
        />
        <button
          type="button"
          disabled={saving || !newTestimonial.authorName.trim() || !newTestimonial.quote.trim()}
          onClick={handleAddTestimonial}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] disabled:opacity-50 rounded-md cursor-pointer"
        >
          Publish Verified Testimonial
        </button>
      </div>
    </div>
  );
}

// ================= TEAM / RBAC USERS TAB (SUPER ADMIN ONLY) =================
export function AdminTeamTab({ token }: { token: string }) {
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('manager');
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const res = await fetchAdminUsers(token);
      setUsers(res.users);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to load admin team.');
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await createAdminUser(token, { name, email, password, role });
      setName('');
      setEmail('');
      setPassword('');
      setMsg('Team account created with hashed credentials.');
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Could not create user.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
          Team &amp; Role-Based Access Control
        </h2>
        <p className="text-sm text-slate-600">
          Super Admins can manage team accounts and delete enquiries; Managers can manage enquiries,
          services, packages, portfolio, and site copy.
        </p>
      </div>

      {msg && (
        <div role="status" className="px-4 py-2.5 text-sm bg-[#FBF8F1] border border-[#E2D4B7] rounded-md">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white border border-[#E2E7EF] rounded-lg p-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Password (8+)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B1B36] mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white"
          >
            <option value="manager">Manager</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md cursor-pointer"
        >
          Add User
        </button>
      </form>

      <div className="bg-white border border-[#E2E7EF] rounded-lg divide-y divide-[#E2E7EF]">
        {users.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No additional database admin users configured yet.
          </p>
        ) : (
          users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm text-[#0B1B36]">{u.name}</p>
                <p className="text-xs text-slate-600">
                  {u.email} · {u.role === 'super_admin' ? 'Super Admin' : 'Manager'}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove user ${u.email}`}
                onClick={async () => {
                  try {
                    await deleteAdminUser(token, u.id);
                    await load();
                  } catch (err) {
                    setMsg(err instanceof Error ? err.message : 'Cannot delete user.');
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
