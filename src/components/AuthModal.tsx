import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured, signInWithGitProvider } from '../lib/supabase';
import type { GitOAuthProvider } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

const PROVIDERS: Array<{
  id: GitOAuthProvider;
  label: string;
  sublabel: string;
  primary?: boolean;
  icon: React.ReactNode;
}> = [
  {
    id: 'github',
    label: 'Continue with GitHub',
    sublabel: 'Repositories, handle & avatar',
    primary: true,
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
      </svg>
    ),
  },
  {
    id: 'gitlab',
    label: 'Continue with GitLab',
    sublabel: 'GitLab identity & username',
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z" />
      </svg>
    ),
  },
  {
    id: 'bitbucket',
    label: 'Continue with Bitbucket',
    sublabel: 'Atlassian Bitbucket account',
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M2.65 3a.65.65 0 0 0-.64.75l2.73 16.58a.89.89 0 0 0 .87.74h13.07a.65.65 0 0 0 .64-.55L22 3.75a.65.65 0 0 0-.64-.75H2.65Zm11.42 12.02H9.95l-1.1-5.8h6.33l-1.11 5.8Z" />
      </svg>
    ),
  },
];

export default function AuthModal({ isOpen, onClose, reason }: AuthModalProps) {
  const [loadingProvider, setLoadingProvider] = useState<GitOAuthProvider | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [displayReason, setDisplayReason] = useState<string | undefined>(reason);

  useEffect(() => {
    if (isOpen) {
      setDisplayReason(reason);
      setErrorMsg(null);
    }
  }, [isOpen, reason]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleOAuth = async (provider: GitOAuthProvider) => {
    setErrorMsg(null);
    setLoadingProvider(provider);
    try {
      const { error } = await signInWithGitProvider(provider);
      if (error) throw error;
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not start sign-in. Please retry.');
      setLoadingProvider(null);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Right Slide-Over Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sign in with git"
        className={`absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-black/15 bg-[#EEE9E3] p-6 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:p-8 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-5">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                Developer authentication
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                Sign in with git.
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in drawer"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white/60 text-base text-black/65 transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
            >
              ×
            </button>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-black/70">
            {displayReason ||
              'Connect GitHub, GitLab, or Bitbucket to publish showcases, apply for open roles, claim starter tasks, and review requests.'}
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl border border-black/10 bg-[#f7f3ee]">
            <img
              src="/flows/strips/strip-oauth.svg"
              alt="OAuth PKCE handshake, database profile trigger, and RLS session flow"
              className="block h-auto w-full"
            />
          </div>

          <div className="mt-2 flex justify-end">
            <Link
              to="/flows?flow=git-oauth-identity"
              onClick={onClose}
              className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00] hover:underline"
            >
              Inspect full OAuth SVG flow →
            </Link>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-4 rounded-2xl border border-[#ff4d00]/40 bg-white/75 p-4 text-xs leading-relaxed text-black/75">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00]">
                Setup required
              </p>
              <p className="mt-1">
                Add <code className="font-mono font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
                <code className="font-mono font-semibold">.env.local</code> and enable GitHub / GitLab / Bitbucket under{' '}
                <strong>Authentication → Providers</strong> in Supabase.
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 rounded-2xl border border-[#ff4d00]/40 bg-white p-3.5 text-xs text-[#ff4d00]">
              {errorMsg}
            </div>
          )}

          <div className="mt-6 space-y-3">
            {PROVIDERS.map((p) => {
              const isLoading = loadingProvider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={loadingProvider !== null}
                  onClick={() => handleOAuth(p.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-5 py-4 text-left transition disabled:opacity-60 ${
                    p.primary
                      ? 'bg-black text-[#EEE9E3] hover:bg-[#ff4d00]'
                      : 'border border-black/15 bg-white/75 text-black hover:border-[#ff4d00] hover:bg-white'
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    {p.icon}
                    <span>
                      <span className="block text-sm font-semibold">
                        {isLoading ? 'Redirecting…' : p.label}
                      </span>
                      <span
                        className={`block text-[11px] ${
                          p.primary ? 'text-white/60' : 'text-black/45'
                        }`}
                      >
                        {p.sublabel}
                      </span>
                    </span>
                  </span>
                  <span className="text-sm">→</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 space-y-2 border-t border-black/10 pt-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-black/45">
            OAuth only · PKCE flow · Row-level security enforced
          </p>
          <p className="text-[11px] text-black/55">
            By continuing, you agree to our{' '}
            <Link
              to="/terms"
              onClick={onClose}
              className="font-semibold text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00]"
            >
              Terms
            </Link>{' '}
            and{' '}
            <Link
              to="/privacy"
              onClick={onClose}
              className="font-semibold text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00]"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </aside>
    </div>
  );
}
