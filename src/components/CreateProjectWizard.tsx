import React, { useState } from 'react';
import type { BuilderProfile, ContributeIssue, OpenRole, Project } from '../types';

interface CreateProjectWizardProps {
  currentUser: BuilderProfile | null;
  onClose: () => void;
  onSubmit: (project: Project) => Promise<void> | void;
  variant?: 'inline' | 'page';
}

export default function CreateProjectWizard({
  currentUser,
  onClose,
  onSubmit,
  variant = 'page',
}: CreateProjectWizardProps) {
  const [repoName, setRepoName] = useState('');
  const [pitch, setPitch] = useState('');
  const [description, setDescription] = useState('');
  const creatorName = currentUser?.name || 'Frozen';
  const creatorGithub = currentUser?.handle || 'frozenofcl';
  const creatorAvatar =
    currentUser?.avatar || 'https://avatars.githubusercontent.com/u/174297688?s=96&v=4';

  const [techInput, setTechInput] = useState('React, TypeScript, Tailwind CSS');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');

  const [rolesList, setRolesList] = useState<OpenRole[]>([]);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRoleSkills, setNewRoleSkills] = useState('');

  const [newIssueTitle, setNewIssueTitle] = useState('');
  const [issuesList, setIssuesList] = useState<ContributeIssue[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const addRole = () => {
    if (!newRoleName.trim()) return;
    const newRole: OpenRole = {
      id: `role-${Date.now()}`,
      roleName: newRoleName,
      description: newRoleDesc || `Collaborate on ${newRoleName} components and reviews.`,
      skillsNeeded: newRoleSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: 'open',
    };
    setRolesList([...rolesList, newRole]);
    setNewRoleName('');
    setNewRoleDesc('');
    setNewRoleSkills('');
  };

  const removeRole = (id: string) => {
    setRolesList(rolesList.filter((r) => r.id !== id));
  };

  const addIssue = () => {
    if (!newIssueTitle.trim()) return;
    const count = issuesList.length + 1;
    const newIssue: ContributeIssue = {
      id: `issue-${Date.now()}-${count}`,
      title: newIssueTitle,
      difficulty: 'easy',
      link: githubUrl ? `${githubUrl}/issues/${count}` : '#',
      status: 'open',
    };
    setIssuesList([...issuesList, newIssue]);
    setNewIssueTitle('');
  };

  const removeIssue = (id: string) => {
    setIssuesList(issuesList.filter((i) => i.id !== id));
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoName.trim() || !pitch.trim() || submitting) return;
    setSubmitError(null);

    const techStack = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const projectId = repoName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const newProject: Project = {
      id: projectId || `project-${Date.now()}`,
      title: repoName,
      pitch,
      description: description || pitch,
      creatorName,
      creatorAvatar,
      creatorGithub: creatorGithub || undefined,
      bannerGradient: 'from-black to-neutral-800',
      techStack: techStack.length > 0 ? techStack : ['React', 'TypeScript'],
      githubUrl: githubUrl || `https://github.com/DevSnapz/${projectId}`,
      liveUrl: liveUrl || undefined,
      helpNeeded: {
        sponsor: false,
        collaborate: rolesList.length > 0,
        guide: false,
        contribute: issuesList.length > 0,
      },
      openRoles: rolesList,
      sponsorshipTiers: [
        { id: 't-1', name: 'Coffee Sponsor', amount: 5, benefits: 'Name in README' },
        { id: 't-2', name: 'Infra Supporter', amount: 25, benefits: 'Featured in showcase' },
      ],
      sponsorsList: [],
      guidanceTopics: [],
      contributeIssues: issuesList,
    };

    try {
      setSubmitting(true);
      await onSubmit(newProject);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to publish showcase.');
      setSubmitting(false);
    }
  };

  const card = (
    <div
      className={`flex w-full flex-col overflow-hidden text-xs ${
        variant === 'inline'
          ? 'rounded-[1.75rem] border border-black/15 bg-white/80'
          : 'rounded-3xl border border-black/15 bg-white/85 shadow-sm'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between border-b border-black/10 px-6 py-5 sm:px-8">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            New showcase
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-black">
            Publish a project showcase
          </h2>
          <p className="mt-1 text-xs text-black/60">
            Surface your stack, flag missing roles, and invite student collaborators.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close publish showcase"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-base text-black/60 transition hover:border-black hover:text-black"
        >
          ×
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleFinalSubmit} className="space-y-5 p-6 sm:p-8">
          <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
            <img
              src="/flows/strips/strip-publish.svg"
              alt="Four-stage publish pipeline: Stack and Slug, Flag Open Roles, Starter Tasks, Live Project Hub"
              className="block h-auto w-full"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
                Owner
              </label>
              <div className="rounded-xl border border-black/10 bg-white/60 px-3.5 py-2.5 text-sm font-semibold text-black/75">
                @{creatorGithub}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
                Project title <span className="text-[#ff4d00]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Campus Energy Telemetry"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
              One-sentence pitch <span className="text-[#ff4d00]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Real-time telemetry and student rewards for campus recycling"
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
              Architecture &amp; context
            </label>
            <textarea
              rows={3}
              placeholder="Describe the problem, architecture choices, and what you want to ship next…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
              Technical stack (comma separated) <span className="text-[#ff4d00]">*</span>
            </label>
            <input
              type="text"
              required
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
                GitHub repo URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/frozenofcl/my-repo"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase text-black/50">
                Live demo URL
              </label>
              <input
                type="url"
                placeholder="https://demo.devsnapz.org"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
              />
            </div>
          </div>

          {/* Open Roles / Skill Gaps */}
          <div className="space-y-3 border-t border-black/10 pt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00]">
                Open collaboration roles (skill gaps)
              </span>
              <span className="font-mono text-[10px] text-black/45">
                {rolesList.length} added
              </span>
            </div>

            {rolesList.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/70 px-4 py-2.5"
              >
                <div>
                  <span className="font-semibold text-black">{r.roleName}</span>
                  <span className="ml-2 font-mono text-[11px] text-black/50">
                    {r.skillsNeeded.join(', ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeRole(r.id)}
                  className="font-semibold text-[#ff4d00] hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="space-y-2 rounded-2xl border border-black/10 bg-white/50 p-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Role name (e.g. Backend Dev)"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="rounded-xl border border-black/15 bg-white px-3 py-2 text-xs text-black focus:border-[#ff4d00] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Skills needed (e.g. Go, PostgreSQL)"
                  value={newRoleSkills}
                  onChange={(e) => setNewRoleSkills(e.target.value)}
                  className="rounded-xl border border-black/15 bg-white px-3 py-2 text-xs text-black focus:border-[#ff4d00] focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Role summary (optional)"
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs text-black focus:border-[#ff4d00] focus:outline-none"
              />
              <button
                type="button"
                onClick={addRole}
                className="rounded-full border border-black/15 bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:border-black"
              >
                + Add open role
              </button>
            </div>
          </div>

          {/* Starter Task */}
          <div className="space-y-2 border-t border-black/10 pt-4">
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50">
              Starter task issue (optional)
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Add responsive filter chips"
                value={newIssueTitle}
                onChange={(e) => setNewIssueTitle(e.target.value)}
                className="flex-1 rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs text-black focus:border-[#ff4d00] focus:outline-none"
              />
              <button
                type="button"
                onClick={addIssue}
                className="rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black transition hover:border-black"
              >
                + Add issue
              </button>
            </div>
            {issuesList.map((i) => (
              <div
                key={i.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/70 px-4 py-2"
              >
                <span className="text-black">{i.title}</span>
                <button
                  type="button"
                  onClick={() => removeIssue(i.id)}
                  className="font-semibold text-[#ff4d00] hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {submitError && (
            <div className="rounded-2xl border border-[#ff4d00]/40 bg-white p-3.5 text-xs text-[#ff4d00]">
              {submitError}
            </div>
          )}

          {/* Footer Submit */}
          <div className="flex justify-end gap-2 border-t border-black/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-black/15 px-5 py-2.5 text-xs font-semibold text-black/65 hover:text-black"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00] disabled:opacity-60"
            >
              {submitting ? 'Publishing…' : 'Publish showcase →'}
            </button>
          </div>
        </form>
      </div>
  );

  if (variant === 'inline') return card;

  return (
    <main className="min-h-screen px-5 pb-20 pt-36 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">{card}</div>
    </main>
  );
}
