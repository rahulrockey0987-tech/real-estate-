import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import type { AdminUserPublic } from '../../types/agency';
import { bootstrapAdmin, fetchBootstrapStatus, loginAdmin } from '../../lib/api';

interface AdminAuthGateProps {
  brandName: string;
  onAuthenticated: (token: string, user: AdminUserPublic) => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  brandName,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchBootstrapStatus()
      .then((status) => {
        if (!mounted) return;
        setNeedsSetup(status.needsSetup);
      })
      .catch(() => {
        if (!mounted) return;
        setError('Unable to reach authentication service.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = needsSetup
        ? await bootstrapAdmin({ name, email, password })
        : await loginAdmin({ email, password });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1B36] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Website
          </button>
          <span className="text-xs font-mono-tabular text-slate-500">RBAC Admin Portal</span>
        </div>

        <div className="bg-white border border-[#E2E7EF] rounded-lg p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9A712A]">
              {needsSetup ? (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{brandName}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1B36]">
              {loading
                ? 'Checking Access...'
                : needsSetup
                  ? 'Initialize Agency Administrator'
                  : 'Administrator Sign In'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {needsSetup
                ? 'No administrator account is configured yet. Claim the primary Super Admin account below; this setup form locks permanently once completed.'
                : 'Sign in with your administrator email and password to manage enquiries, services, packages, portfolio, and site settings.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!loading && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-setup-name"
                    className="block text-sm font-medium text-[#0B1B36] mb-1.5"
                  >
                    Administrator Full Name
                  </label>
                  <input
                    id="admin-setup-name"
                    type="text"
                    required
                    placeholder="e.g., Arjun Rao"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B88A38]/40 focus:border-[#B88A38]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-[#0B1B36] mb-1.5"
                >
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@rmventures.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B88A38]/40 focus:border-[#B88A38]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#0B1B36] mb-1.5"
                >
                  Password {needsSetup ? '(minimum 8 characters)' : ''}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={needsSetup ? 8 : 1}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  placeholder="Enter secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B88A38]/40 focus:border-[#B88A38]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Verifying...'
                  : needsSetup
                    ? 'Create Super Admin Account'
                    : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>

        <p className="text-xs text-center text-slate-500">
          Passwords are hashed server-side using scrypt. Sessions stay in memory only.
        </p>
      </div>
    </div>
  );
}
