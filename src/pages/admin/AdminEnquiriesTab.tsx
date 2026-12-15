import { useState } from 'react';
import { Download, MessageCircle, Search, Trash2 } from 'lucide-react';
import type { AdminRole, Enquiry, EnquiryStatus } from '../../types/agency';
import { ENQUIRY_STATUSES, buildWhatsAppUrl } from '../../lib/validation';
import { deleteEnquiry, downloadEnquiriesCsv, updateEnquiryStatus } from '../../lib/api';

interface AdminEnquiriesTabProps {
  token: string;
  role: AdminRole;
  brandName: string;
  enquiries: Enquiry[];
  onChanged: () => Promise<void>;
}

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  New: 'text-[#0B1B36] font-semibold',
  Contacted: 'text-blue-800 font-medium',
  Qualified: 'text-[#9A712A] font-semibold',
  Converted: 'text-emerald-700 font-semibold',
  Lost: 'text-slate-500 font-medium',
};

export function AdminEnquiriesTab({
  token,
  role,
  brandName,
  enquiries,
  onChanged,
}: AdminEnquiriesTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const filtered = enquiries.filter((item) => {
    if (statusFilter !== 'All' && item.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.mobile.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.serviceRequired.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    setBusyId(id);
    setFeedback('');
    try {
      await updateEnquiryStatus(token, id, { status });
      await onChanged();
      setFeedback(`Updated ${id} status to ${status}.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setBusyId(id);
    setFeedback('');
    try {
      await updateEnquiryStatus(token, id, { internalNotes: notesDraft });
      await onChanged();
      setFeedback(`Saved internal notes for ${id}.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to save notes.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setFeedback('');
    try {
      await deleteEnquiry(token, id);
      if (selectedId === id) setSelectedId(null);
      await onChanged();
      setFeedback(`Deleted enquiry ${id}.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setFeedback('');
    try {
      const csv = await downloadEnquiriesCsv(token);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enquiries-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback(`Exported ${enquiries.length} enquiry record(s) to CSV.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  const selected = enquiries.find((e) => e.id === selectedId) || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
            Enquiries &amp; Lead Pipeline
          </h2>
          <p className="text-sm text-slate-600">
            Track developer enquiries, update qualification stage, and export CRM-ready CSV reports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting || enquiries.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="px-4 py-2.5 text-sm text-[#0B1B36] bg-[#FBF8F1] border border-[#E2D4B7] rounded-md"
        >
          {feedback}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search enquiries"
            placeholder="Search by name, company, mobile, email, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B88A38]/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2E7EF] rounded-md">
          {(['All', ...ENQUIRY_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0B1B36] text-white'
                  : 'text-slate-600 hover:text-[#0B1B36]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table + Side Detail */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E7EF] rounded-lg p-12 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-[#0B1B36]">
            {enquiries.length === 0
              ? 'No Enquiries Recorded Yet'
              : 'No Enquiries Match Your Filter'}
          </p>
          <p className="text-sm text-slate-600">
            {enquiries.length === 0
              ? 'New consultation requests submitted on the public website will appear here automatically.'
              : 'Clear your search query or switch status filter to see all leads.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              selected ? 'xl:col-span-8' : 'xl:col-span-12'
            } bg-white border border-[#E2E7EF] rounded-lg overflow-x-auto`}
          >
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E7EF] bg-[#F7F8FA] text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Lead &amp; Company</th>
                  <th className="py-3 px-4">Service &amp; Budget</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7EF]">
                {filtered.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-[#F7F8FA]/80 transition-colors ${
                        isSelected ? 'bg-[#FBF8F1]/60' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-semibold text-[#0B1B36]">{item.name}</p>
                        <p className="text-xs text-slate-600">{item.company}</p>
                        <p className="text-xs font-mono-tabular text-slate-500 mt-0.5">
                          {item.mobile} · {item.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-medium text-[#0B1B36]">{item.serviceRequired}</p>
                        <p className="text-xs text-slate-600">{item.projectType}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.monthlyBudget}</p>
                      </td>
                      <td className="py-3.5 px-4 align-top font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <select
                          aria-label={`Update status for ${item.name}`}
                          disabled={busyId === item.id}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className={`text-xs border border-[#CBD5E1] rounded px-2.5 py-1.5 bg-white focus:outline-none focus:border-[#B88A38] ${STATUS_STYLES[item.status]}`}
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(isSelected ? null : item.id);
                              setNotesDraft(item.internalNotes || '');
                            }}
                            className="text-xs font-semibold text-[#0B1B36] hover:text-[#9A712A] px-2 py-1 cursor-pointer"
                          >
                            {isSelected ? 'Close' : 'Details'}
                          </button>
                          {role === 'super_admin' && (
                            <button
                              type="button"
                              aria-label={`Delete enquiry from ${item.name}`}
                              disabled={busyId === item.id}
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selected && (
            <aside className="xl:col-span-4 bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-5">
              <div className="space-y-1 pb-4 border-b border-[#E2E7EF]">
                <p className="text-xs font-mono-tabular text-[#9A712A]">{selected.id}</p>
                <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
                  {selected.name}
                </h3>
                <p className="text-sm text-slate-600">{selected.company}</p>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Project Brief</dt>
                  <dd className="text-slate-800 leading-relaxed mt-0.5">{selected.description}</dd>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <dt className="text-xs text-slate-500">Source Page</dt>
                    <dd className="font-mono-tabular text-xs text-slate-700 mt-0.5">
                      {selected.sourcePage}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Marketing Consent</dt>
                    <dd className="text-xs text-emerald-700 font-medium mt-0.5">
                      {selected.marketingConsent ? 'Verified Yes' : 'No'}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    selected.mobile,
                    `Hello ${selected.name}, thank you for contacting ${brandName} regarding ${selected.serviceRequired} for ${selected.company}. When is a convenient time for a brief strategy discussion?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Message Lead on WhatsApp
                </a>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#E2E7EF]">
                <label
                  htmlFor="internal-lead-notes"
                  className="block text-xs font-semibold text-[#0B1B36]"
                >
                  Internal Follow-Up Notes
                </label>
                <textarea
                  id="internal-lead-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record call outcomes, proposal sent date, or next follow-up..."
                  className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#B88A38]"
                />
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => handleSaveNotes(selected.id)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
