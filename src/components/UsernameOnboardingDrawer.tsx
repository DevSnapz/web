import React, { useEffect, useState } from 'react';
import UsernameField, { type HandleCheckStatus } from './UsernameField';
import {
  checkHandleAvailability,
  formatProfileSaveError,
  sanitizeUsername,
  validateUsername,
} from '../lib/db';
import type { BuilderProfile, GitOAuthProvider } from '../types';

interface UsernameOnboardingDrawerProps {
  isOpen: boolean;
  profile: BuilderProfile | null;
  onSave: (updated: BuilderProfile) => Promise<void>;
  onSkip: () => void;
}

const PROVIDER_LABELS: Record<GitOAuthProvider, string> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  bitbucket: 'Bitbucket',
};

/** Right slide-over drawer shown after first OAuth sign-in so builders can claim their `@username`. */
export default function UsernameOnboardingDrawer({
  isOpen,
  profile,
  onSave,
  onSkip,
}: UsernameOnboardingDrawerProps) {
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [handleStatus, setHandleStatus] = useState<HandleCheckStatus>('idle');
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !profile) return;
    const seed = profile.handle.startsWith('builder-')
      ? sanitizeUsername(profile.name)
      : sanitizeUsername(profile.handle);
    setHandle(seed);
    setDisplayName(profile.name || '');
    setSubmitError(null);
    setSaving(false);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onSkip, saving]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const cleanHandle = sanitizeUsername(handle);
    const err = validateUsername(cleanHandle);
    if (err) {
      setSubmitError(err);
      return;
    }

    setSaving(true);
    setSubmitError(null);
    try {
      const available = await checkHandleAvailability(cleanHandle, profile.id);
      if (!available) {
        setHandleStatus('taken');
        setSubmitError('That @username was just claimed. Pick another handle.');
        setSaving(false);
        return;
      }

      await onSave({
        ...profile,
        handle: cleanHandle,
        name: displayName.trim() || profile.name || cleanHandle,
        usernameSet: true,
      });
    } catch (errObj) {
      setSubmitError(formatProfileSaveError(errObj));
      setSaving(false);
    }
  };

  const providerLabel = PROVIDER_LABELS[profile?.provider ?? 'github'];
  const canSubmit =
    !saving &&
    validateUsername(handle) === null &&
    handleStatus !== 'checking' &&
    handleStatus !== 'taken';

  return (
    <div
      className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={() => !saving && onSkip()}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Claim your Patch Club username"
        className={`absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-black/15 bg-[#EEE9E3] p-6 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:p-8 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {profile && (
          <div className="flex h-full flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-5">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                    Step 02 · Identity setup
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                    Create your @username.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => !saving && onSkip()}
                  aria-label="Close username setup drawer"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white/60 text-base text-black/65 transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
                >
                  ×
                </button>
              </div>

              {/* Connected OAuth Identity Card */}
              <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-black/10 bg-white/80 p-3.5">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="h-11 w-11 shrink-0 rounded-full border border-black/15 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-black">
                      {displayName.trim() || profile.name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#f7f3ee] px-2 py-0.5 font-mono text-[10px] font-medium text-black/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {providerLabel} verified
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-black/55">
                    @{handle || 'your-handle'}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-black/70">
                Choose a unique Patch Club handle shown across showcases, pull requests, and teammate
                invitations. You can change it anytime from your profile.
              </p>

              <form id="username-onboarding-form" onSubmit={handleSubmit} className="mt-6 space-y-4">
                <UsernameField
                  id="onboarding-username"
                  value={handle}
                  userId={profile.id}
                  active={isOpen}
                  onChange={(next) => {
                    setHandle(next);
                    setSubmitError(null);
                  }}
                  onStatusChange={(nextStatus) => setHandleStatus(nextStatus)}
                />

                <div>
                  <label
                    htmlFor="onboarding-display-name"
                    className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55"
                  >
                    Display name
                  </label>
                  <input
                    id="onboarding-display-name"
                    type="text"
                    required
                    maxLength={60}
                    placeholder="Alex Rivera"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black placeholder:text-black/30 focus:border-[#ff4d00] focus:outline-none"
                  />
                </div>

                <div className="rounded-2xl border border-black/10 bg-white/60 p-3.5 font-mono text-[11px] leading-relaxed text-black/60">
                  3–24 lowercase characters: letters, numbers, hyphens (<code className="text-black">-</code>),
                  or underscores (<code className="text-black">_</code>).
                </div>

                {submitError && (
                  <div className="rounded-2xl border border-[#ff4d00]/40 bg-white p-3.5 text-xs text-[#ff4d00]">
                    {submitError}
                  </div>
                )}
              </form>
            </div>

            <div className="border-t border-black/10 pt-5 space-y-2.5">
              <button
                type="submit"
                form="username-onboarding-form"
                disabled={!canSubmit}
                className="flex w-full items-center justify-center rounded-full bg-[#ff4d00] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#050505] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {saving ? 'Saving username...' : `Claim @${handle || 'username'} & continue`}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={onSkip}
                className="w-full rounded-full border border-black/15 bg-white/60 px-5 py-2.5 font-mono text-[11px] font-medium text-black/65 transition hover:border-black hover:text-black disabled:opacity-50"
              >
                Keep @{profile.handle} for now
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
