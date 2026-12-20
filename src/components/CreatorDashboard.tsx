import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import FlowExplainer from './FlowExplainer';
import { isSupabaseConfigured } from '../lib/supabase';
import type { BuilderProfile, CollaboratorApplication, Project } from '../types';

interface CreatorDashboardProps {
  projects: Project[];
  applications: CollaboratorApplication[];
  currentUser: BuilderProfile | null;
  onOpenAuth: () => void;
  onApproveApplication: (appId: string) => void;
  onDeclineApplication: (appId: string) => void;
  onReplyToGuidance: (
    projectId: string,
    topicId: string,
    replyText: string,
    isCreator: boolean
  ) => void;
  onCloseIssue: (projectId: string, issueId: string) => void;
}

export default function CreatorDashboard({
  projects,
  applications,
  currentUser,
  onOpenAuth,
  onApproveApplication,
  onDeclineApplication,
  onCloseIssue,
}: CreatorDashboardProps) {
  const [repoFilter, setRepoFilter] = useState('');

  const ownedProjects = projects.filter((project) => isSupabaseConfigured
    ? Boolean(currentUser && project.ownerId === currentUser.id)
    : !project.ownerId || project.ownerId === currentUser?.id);
  const ownedIds = new Set(ownedProjects.map((project) => project.id));
  const incoming = applications.filter((app) => ownedIds.has(app.projectId));
  const outgoing = applications.filter((app) => Boolean(currentUser && app.applicantId === currentUser.id) && !ownedIds.has(app.projectId));

  const totalPendingApps = incoming.filter((app) => app.status === 'pending').length;

  const filteredProjects = ownedProjects.filter(
    (p) =>
      p.title.toLowerCase().includes(repoFilter.toLowerCase()) ||
      p.id.toLowerCase().includes(repoFilter.toLowerCase())
  );

  return (
    <main className="min-h-screen overflow-hidden">
      {/* Header */}
      <section className="px-5 pb-12 pt-36 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            Maintainer workspace
          </p>
          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h1 className="max-w-4xl text-balance text-5xl font-semibold leading-[.94] tracking-[-.065em] text-black sm:text-7xl">
              Review requests and manage active showcases.
            </h1>
            {totalPendingApps > 0 && (
              <span className="self-start rounded-full border border-[#ff4d00]/40 bg-white/70 px-4 py-2 font-mono text-xs font-semibold text-[#ff4d00] lg:self-auto">
                {totalPendingApps} pending review
              </span>
            )}
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-black/60">
            Approve incoming collaborator pitches, verify matching competencies, and keep open roles up to date.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="border-t border-black/10 bg-white/20 px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 md:grid-cols-12">
          {/* Sidebar */}
          <aside className="space-y-5 md:col-span-4 lg:col-span-3">
            <div className="rounded-3xl border border-black/15 bg-white/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-black">Your showcases</h2>
                <Link
                  to="/profile"
                  className="rounded-full bg-black px-3 py-1 text-[11px] font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  Profile
                </Link>
              </div>

              <input
                type="text"
                value={repoFilter}
                onChange={(e) => setRepoFilter(e.target.value)}
                placeholder="Filter showcases…"
                className="mt-4 w-full rounded-full border border-black/10 bg-white px-4 py-2 text-xs text-black placeholder:text-black/40 focus:border-[#ff4d00] focus:outline-none"
              />

              <div className="mt-4 space-y-1.5">
                {filteredProjects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-black/75 transition hover:bg-white hover:text-black"
                  >
                    <span className="truncate">{p.title}</span>
                    <span className="font-mono text-[11px] text-black/35">↗</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-black/15 bg-white/40 p-5 text-xs">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                Quick links
              </p>
              <div className="mt-3 space-y-1.5">
                <Link
                  to="/explore"
                  className="block rounded-xl px-3 py-2 font-medium text-black/70 transition hover:bg-white hover:text-black"
                >
                  Explore directory →
                </Link>
                <Link
                  to="/profile"
                  className="block rounded-xl px-3 py-2 font-medium text-black/70 transition hover:bg-white hover:text-black"
                >
                  Builder profile →
                </Link>
                <Link
                  to="/flows?flow=supabase-rls-fallback"
                  className="block rounded-xl px-3 py-2 font-medium text-[#ff4d00] transition hover:bg-white"
                >
                  RLS &amp; schema blueprint →
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Queue */}
          <div className="space-y-6 md:col-span-8 lg:col-span-9">
            <FlowExplainer flowId="collaborator-application-queue" label="Queue & RLS flow" />

            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <h2 className="text-xl font-semibold tracking-tight text-black">
                Incoming collaboration applications
              </h2>
              <span className="font-mono text-xs uppercase tracking-wider text-black/45">
                {incoming.length} total
              </span>
            </div>

            {isSupabaseConfigured && !currentUser ? (
              <div className="rounded-3xl border border-black/15 bg-white/60 p-10 text-center">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                  Sign in required
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-black">
                  Connect your git account to review applications
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-black/60">
                  Applications are protected by Row-Level Security so only project owners and applicants can view them.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="mt-6 rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  Sign in with GitHub, GitLab, or Bitbucket →
                </button>
              </div>
            ) : incoming.length === 0 ? (
              <div className="rounded-3xl border border-black/15 bg-white/50 p-10 text-center text-sm text-black/55">
                No collaboration requests pending right now.
              </div>
            ) : (
              <div className="space-y-4">
                {incoming.map((app) => (
                  <div
                    key={app.id}
                    className="space-y-4 rounded-3xl border border-black/15 bg-white/60 p-6 transition hover:bg-white"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold text-black">{app.applicantName}</span>
                        <span className="text-black/50">applied to</span>
                        <Link
                          to={`/projects/${app.projectId}`}
                          className="font-semibold text-[#ff4d00] underline decoration-[#ff4d00]/30 underline-offset-4 hover:decoration-[#ff4d00]"
                        >
                          {app.projectTitle}
                        </Link>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-black/15 bg-white px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-black/70">
                          {app.roleName}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                            app.status === 'pending'
                              ? 'border border-[#ff4d00]/40 text-[#ff4d00]'
                              : app.status === 'approved'
                              ? 'bg-[#d9ff63] text-black'
                              : 'border border-black/10 bg-black/5 text-black/45'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-2xl border border-black/10 bg-[#f7f3ee] p-4 text-xs">
                      <div className="font-mono text-black/55">
                        Contact: <span className="text-black">{app.applicantEmail}</span>
                      </div>
                      <div className="font-mono text-[#ff4d00]">Skills: {app.skills}</div>
                      <p className="pt-1 text-sm leading-relaxed text-black/75">
                        &ldquo;{app.message}&rdquo;
                      </p>
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onDeclineApplication(app.id)}
                          className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-black/65 transition hover:border-black hover:text-black"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => onApproveApplication(app.id)}
                          className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                        >
                          Approve &amp; add to team →
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Claimed starter tasks</h2>
              {ownedProjects.flatMap((project) => (project.contributeIssues || []).filter((issue) => issue.status === 'claimed').map((issue) => (
                <div key={issue.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/15 bg-white/60 p-5">
                  <div><Link to={"/projects/" + project.id} className="text-xs text-[#ff4d00]">{project.title}</Link><p className="font-semibold">{issue.title}</p></div>
                  <button type="button" onClick={() => onCloseIssue(project.id, issue.id)} className="rounded-full bg-black px-4 py-2 text-xs text-white">Mark merged</button>
                </div>
              )))}
              {!ownedProjects.some((project) => project.contributeIssues?.some((issue) => issue.status === 'claimed')) && <p className="rounded-3xl border border-black/15 bg-white/60 p-5 text-sm text-black/60">No claimed tasks to review.</p>}
            </section>
            {currentUser && <section className="space-y-3">
              <h2 className="text-xl font-semibold">Your applications</h2>
              {outgoing.length === 0 && <p className="rounded-3xl border border-black/15 bg-white/60 p-5 text-sm text-black/60">You haven’t applied for any roles yet.</p>}
              {outgoing.map((app) => <div key={app.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/15 bg-white/60 p-5">
                <div><Link to={"/projects/" + app.projectId} className="text-sm font-semibold text-[#ff4d00]">{app.projectTitle}</Link><p className="text-sm">{app.roleName}</p></div>
                <span className="rounded-full border border-black/15 px-3 py-1 font-mono text-xs uppercase">{app.status}</span>
              </div>)}
            </section>}

          </div>
        </div>
      </section>
    </main>
  );
}
