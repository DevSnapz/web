import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FlowExplainer from '../components/FlowExplainer';
import { isSupabaseConfigured } from '../lib/supabase';
import type { BuilderProfile, OpenRole, Project, SponsorshipTier } from '../types';

interface ProjectDetailPageProps {
  projects: Project[];
  currentUser: BuilderProfile | null;
  onOpenAuth: (reason: string) => void;
  onToggleStar: (projectId: string) => void;
  onApplyToCollaborate: (application: {
    projectId: string;
    roleName: string;
    applicantName: string;
    applicantEmail: string;
    skills: string;
    message: string;
  }) => Promise<void> | void;
  onSponsorProject: (sponsorship: {
    projectId: string;
    amount: number;
    sponsorName: string;
    message: string;
  }) => Promise<void> | void;
  onAddGuidanceTopic: (projectId: string, question: string) => Promise<void> | void;
  onReplyToGuidance: (
    projectId: string,
    topicId: string,
    replyText: string,
    isCreator: boolean
  ) => Promise<void> | void;
  onClaimIssue: (projectId: string, issueId: string) => Promise<void> | void;
}

type PatchClubTab = 'overview' | 'tasks' | 'discussions' | 'milestones';

export default function ProjectDetailPage({
  projects,
  currentUser,
  onOpenAuth,
  onToggleStar,
  onApplyToCollaborate,
  onSponsorProject,
  onAddGuidanceTopic,
  onReplyToGuidance,
  onClaimIssue,
}: ProjectDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const project = projects.find((p) => p.id === id);

  const [actionError, setActionError] = useState('');
  const [working, setWorking] = useState(false);
  const perform = async (action: () => Promise<void> | void) => {
    if (working) return false;
    setWorking(true);
    setActionError('');
    try { await action(); return true; }
    catch (error) { setActionError(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Unable to complete request.'); return false; }
    finally { setWorking(false); }
  };

  const [activeTab, setActiveTab] = useState<PatchClubTab>('overview');
  const [selectedMatrixItem, setSelectedMatrixItem] = useState<string | null>(null);

  // Application form state
  const [selectedRole, setSelectedRole] = useState<OpenRole | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantSkills, setApplicantSkills] = useState('');
  const [applicantMessage, setApplicantMessage] = useState('');
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  // Guidance Q&A state
  const [newQuestion, setNewQuestion] = useState('');
  const [replyInput, setReplyInput] = useState<Record<string, string>>({});

  // Sponsor state
  const [selectedTier, setSelectedTier] = useState<SponsorshipTier | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorMessage, setSponsorMessage] = useState('');
  const [sponsorSuccess, setSponsorSuccess] = useState(false);

  const openRolesList = useMemo(() => project?.openRoles || [], [project]);
  const activeOpenRoles = useMemo(
    () => openRolesList.filter((r) => r.status === 'open'),
    [openRolesList]
  );
  const allGapSkills = useMemo(
    () => Array.from(new Set(activeOpenRoles.flatMap((r) => r.skillsNeeded))),
    [activeOpenRoles]
  );
  const knownSkills = useMemo(() => {
    if (!project) return [];
    const filtered = project.techStack.filter(
      (t) => !allGapSkills.map((s) => s.toLowerCase()).includes(t.toLowerCase())
    );
    return filtered;
  }, [project, allGapSkills]);

  if (!project) {
    return (
      <main className="min-h-screen px-5 pb-20 pt-36 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl rounded-4xl border border-black/15 bg-white/50 p-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            404 · Not found
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-black">
            Project showcase not found
          </h1>
          <p className="mt-3 text-sm text-black/60">
            The showcase you requested does not exist or may have been removed.
          </p>
          <Link
            to="/explore"
            className="mt-7 inline-block rounded-full bg-black px-6 py-3 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
          >
            ← Back to directory
          </Link>
        </div>
      </main>
    );
  }

  const totalSkillPoints = knownSkills.length + allGapSkills.length;
  const knownPercent =
    totalSkillPoints > 0 ? Math.round((knownSkills.length / totalSkillPoints) * 100) : 100;

  const activeMatrixDetail = (() => {
    const target = selectedMatrixItem || knownSkills[0] || allGapSkills[0];
    if (!target) return null;
    const matchedRole = activeOpenRoles.find((r) =>
      r.skillsNeeded.some((s) => s.toLowerCase() === target.toLowerCase())
    );
    if (matchedRole) {
      return {
        kind: 'Open skill gap',
        name: target,
        detail: `Needed for "${matchedRole.roleName}" — ${matchedRole.description}`,
      };
    }
    return {
      kind: 'Declared team competency',
      name: target,
      detail: `Already covered by @${
        project.creatorGithub || project.creatorName.toLowerCase().replace(/\s+/g, '-')
      } and current maintainers in ${project.title}.`,
    };
  })();

  const isStarred = Boolean(project.isStarredByMe);
  const starCount = project.starCount ?? 0;

  const toggleStar = () => {
    onToggleStar(project.id);
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || !applicantName.trim() || !applicantEmail.trim()) return;
    if (isSupabaseConfigured && (!project.ownerId || project.ownerId === currentUser?.id)) {
      setActionError('Applications are available on showcases published by other builders.');
      return;
    }
    if (isSupabaseConfigured && !currentUser) {
      onOpenAuth('Sign in with GitHub, GitLab, or Bitbucket to apply for this role.');
      return;
    }

    if (!await perform(() => onApplyToCollaborate({
      projectId: project.id,
      roleName: selectedRole.roleName,
      applicantName,
      applicantEmail,
      skills: applicantSkills,
      message: applicantMessage,
    }))) return;

    setApplicationSuccess(true);
    setTimeout(() => {
      setSelectedRole(null);
      setApplicantName('');
      setApplicantEmail('');
      setApplicantSkills('');
      setApplicantMessage('');
      setApplicationSuccess(false);
    }, 2400);
  };

  const handleAddQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    if (isSupabaseConfigured && !currentUser) {
      onOpenAuth('Sign in with GitHub, GitLab, or Bitbucket to ask guidance questions.');
      return;
    }
    if (!await perform(() => onAddGuidanceTopic(project.id, newQuestion))) return;
    setNewQuestion('');
  };

  const handleReplySubmit = async (topicId: string) => {
    const text = replyInput[topicId];
    if (!text || !text.trim()) return;
    if (isSupabaseConfigured && !currentUser) {
      onOpenAuth('Sign in with GitHub, GitLab, or Bitbucket to reply.');
      return;
    }
    if (!await perform(() => onReplyToGuidance(project.id, topicId, text, false))) return;
    setReplyInput((prev) => ({ ...prev, [topicId]: '' }));
  };

  const handleSponsorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = selectedTier ? selectedTier.amount : parseFloat(customAmount);
    if (!Number.isFinite(amount) || amount <= 0 || !sponsorName.trim()) return;
    if (isSupabaseConfigured && !currentUser) {
      onOpenAuth('Sign in with GitHub, GitLab, or Bitbucket to sponsor this showcase.');
      return;
    }

    if (!await perform(() => onSponsorProject({
      projectId: project.id,
      amount,
      sponsorName,
      message: sponsorMessage,
    }))) return;

    setSponsorSuccess(true);
    setTimeout(() => {
      setSelectedTier(null);
      setCustomAmount('');
      setSponsorName('');
      setSponsorMessage('');
      setSponsorSuccess(false);
    }, 2400);
  };

  const creatorHandle =
    project.creatorGithub || project.creatorName.toLowerCase().replace(/\s+/g, '-');

  return (
    <main className="min-h-screen overflow-hidden">
      {actionError && <div role="alert" className="fixed bottom-5 left-5 right-5 z-40 mx-auto flex max-w-xl justify-between gap-4 rounded-2xl border border-[#ff4d00] bg-white p-4 text-sm shadow-lg"><span>{actionError}</span><button onClick={() => setActionError('')} aria-label="Dismiss error">×</button></div>}
      {/* Editorial Top Header */}
      <section className="px-5 pb-12 pt-36 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">
            <Link to="/explore" className="text-[#ff4d00] hover:underline">
              Directory
            </Link>
            <span>·</span>
            <span>@{creatorHandle}</span>
            <span>·</span>
            <span>{project.category || 'Engineering'}</span>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="max-w-4xl text-balance text-4xl font-semibold leading-[.98] tracking-[-.05em] text-black sm:text-6xl">
                {project.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-[#ff4d00]">{project.pitch}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={toggleStar}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isStarred
                    ? 'border-black bg-black text-[#EEE9E3]'
                    : 'border-black/15 bg-white/60 text-black hover:bg-white'
                }`}
              >
                {isStarred ? '★ Starred' : '☆ Star'} · {starCount}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('milestones')}
                className="rounded-full border border-[#ff4d00]/40 bg-white/60 px-4 py-2 text-xs font-semibold text-[#ff4d00] transition hover:bg-[#ff4d00] hover:text-white"
              >
                ♥ Sponsor
              </button>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-black/15 bg-white/60 px-4 py-2 text-xs font-semibold text-black transition hover:bg-white"
                >
                  GitHub ↗
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  Live demo ↗
                </a>
              )}
            </div>
          </div>

          {/* Interactive Skill-Gap Matrix (modeled on Backend-Engineers StackMap) */}
          <div className="mt-10 rounded-2xl border border-black/15 bg-white/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                  Skill-gap detection matrix
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-black">
                  Declared stack vs. open team gaps
                </h2>
              </div>
              <span className="rounded-full border border-black/15 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-black/75">
                {knownPercent}% covered · {allGapSkills.length}{' '}
                {allGapSkills.length === 1 ? 'gap' : 'gaps'} open
              </span>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
                  Known competencies ({knownSkills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {knownSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => setSelectedMatrixItem(skill)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        (selectedMatrixItem ?? knownSkills[0]) === skill
                          ? 'border-black bg-black text-[#EEE9E3] shadow-sm'
                          : 'border-black/15 bg-white text-black/80 hover:border-[#ff4d00]/60'
                      }`}
                    >
                      ✓ {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ff4d00]">
                  Identified skill gaps ({allGapSkills.length})
                </p>
                {allGapSkills.length === 0 ? (
                  <p className="text-xs text-black/55">No open skill gaps flagged right now.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {allGapSkills.map((gap) => (
                      <button
                        key={gap}
                        type="button"
                        onClick={() => setSelectedMatrixItem(gap)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          selectedMatrixItem === gap
                            ? 'border-[#ff4d00] bg-[#ff4d00] text-white shadow-sm'
                            : 'border-[#ff4d00]/35 bg-white text-[#ff4d00] hover:border-[#ff4d00]'
                        }`}
                      >
                        Need: {gap}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Coverage Ratio Bar */}
            <div className="mt-6">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-black/50">
                <span>Covered: {knownPercent}%</span>
                <span className="text-[#ff4d00]">Missing to ship: {100 - knownPercent}%</span>
              </div>
              <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-black/10">
                <div className="h-full bg-black transition-all" style={{ width: `${knownPercent}%` }} />
                <div
                  className="h-full bg-[#ff4d00] transition-all"
                  style={{ width: `${100 - knownPercent}%` }}
                />
              </div>
            </div>

            {activeMatrixDetail && (
              <div className="mt-5 rounded-xl border border-black/15 bg-white/70 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
                    {activeMatrixDetail.kind}
                  </span>
                  <span className="text-black/20">·</span>
                  <span className="text-sm font-semibold text-black">
                    {activeMatrixDetail.name}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-black/65">
                  {activeMatrixDetail.detail}
                </p>
              </div>
            )}

            <FlowExplainer
              flowId="skill-gap-matrix"
              label="Set-algebra logic"
              className="mt-5"
            />
          </div>

          {/* Pill Tab Bar */}
          <div className="mt-8 flex flex-wrap gap-2">
            {(
              [
                ['overview', `Overview & Roles (${activeOpenRoles.length})`],
                ['tasks', `Starter Tasks (${project.contributeIssues?.length || 0})`],
                ['discussions', `Guidance Q&A (${project.guidanceTopics?.length || 0})`],
                ['milestones', 'Milestones & Funding'],
              ] as [PatchClubTab, string][]
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  activeTab === tabKey
                    ? 'border-black bg-black text-[#EEE9E3]'
                    : 'border-black/15 bg-white/40 text-black/60 hover:border-black/30 hover:text-black'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Band */}
      <section className="border-t border-black/10 bg-white/20 px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          {/* TAB 1: OVERVIEW & OPEN ROLES */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                {/* About */}
                <div className="rounded-[1.75rem] border border-black/10 bg-[#f7f3ee]/85 p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                    Architecture &amp; scope
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-black">
                    About this project
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-black/70">
                    {project.description}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-black/70"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Inline Application Drawer */}
                {selectedRole && (
                  <div className="rounded-[1.75rem] border border-[#ff4d00]/50 bg-white p-7 shadow-lg">
                    <div className="flex items-start justify-between border-b border-black/10 pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
                          Collaborator application
                        </p>
                        <h3 className="mt-1 text-xl font-semibold tracking-tight text-black">
                          Apply for {selectedRole.roleName}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRole(null)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-black/10 text-sm text-black/60 hover:text-black"
                      >
                        ×
                      </button>
                    </div>

                    {applicationSuccess ? (
                      <div className="mt-5 rounded-2xl bg-[#d9ff63] p-5 text-sm font-semibold text-black">
                        Collaboration request submitted — the project maintainer can review it in the Maintainer Queue.
                      </div>
                    ) : (
                      <form onSubmit={handleApplicationSubmit} className="mt-5 space-y-4 text-xs">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                              Your name
                            </label>
                            <input
                              type="text"
                              required
                              value={applicantName}
                              onChange={(e) => setApplicantName(e.target.value)}
                              placeholder="e.g. Maya Patel"
                              className="w-full rounded-xl border border-black/15 bg-[#f7f3ee] px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:bg-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                              GitHub or email
                            </label>
                            <input
                              type="text"
                              required
                              value={applicantEmail}
                              onChange={(e) => setApplicantEmail(e.target.value)}
                              placeholder="@maya-dev or maya@edu"
                              className="w-full rounded-xl border border-black/15 bg-[#f7f3ee] px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                            Matching skills
                          </label>
                          <input
                            type="text"
                            required
                            value={applicantSkills}
                            onChange={(e) => setApplicantSkills(e.target.value)}
                            className="w-full rounded-xl border border-black/15 bg-[#f7f3ee] px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                            Short pitch
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={applicantMessage}
                            onChange={(e) => setApplicantMessage(e.target.value)}
                            placeholder="Share what you want to help build or ship..."
                            className="w-full resize-none rounded-xl border border-black/15 bg-[#f7f3ee] px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRole(null)}
                            className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-black/65 hover:text-black"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                          disabled={working}
                            className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                          >
                            Submit application →
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* Open Roles */}
                <div className="rounded-[1.75rem] border border-black/10 bg-[#f7f3ee]/85 p-7">
                  <div className="flex items-center justify-between border-b border-black/10 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                        Open collaboration roles
                      </p>
                      <h2 className="mt-1 text-xl font-semibold tracking-tight text-black">
                        {openRolesList.length} role{openRolesList.length === 1 ? '' : 's'} listed
                      </h2>
                    </div>
                  </div>

                  <FlowExplainer
                    flowId="collaborator-application-queue"
                    label="Application pipeline"
                    className="mt-4"
                  />

                  {openRolesList.length === 0 ? (
                    <p className="py-8 text-center text-sm text-black/50">
                      No open roles currently listed for this project.
                    </p>
                  ) : (
                    <div className="divide-y divide-black/10">
                      {openRolesList.map((role) => (
                        <div
                          key={role.id}
                          className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-lg font-semibold text-black">{role.roleName}</h3>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                                  role.status === 'open'
                                    ? 'border-[#ff4d00]/40 text-[#ff4d00]'
                                    : 'border-black/15 bg-[#d9ff63] text-black'
                                }`}
                              >
                                {role.status}
                              </span>
                            </div>
                            <p className="max-w-xl text-sm leading-relaxed text-black/65">
                              {role.description}
                            </p>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {role.skillsNeeded.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-full border border-black/10 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-black/70"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          {role.status === 'open' && (!isSupabaseConfigured || (project.ownerId && project.ownerId !== currentUser?.id)) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isSupabaseConfigured && !currentUser) {
                                  onOpenAuth(
                                    'Sign in with GitHub, GitLab, or Bitbucket to apply for this role.'
                                  );
                                  return;
                                }
                                setSelectedRole(role);
                                setApplicantSkills(currentUser?.skills.join(', ') || '');
                                if (currentUser) {
                                  setApplicantName(currentUser.name);
                                  setApplicantEmail(`@${currentUser.handle}`);
                                }
                              }}
                              className="shrink-0 self-start rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00] sm:self-auto"
                            >
                              Apply for role →
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <aside className="space-y-5 lg:col-span-4">
                <div className="rounded-[1.75rem] border border-black/10 bg-white/60 p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                    Project lead
                  </p>
                  <div className="mt-4 flex items-center gap-3.5">
                    <img
                      src={project.creatorAvatar}
                      alt={project.creatorName}
                      className="h-11 w-11 rounded-full border border-black/15 object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-black">{project.creatorName}</p>
                      <p className="font-mono text-xs text-[#ff4d00]">@{creatorHandle}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.75rem] border border-black/10 bg-white/60 p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                    Metrics
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#d9ff63] p-4">
                      <div className="text-2xl font-semibold tracking-tight text-black">
                        {knownSkills.length}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-black/65">
                        Known skills
                      </div>
                    </div>
                    <div className="rounded-2xl border border-black/10 bg-white p-4">
                      <div className="text-2xl font-semibold tracking-tight text-[#ff4d00]">
                        {allGapSkills.length}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-black/55">
                        Open gaps
                      </div>
                    </div>
                    <div className="rounded-2xl border border-black/10 bg-white p-4">
                      <div className="text-2xl font-semibold tracking-tight text-black">
                        {project.contributeIssues?.length || 0}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-black/55">
                        Starter tasks
                      </div>
                    </div>
                    <div className="rounded-2xl border border-black/10 bg-white p-4">
                      <div className="text-2xl font-semibold tracking-tight text-black">
                        {project.guidanceTopics?.length || 0}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-black/55">
                        Q&amp;A threads
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.75rem] border border-black/10 bg-black p-6 text-[#EEE9E3]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ff8051]">
                    Match check
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    Compare your verified skills against open project roles on your builder profile.
                  </p>
                  <Link
                    to="/profile"
                    className="mt-4 inline-block rounded-full bg-[#EEE9E3] px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#ff4d00] hover:text-white"
                  >
                    Open my profile →
                  </Link>
                </div>
              </aside>
            </div>
          )}

          {/* TAB 2: STARTER TASKS */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <FlowExplainer flowId="starter-tasks-lifecycle" label="Issue FSM" />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-black/60">
                  Claim scoped starter issues to make your first contribution cleanly.
                </p>
                <span className="font-mono text-xs uppercase tracking-wider text-black/45">
                  {project.contributeIssues?.length || 0} starter tasks
                </span>
              </div>

              {(project.contributeIssues || []).length === 0 ? (
                <div className="rounded-3xl border border-black/10 bg-white/50 p-10 text-center text-sm text-black/55">
                  No starter tasks currently listed for this project.
                </div>
              ) : (
                <div className="grid gap-3">
                  {project.contributeIssues?.map((issue, idx) => (
                    <div
                      key={issue.id}
                      className="flex flex-col justify-between gap-4 rounded-3xl border border-black/12 bg-white/50 p-6 transition hover:bg-white sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-black/45">#{idx + 1}</span>
                          <h3 className="text-base font-semibold text-black">{issue.title}</h3>
                          <span className="rounded-full border border-black/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-black/60">
                            {issue.difficulty}
                          </span>
                          <span className="rounded-full border border-[#ff4d00]/35 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#ff4d00]">
                            good first issue
                          </span>
                        </div>
                        <p className="mt-1.5 font-mono text-xs text-black/45">
                          Opened by @{creatorHandle}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {issue.link && issue.link !== '#' && <a href={issue.link} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline">View task ↗</a>}
                        {issue.status === 'open' ? (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => void perform(() => onClaimIssue(project.id, issue.id))}
                            className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                          >
                            Claim task
                          </button>
                        ) : (
                          <span className="inline-block rounded-full bg-[#d9ff63] px-4 py-1.5 font-mono text-xs font-semibold uppercase text-black">
                            ✓ {issue.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DISCUSSIONS & GUIDANCE */}
          {activeTab === 'discussions' && (
            <div className="mx-auto max-w-3xl space-y-6">
              <FlowExplainer flowId="guidance-qa-loop" label="Q&A loop" />

              <form
                onSubmit={handleAddQuestionSubmit}
                className="flex flex-col gap-3 rounded-3xl border border-black/15 bg-white/60 p-4 sm:flex-row"
              >
                <input
                  type="text"
                  placeholder="Ask an architecture, system design, or onboarding question…"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="flex-1 rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm text-black placeholder:text-black/40 focus:border-[#ff4d00] focus:outline-none"
                />
                <button
                  type="submit"
                          disabled={working}
                  className="rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  Ask guidance
                </button>
              </form>

              {(project.guidanceTopics || []).length === 0 ? (
                <div className="rounded-3xl border border-black/10 bg-white/50 p-10 text-center text-sm text-black/55">
                  No guidance questions yet. Start the first architecture thread above.
                </div>
              ) : (
                <div className="space-y-4">
                  {project.guidanceTopics?.map((topic) => (
                    <div
                      key={topic.id}
                      className="space-y-4 rounded-3xl border border-black/12 bg-white/60 p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold text-black">{topic.question}</h3>
                        <span className="shrink-0 font-mono text-xs text-black/45">
                          {new Date(topic.askedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-3 border-l-2 border-[#ff4d00]/40 pl-4">
                        {topic.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-2xl border border-black/10 bg-white p-4 text-sm"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-semibold text-[#ff4d00]">
                                @{reply.repliedBy.toLowerCase()}
                                {reply.isCreator && (
                                  <span className="ml-2 rounded-full bg-[#d9ff63] px-2 py-0.5 text-[10px] text-black">
                                    Maintainer
                                  </span>
                                )}
                              </span>
                              <span className="text-black/45">
                                {new Date(reply.repliedAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="mt-2 leading-relaxed text-black/75">{reply.replyText}</p>
                          </div>
                        ))}

                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Reply with architectural guidance…"
                            value={replyInput[topic.id] || ''}
                            onChange={(e) =>
                              setReplyInput((prev) => ({ ...prev, [topic.id]: e.target.value }))
                            }
                            className="flex-1 rounded-full border border-black/15 bg-white px-4 py-2 text-xs text-black focus:border-[#ff4d00] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleReplySubmit(topic.id)}
                            className="rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MILESTONES & FUNDING */}
          {activeTab === 'milestones' && (
            <div className="mx-auto max-w-2xl space-y-6">
              <FlowExplainer flowId="sponsorship-milestones" label="Backing flow" />

              {project.fundingGoal && (
                <div className="rounded-3xl border border-black/15 bg-white/60 p-6">
                  <div className="flex items-center justify-between text-sm font-semibold text-black">
                    <span>Infrastructure &amp; API pledges: ${project.fundingRaised || 0}</span>
                    <span className="font-mono text-xs text-black/50">
                      Goal: ${project.fundingGoal}
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full bg-[#ff4d00] transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          ((project.fundingRaised || 0) / project.fundingGoal) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {(project.sponsorshipTiers || []).length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.sponsorshipTiers?.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      className={`rounded-3xl border p-6 text-left transition ${
                        selectedTier?.id === tier.id
                          ? 'border-[#ff4d00] bg-white shadow-sm'
                          : 'border-black/15 bg-white/50 hover:bg-white'
                      }`}
                    >
                      <p className="text-base font-semibold text-black">{tier.name}</p>
                      <p className="mt-1 text-2xl font-semibold text-[#ff4d00]">${tier.amount}</p>
                      <p className="mt-2 text-xs leading-relaxed text-black/60">{tier.benefits}</p>
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleSponsorSubmit}
                className="space-y-4 rounded-3xl border border-black/15 bg-white/60 p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
                  Back this build
                </p>
                <h3 className="text-xl font-semibold tracking-tight text-black">
                  Pledge support for {project.title}
                </h3>

                <p className="text-sm text-black/60">Record an intention to support this project. Patch Club does not collect or transfer funds.</p>
                {sponsorSuccess ? (
                  <div className="rounded-2xl bg-[#d9ff63] p-4 text-sm font-semibold text-black">
                    Thank you! Your pledge has been recorded.
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                          Your name
                        </label>
                        <input
                          type="text"
                          required
                          value={sponsorName}
                          onChange={(e) => setSponsorName(e.target.value)}
                          placeholder="Alex Chen"
                          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                          Amount ($ USD)
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={selectedTier ? selectedTier.amount : customAmount}
                          onChange={(e) => {
                            setSelectedTier(null);
                            setCustomAmount(e.target.value);
                          }}
                          placeholder="25"
                          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
                        Support note
                      </label>
                      <input
                        type="text"
                        value={sponsorMessage}
                        onChange={(e) => setSponsorMessage(e.target.value)}
                        placeholder="Keep shipping!"
                        className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                          disabled={working}
                      className="w-full rounded-full bg-black py-3 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                    >
                      Record pledge →
                    </button>
                  </>
                )}
              </form>

              {(project.sponsorsList || []).length > 0 && (
                <div className="rounded-3xl border border-black/15 bg-white/50 p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                    Recent pledges
                  </p>
                  <div className="mt-4 space-y-3">
                    {project.sponsorsList?.map((s, idx) => (
                      <div
                        key={`${s.name}-${idx}`}
                        className="flex items-center justify-between border-b border-black/10 pb-3 last:border-b-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-semibold text-black">{s.name}</p>
                          {s.message && <p className="text-xs text-black/55">{s.message}</p>}
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#ff4d00]">
                          ${s.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
