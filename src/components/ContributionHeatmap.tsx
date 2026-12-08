import React, { useEffect, useMemo, useState } from 'react';
import {
  buildYearGrid,
  fetchGithubContributions,
  fetchGitlabContributions,
  verifyGithubAccount,
  verifyGitlabAccount,
  type ContributionCalendarData,
  type ContributionProvider,
} from '../lib/contributions';
import { parseExternalGitUsername } from '../lib/db';
import type { BuilderProfile } from '../types';

interface ContributionHeatmapProps {
  profile: BuilderProfile;
  activeRequestsCount: number;
  canEdit: boolean;
  onUpdateProfile: (next: BuilderProfile) => Promise<void> | void;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-black/[0.06]',
  1: 'bg-[#ff8051]/35',
  2: 'bg-[#ff8051]/70',
  3: 'bg-[#ff4d00]',
  4: 'bg-black',
};

function GitHubGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function GitLabGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
      <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z" />
    </svg>
  );
}

/** Real GitHub & GitLab engineering contribution graph with cross-provider linking and privacy toggles. */
export default function ContributionHeatmap({
  profile,
  activeRequestsCount,
  canEdit,
  onUpdateProfile,
}: ContributionHeatmapProps) {
  const githubUsername = useMemo(
    () =>
      profile.githubUsername?.trim() ||
      (profile.provider === 'github' ? parseExternalGitUsername(profile.github, 'github') : ''),
    [profile.githubUsername, profile.provider, profile.github]
  );

  const gitlabUsername = useMemo(
    () =>
      profile.gitlabUsername?.trim() ||
      (profile.provider === 'gitlab' ? parseExternalGitUsername(profile.github, 'gitlab') : ''),
    [profile.gitlabUsername, profile.provider, profile.github]
  );

  const showGithub = profile.showGithubContributions ?? true;
  const showGitlab = profile.showGitlabContributions ?? true;

  const isGithubActive = Boolean(githubUsername && showGithub);
  const isGitlabActive = Boolean(gitlabUsername && showGitlab);

  const [githubData, setGithubData] = useState<ContributionCalendarData | null>(null);
  const [gitlabData, setGitlabData] = useState<ContributionCalendarData | null>(null);
  const [loadingGh, setLoadingGh] = useState(false);
  const [loadingGl, setLoadingGl] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [glError, setGlError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [viewMode, setViewMode] = useState<'combined' | 'github' | 'gitlab'>('combined');
  const [linkingProvider, setLinkingProvider] = useState<ContributionProvider | null>(null);
  const [accountInput, setAccountInput] = useState('');
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [savingVisibility, setSavingVisibility] = useState(false);

  // Keep viewMode valid whenever providers are hidden or disconnected
  useEffect(() => {
    if (viewMode === 'github' && !isGithubActive) setViewMode('combined');
    if (viewMode === 'gitlab' && !isGitlabActive) setViewMode('combined');
  }, [viewMode, isGithubActive, isGitlabActive]);

  // Fetch GitHub calendar when enabled & username exists
  useEffect(() => {
    if (!isGithubActive || !githubUsername) {
      setGithubData(null);
      setGhError(null);
      setLoadingGh(false);
      return;
    }

    let cancelled = false;
    setLoadingGh(true);
    setGhError(null);

    fetchGithubContributions(githubUsername)
      .then((res) => {
        if (cancelled) return;
        setGithubData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setGhError(err instanceof Error ? err.message : 'Failed to load GitHub activity.');
      })
      .finally(() => {
        if (!cancelled) setLoadingGh(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isGithubActive, githubUsername, retryTick]);

  // Fetch GitLab calendar when enabled & username exists
  useEffect(() => {
    if (!isGitlabActive || !gitlabUsername) {
      setGitlabData(null);
      setGlError(null);
      setLoadingGl(false);
      return;
    }

    let cancelled = false;
    setLoadingGl(true);
    setGlError(null);

    fetchGitlabContributions(gitlabUsername)
      .then((res) => {
        if (cancelled) return;
        setGitlabData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setGlError(err instanceof Error ? err.message : 'Failed to load GitLab activity.');
      })
      .finally(() => {
        if (!cancelled) setLoadingGl(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isGitlabActive, gitlabUsername, retryTick]);

  const effectiveFilter: 'combined' | 'github' | 'gitlab' =
    viewMode === 'github' && isGithubActive
      ? 'github'
      : viewMode === 'gitlab' && isGitlabActive
        ? 'gitlab'
        : 'combined';

  const { columns, monthLabels } = useMemo(
    () =>
      buildYearGrid(
        isGithubActive ? githubData?.byDate || {} : null,
        isGitlabActive ? gitlabData?.byDate || {} : null,
        effectiveFilter
      ),
    [isGithubActive, isGitlabActive, githubData, gitlabData, effectiveFilter]
  );

  const totalCount =
    effectiveFilter === 'github'
      ? githubData?.total || 0
      : effectiveFilter === 'gitlab'
        ? gitlabData?.total || 0
        : (isGithubActive ? githubData?.total || 0 : 0) +
          (isGitlabActive ? gitlabData?.total || 0 : 0);

  const isLoadingAny = loadingGh || loadingGl;
  const bothActive = isGithubActive && isGitlabActive;
  const neitherShown = !isGithubActive && !isGitlabActive;

  const openLinkPrompt = (provider: ContributionProvider) => {
    setLinkingProvider(provider);
    setAccountInput(provider === 'github' ? githubUsername : gitlabUsername);
    setLinkError(null);
  };

  const handleToggleProviderVisibility = async (
    provider: ContributionProvider,
    nextVisible: boolean
  ) => {
    setSavingVisibility(true);
    try {
      if (provider === 'github') {
        await onUpdateProfile({ ...profile, showGithubContributions: nextVisible });
        if (nextVisible && !githubUsername) openLinkPrompt('github');
      } else {
        await onUpdateProfile({ ...profile, showGitlabContributions: nextVisible });
        if (nextVisible && !gitlabUsername) openLinkPrompt('gitlab');
      }
      if (!nextVisible && linkingProvider === provider) {
        setLinkingProvider(null);
      }
    } finally {
      setSavingVisibility(false);
    }
  };

  const handleSaveLinkedAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkingProvider) return;

    const clean = parseExternalGitUsername(accountInput, linkingProvider);
    if (!clean) {
      setLinkError(
        linkingProvider === 'github'
          ? 'Enter a valid GitHub username or profile URL.'
          : 'Enter a valid GitLab username or profile URL.'
      );
      return;
    }

    setVerifyingAccount(true);
    setLinkError(null);

    const verified =
      linkingProvider === 'github'
        ? await verifyGithubAccount(clean)
        : await verifyGitlabAccount(clean);

    if (!verified.valid) {
      setLinkError(verified.error || 'Account could not be verified.');
      setVerifyingAccount(false);
      return;
    }

    try {
      if (linkingProvider === 'github') {
        await onUpdateProfile({
          ...profile,
          githubUsername: verified.username,
          showGithubContributions: true,
        });
      } else {
        await onUpdateProfile({
          ...profile,
          gitlabUsername: verified.username,
          showGitlabContributions: true,
        });
      }
      setLinkingProvider(null);
      setAccountInput('');
    } catch (err) {
      setLinkError(
        err instanceof Error ? err.message : 'Could not save linked account right now.'
      );
    } finally {
      setVerifyingAccount(false);
    }
  };

  const headingLabel = (() => {
    if (neitherShown) return 'Git contribution activity';
    if (isLoadingAny && totalCount === 0) return 'Loading Git contributions…';
    if (effectiveFilter === 'github') {
      return `${totalCount.toLocaleString()} GitHub contributions in the last year`;
    }
    if (effectiveFilter === 'gitlab') {
      return `${totalCount.toLocaleString()} GitLab contributions in the last year`;
    }
    if (bothActive) {
      return `${totalCount.toLocaleString()} GitHub + GitLab contributions in the last year`;
    }
    if (isGithubActive) {
      return `${totalCount.toLocaleString()} GitHub contributions in the last year`;
    }
    return `${totalCount.toLocaleString()} GitLab contributions in the last year`;
  })();

  const cellTitle = (cell: {
    date: string;
    count: number;
    githubCount: number;
    gitlabCount: number;
    isFuture: boolean;
  }) => {
    if (cell.isFuture) return '';
    if (bothActive && effectiveFilter === 'combined') {
      return `${cell.date} · ${cell.count} contribution${cell.count === 1 ? '' : 's'} (GitHub: ${cell.githubCount}, GitLab: ${cell.gitlabCount})`;
    }
    return `${cell.date} · ${cell.count} contribution${cell.count === 1 ? '' : 's'}`;
  };

  return (
    <div>
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-black">{headingLabel}</h2>
        <span className="font-mono text-xs text-black/45">{activeRequestsCount} active requests</span>
      </div>

      <div className="mt-4 rounded-[1.75rem] border border-black/15 bg-white/60 p-6">
        {/* Provider Controls Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Authenticated / Connected Provider Badges + Switcher */}
            {bothActive && (
              <div className="inline-flex rounded-full border border-black/10 bg-[#f7f3ee] p-0.5">
                {(
                  [
                    ['combined', 'Combined'],
                    ['github', `GitHub (${githubData?.total ?? 0})`],
                    ['gitlab', `GitLab (${gitlabData?.total ?? 0})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setViewMode(key)}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition ${
                      effectiveFilter === key
                        ? 'bg-black text-[#EEE9E3]'
                        : 'text-black/60 hover:text-black'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {isGithubActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 font-mono text-[11px] font-medium text-black">
                <GitHubGlyph />
                <span>@{githubUsername}</span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openLinkPrompt('github')}
                    className="ml-0.5 text-[10px] text-black/45 hover:text-[#ff4d00]"
                    title="Change GitHub account"
                  >
                    Edit
                  </button>
                )}
              </span>
            )}

            {isGitlabActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 font-mono text-[11px] font-medium text-black">
                <span className="text-[#ff4d00]">
                  <GitLabGlyph />
                </span>
                <span>@{gitlabUsername}</span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openLinkPrompt('gitlab')}
                    className="ml-0.5 text-[10px] text-black/45 hover:text-[#ff4d00]"
                    title="Change GitLab account"
                  >
                    Edit
                  </button>
                )}
              </span>
            )}
          </div>

          {/* Connect Other Provider + "Don't show GitHub" / "Don't show GitLab" Controls */}
          {canEdit && (
            <div className="flex flex-wrap items-center gap-2">
              {!gitlabUsername && showGitlab && (
                <button
                  type="button"
                  onClick={() => openLinkPrompt('gitlab')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4d00]/40 bg-[#FFF4EF] px-3 py-1 font-mono text-[11px] font-semibold text-[#ff4d00] transition hover:bg-[#ff4d00] hover:text-white"
                >
                  <GitLabGlyph />
                  <span>+ Add GitLab account</span>
                </button>
              )}

              {!githubUsername && showGithub && (
                <button
                  type="button"
                  onClick={() => openLinkPrompt('github')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-black transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
                >
                  <GitHubGlyph />
                  <span>+ Add GitHub account</span>
                </button>
              )}

              <button
                type="button"
                disabled={savingVisibility}
                onClick={() => handleToggleProviderVisibility('github', !showGithub)}
                className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold transition disabled:opacity-50 ${
                  showGithub
                    ? 'border-black/15 bg-white text-black/60 hover:border-[#ff4d00]/50 hover:text-[#ff4d00]'
                    : 'border-black bg-black text-[#EEE9E3] hover:bg-[#ff4d00] hover:border-[#ff4d00]'
                }`}
              >
                {showGithub ? "Don't show GitHub" : 'Show GitHub'}
              </button>

              <button
                type="button"
                disabled={savingVisibility}
                onClick={() => handleToggleProviderVisibility('gitlab', !showGitlab)}
                className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold transition disabled:opacity-50 ${
                  showGitlab
                    ? 'border-black/15 bg-white text-black/60 hover:border-[#ff4d00]/50 hover:text-[#ff4d00]'
                    : 'border-black bg-black text-[#EEE9E3] hover:bg-[#ff4d00] hover:border-[#ff4d00]'
                }`}
              >
                {showGitlab ? "Don't show GitLab" : 'Show GitLab'}
              </button>
            </div>
          )}
        </div>

        {/* Inline Connect GitLab / GitHub Account Prompt */}
        {linkingProvider && canEdit && (
          <form
            onSubmit={handleSaveLinkedAccount}
            className="mb-5 rounded-2xl border border-black/15 bg-[#EEE9E3]/70 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-black">
                {linkingProvider === 'gitlab' ? (
                  <span className="text-[#ff4d00]">
                    <GitLabGlyph />
                  </span>
                ) : (
                  <GitHubGlyph />
                )}
                <span>
                  {linkingProvider === 'gitlab'
                    ? 'Connect your GitLab account to show GitLab contributions'
                    : 'Connect your GitHub account to show GitHub contributions'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLinkingProvider(null);
                  setLinkError(null);
                }}
                className="font-mono text-[11px] text-black/50 hover:text-black"
              >
                Cancel
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                autoFocus
                required
                placeholder={
                  linkingProvider === 'gitlab'
                    ? 'GitLab username or https://gitlab.com/username'
                    : 'GitHub username or https://github.com/username'
                }
                value={accountInput}
                onChange={(e) => {
                  setAccountInput(e.target.value);
                  setLinkError(null);
                }}
                className="flex-1 rounded-xl border border-black/15 bg-white px-3.5 py-2 font-mono text-xs text-black placeholder:text-black/35 focus:border-[#ff4d00] focus:outline-none"
              />
              <button
                type="submit"
                disabled={verifyingAccount}
                className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00] disabled:opacity-50"
              >
                {verifyingAccount
                  ? 'Verifying…'
                  : linkingProvider === 'gitlab'
                    ? 'Show GitLab graph'
                    : 'Show GitHub graph'}
              </button>
            </div>

            {linkError && (
              <p className="mt-2 font-mono text-[11px] text-[#ff4d00]">{linkError}</p>
            )}
          </form>
        )}

        {/* API Warnings (if one provider failed) */}
        {(ghError || glError) && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ff4d00]/35 bg-[#FFF4EF] px-4 py-2.5 text-xs text-[#ff4d00]">
            <span>{ghError || glError}</span>
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className="rounded-full border border-[#ff4d00]/40 bg-white px-3 py-1 font-mono text-[10px] font-semibold text-[#ff4d00] hover:bg-[#ff4d00] hover:text-white"
            >
              Retry fetch
            </button>
          </div>
        )}

        {/* Hidden / Empty State vs Live Annual Heatmap */}
        {neitherShown ? (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/50 px-5 py-7 text-center">
            <p className="text-sm font-medium text-black/75">
              {!showGithub && !showGitlab
                ? 'Both GitHub and GitLab contribution graphs are hidden.'
                : 'No GitHub or GitLab account connected for contributions yet.'}
            </p>
            <p className="mt-1 text-xs text-black/50">
              {canEdit
                ? 'Use Show GitHub / Show GitLab or Add account above to display your real contribution calendar.'
                : 'Sign in with GitHub or GitLab to load your contribution activity.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Month Labels */}
            <div className="relative mb-1.5 min-w-[680px] pl-1">
              <div className="relative h-4 font-mono text-[10px] text-black/45">
                {monthLabels.map((m) => (
                  <span
                    key={`${m.colIndex}-${m.label}`}
                    style={{ left: `${m.colIndex * 14}px` }}
                    className="absolute top-0"
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>

            {/* 53-Week Grid */}
            <div
              className={`inline-flex min-w-[680px] gap-1 transition-opacity ${
                isLoadingAny ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {columns.map((col, cIdx) => (
                <div key={cIdx} className="flex flex-col gap-1">
                  {col.map((cell) => (
                    <div
                      key={cell.date}
                      title={cellTitle(cell)}
                      className={`h-2.5 w-2.5 rounded-[2px] transition-colors ${
                        cell.isFuture ? 'bg-transparent' : LEVEL_CLASSES[cell.level]
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 font-mono text-[11px] text-black/50">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {isGithubActive && isGitlabActive
                ? 'Live GitHub + GitLab engineering activity'
                : isGithubActive
                  ? 'Live GitHub engineering activity'
                  : isGitlabActive
                    ? 'Live GitLab engineering activity'
                    : 'Contribution visibility managed by builder'}
            </span>
            {(githubData?.sourceNote || gitlabData?.sourceNote) && (
              <span className="text-[10px] text-black/40">
                · {githubData?.sourceNote || gitlabData?.sourceNote}
              </span>
            )}
          </div>

          {!neitherShown && (
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <span className="h-2.5 w-2.5 rounded-[2px] bg-black/[0.06]" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[#ff8051]/35" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[#ff8051]/70" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[#ff4d00]" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-black" />
              <span>More</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
