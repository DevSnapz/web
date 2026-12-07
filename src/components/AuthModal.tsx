import React, { useState } from 'react';
import { isSupabaseConfigured, signInWithGitProvider } from '../lib/supabase';
import type { GitOAuthProvider } from '../types';

interface AuthModalProps {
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

export default function AuthModal({ onClose, reason }: AuthModalProps) {
  const [loadingProvider, setLoadingProvider] = useState<GitOAuthProvider | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOAuth = async (provider: GitOAuthProvider) => {
    setErrorMsg(null);
    setLoadingProvider(provider);
    const { error } = await signInWithGitProvider(provider);
    if (error) {
      setErrorMsg(error.message);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-black/15 bg-[#EEE9E3] p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
              Developer authentication
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-black">
              Sign in with git.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="grid h-8 w-8 place-items-center rounded-full border border-black/15 text-base text-black/60 hover:text-black"
          >
            ×
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-black/65">
          {reason ||
            'Connect GitHub, GitLab, or Bitbucket to publish showcases, apply for open roles, claim starter tasks, and review requests.'}
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-4 rounded-2xl border border-[#ff4d00]/40 bg-white/70 p-4 text-xs leading-relaxed text-black/75">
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

        <div className="mt-6 space-y-2.5">
          {PROVIDERS.map((p) => {
            const isLoading = loadingProvider === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuth(p.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-left transition disabled:opacity-60 ${
                  p.primary
                    ? 'bg-black text-[#EEE9E3] hover:bg-[#ff4d00]'
                    : 'border border-black/15 bg-white/70 text-black hover:border-[#ff4d00] hover:bg-white'
                }`}
              >
                <span className="flex items-center gap-3">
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

        <p className="mt-6 border-t border-black/10 pt-4 font-mono text-[10px] uppercase tracking-wider text-black/45">
          OAuth only · PKCE flow · Row-level security enforced
        </p>
      </div>
    </div>
  );
}
