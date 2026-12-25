import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ContributionHeatmap from '../components/ContributionHeatmap';
import CreateProjectWizard from '../components/CreateProjectWizard';
import FlowExplainer from '../components/FlowExplainer';
import UsernameField, { type HandleCheckStatus } from '../components/UsernameField';
import {
  checkHandleAvailability,
  fetchPeers,
  formatProfileSaveError,
  sanitizeUsername,
  validateUsername,
} from '../lib/db';
import { defaultStudent } from '../data/localProfile';
import { isSupabaseConfigured } from '../lib/supabase';
import type { BuilderProfile, CollaboratorApplication, Project } from '../types';

interface ProfilePageProps {
  projects: Project[];
  applications: CollaboratorApplication[];
  currentUser: BuilderProfile | null;
  onSaveProfile: (profile: BuilderProfile) => Promise<void> | void;
  onOpenAuth: () => void;
  onOpenCreateWizard: () => void;
  onPublishProject?: (project: Project) => Promise<void> | void;
  onSignOut?: () => Promise<void> | void;
}

interface PeerCollaborator {
  id: string;
  name: string;
  avatar: string;
  handle: string;
  institution: string;
  primarySkills: string[];
  recommendationReason: string;
  github: string;
  availability: string;
}

const demoPeerCollaborators: PeerCollaborator[] = [
  {
    id: 'peer-1',
    name: 'Ananya Sharma',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    handle: '@ananya-sharma',
    institution: 'Campus EcoSync Lead',
    primarySkills: ['C++', 'ESP32', 'FreeRTOS', 'MQTT', 'TimescaleDB'],
    recommendationReason:
      'Complements your frontend & AI stack with hardware IoT telemetry & embedded systems.',
    github: 'https://github.com/PatchClubdot/campus-ecosync',
    availability: 'Available for Hardware Collabs',
  },
  {
    id: 'peer-2',
    name: 'Rohan Verma',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    handle: '@rohan-verma-ml',
    institution: 'MedVision-AI Researcher',
    primarySkills: ['Python', 'PyTorch', 'ONNX', 'FastAPI', 'Computer Vision'],
    recommendationReason:
      'Specializes in computer vision backbones to pair with your web client architectures.',
    github: 'https://github.com/PatchClubdot/medvision-ai',
    availability: 'Seeking Frontend Partners',
  },
  {
    id: 'peer-3',
    name: 'Sarah Chen',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    handle: '@sarahchen-dev',
    institution: 'PeerSync Maintainer',
    primarySkills: ['Rust', 'WebAssembly', 'CRDTs', 'WebRTC'],
    recommendationReason:
      'Shares your interest in WebAssembly and decentralized peer sync protocols.',
    github: 'https://github.com/PatchClubdot/peersync',
    availability: 'Available for Hackathons',
  },
];

export default function ProfilePage({
  projects,
  applications,
  currentUser,
  onSaveProfile,
  onOpenAuth,
  onOpenCreateWizard,
  onPublishProject,
  onSignOut,
}: ProfilePageProps) {
  const editorSectionRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState<BuilderProfile>(() => {
    if (currentUser) return currentUser;
    try {
      const saved = localStorage.getItem('devsnapz_student_profile');
      if (saved) return { ...defaultStudent, ...JSON.parse(saved) };
    } catch {
      /* ignore */
    }
    return defaultStudent;
  });

  useEffect(() => {
    if (currentUser) {
      setProfile(currentUser);
      setEditForm(currentUser);
    } else if (isSupabaseConfigured) {
      setProfile(defaultStudent);
      setEditForm(defaultStudent);
      setIsEditing(false);
      setIsPublishing(false);
    }
  }, [currentUser]);

  const [activeTab, setActiveTab] = useState<'overview' | 'repositories' | 'gaps' | 'peers'>(
    'overview'
  );
  const [repoSearch, setRepoSearch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (searchParams.get('publish') !== '1') return;
    if (isSupabaseConfigured && !currentUser) return;
    setIsEditing(false);
    setIsPublishing(true);
    window.setTimeout(() => {
      editorSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 40);
    const next = new URLSearchParams(searchParams);
    next.delete('publish');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, currentUser]);
  const [editForm, setEditForm] = useState<BuilderProfile>(profile);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [handleStatus, setHandleStatus] = useState<HandleCheckStatus>('unchanged');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null);

  const userProjects = projects.filter((p) => p.ownerId === profile.id || (!isSupabaseConfigured && !p.ownerId && p.creatorGithub === profile.handle));

  const filteredUserProjects = userProjects.filter(
    (p) =>
      p.title.toLowerCase().includes(repoSearch.toLowerCase()) ||
      p.pitch.toLowerCase().includes(repoSearch.toLowerCase())
  );

  const userApplicationsCount = applications.filter(
    (a) =>
      a.applicantId === profile.id
  ).length;

  const [peerProfiles, setPeerProfiles] = useState<BuilderProfile[]>([]);
  const [peerError, setPeerError] = useState('');
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUser) return;
    let active = true;
    fetchPeers(currentUser.id).then((peers) => {
      if (active) setPeerProfiles(peers);
    }).catch(() => {
      if (active) setPeerError('Could not load peer profiles. Please refresh to retry.');
    });
    return () => { active = false; };
  }, [currentUser?.id]);

  const peerCollaborators = useMemo(() => {
    if (!isSupabaseConfigured) return demoPeerCollaborators;
    const interests = new Set([...profile.skills, ...profile.learningInterests].map((skill) => skill.toLowerCase()));
    const gaps = new Set(userProjects.flatMap((project) => (project.openRoles || [])
      .filter((role) => role.status === 'open').flatMap((role) => role.skillsNeeded)).map((skill) => skill.toLowerCase()));
    return peerProfiles.map((peer) => {
      const shared = peer.skills.filter((skill) => interests.has(skill.toLowerCase()));
      const covers = peer.skills.filter((skill) => gaps.has(skill.toLowerCase()));
      return {
        ...peer,
        handle: '@' + peer.handle,
        primarySkills: peer.skills,
        recommendationReason: covers.length ? 'Covers your open project skills: ' + covers.join(', ') :
          shared.length ? 'Shares your skills or learning interests: ' + shared.join(', ') : 'Explore this builder’s skills and interests.',
        score: covers.length * 2 + shared.length,
      };
    }).sort((a, b) => b.score - a.score);
  }, [peerProfiles, profile.skills, profile.learningInterests, userProjects]);

  const recommendedRoles = useMemo(() => {
    const list: Array<{
      project: Project;
      role: { id: string; roleName: string; description: string; skillsNeeded: string[] };
      matchingSkills: string[];
      growthSkills: string[];
      matchRatio: number;
    }> = [];

    projects.forEach((proj) => {
      if (proj.ownerId === profile.id || (!isSupabaseConfigured && proj.creatorGithub === profile.handle)) return;

      proj.openRoles?.forEach((role) => {
        if (role.status !== 'open') return;

        const matchingSkills = role.skillsNeeded.filter((skill) =>
          profile.skills.some((userSkill) => userSkill.toLowerCase() === skill.toLowerCase())
        );

        const growthSkills = role.skillsNeeded.filter((skill) => !matchingSkills.includes(skill));

        if (matchingSkills.length > 0) {
          list.push({
            project: proj,
            role,
            matchingSkills,
            growthSkills,
            matchRatio: matchingSkills.length / role.skillsNeeded.length,
          });
        }
      });
    });

    return list.sort((a, b) => b.matchingSkills.length - a.matchingSkills.length);
  }, [projects, profile.skills, profile.id, profile.handle]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = sanitizeUsername(editForm.handle);
    const err = validateUsername(cleanHandle);
    if (err) {
      setProfileSaveError(err);
      return;
    }

    setSavingProfile(true);
    setProfileSaveError(null);
    try {
      if (cleanHandle !== profile.handle.toLowerCase()) {
        const available = await checkHandleAvailability(cleanHandle, profile.id);
        if (!available) {
          setHandleStatus('taken');
          setProfileSaveError(`@${cleanHandle} is already claimed by another builder.`);
          setSavingProfile(false);
          return;
        }
      }

      if (editForm.portfolio && !/^https?:\/\//i.test(editForm.portfolio)) {
        setProfileSaveError('Use an http:// or https:// portfolio link.');
        setSavingProfile(false);
        return;
      }
      const nextProfile: BuilderProfile = {
        ...editForm,
        handle: cleanHandle,
        learningInterests: editForm.learningInterests.map((interest) => interest.trim()).filter(Boolean),
        usernameSet: true,
      };
      await onSaveProfile(nextProfile);
      setProfile(nextProfile);
      setSavingProfile(false);
      setIsEditing(false);
    } catch (errObj) {
      setProfileSaveError(formatProfileSaveError(errObj));
      setSavingProfile(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !editForm.skills.includes(newSkillInput.trim())) {
      setEditForm((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkillInput.trim()],
      }));
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setEditForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleShareProfile = async () => {
    const url = new URL('/builders/' + profile.handle, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt('Copy your public builder profile URL', url);
    }
  };

  const handleQuickProfileUpdate = async (nextProfile: BuilderProfile) => {
    await onSaveProfile(nextProfile);
    setProfile(nextProfile);
    setEditForm(nextProfile);
  };

  const openInlinePublish = () => {
    if (!currentUser) {
      onOpenCreateWizard();
      return;
    }
    setIsEditing(false);
    setIsPublishing(true);
    window.setTimeout(() => {
      editorSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 40);
  };

  if (isSupabaseConfigured && !currentUser) return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pt-36 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Your builder profile</h1>
      <p className="mt-4 text-black/60">Sign in to manage your skills, showcases and applications.</p>
      <button onClick={onOpenAuth} className="mt-6 rounded-full bg-black px-6 py-3 text-sm text-white">Sign in with Git</button>
    </main>
  );

  return (
    <main className="min-h-screen overflow-hidden">
      {/* Header */}
      <section className="px-5 pb-10 pt-36 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            Builder profile
          </p>
          <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-semibold leading-[.96] tracking-[-.05em] text-black sm:text-6xl">
                {profile.name}
              </h1>
              <p className="mt-2 font-mono text-sm text-black/50">
                @{profile.handle} · {profile.institution}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['overview', 'Overview'],
                  ['repositories', `Showcases (${userProjects.length})`],
                  ['gaps', `Role Matches (${recommendedRoles.length})`],
                  ['peers', `Peers (${peerCollaborators.length})`],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsPublishing(false);
                    setActiveTab(tabKey);
                  }}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    !isEditing && !isPublishing && activeTab === tabKey
                      ? 'border-black bg-black text-[#EEE9E3]'
                      : 'border-black/15 bg-white/40 text-black/60 hover:border-black/30 hover:text-black'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Col Band */}
      <section className="border-t border-black/10 bg-white/20 px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 md:grid-cols-12">
          {/* Left Sidebar */}
          <aside className="space-y-6 rounded-[1.75rem] border border-black/15 bg-white/60 p-6 md:col-span-4 lg:col-span-3">
            <div className="flex items-center gap-4 md:flex-col md:items-start">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="h-20 w-20 rounded-full border border-black/15 object-cover md:h-28 md:w-28"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4d00]/35 bg-white px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d00]" />
                  Active
                </span>
                <p className="mt-3 text-xs leading-relaxed text-black/65">{profile.bio}</p>
              </div>
            </div>

            <div className="space-y-2">
              {isSupabaseConfigured && !currentUser ? (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="w-full rounded-full bg-black py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  Sign in with Git
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) {
                      setIsEditing(false);
                      return;
                    }
                    setIsPublishing(false);
                    setEditForm(profile);
                    setProfileSaveError(null);
                    setHandleStatus('unchanged');
                    setIsEditing(true);
                    window.setTimeout(() => {
                      editorSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                      });
                    }, 40);
                  }}
                  className={`w-full rounded-full py-2.5 text-xs font-semibold transition ${
                    isEditing
                      ? 'border border-black bg-[#ff4d00] text-white'
                      : 'bg-black text-[#EEE9E3] hover:bg-[#ff4d00]'
                  }`}
                >
                  {isEditing ? 'Close profile editor' : 'Edit profile'}
                </button>
              )}
              <button
                type="button"
                disabled={isSupabaseConfigured && !profile.usernameSet}
                onClick={handleShareProfile}
                className="w-full rounded-full border border-black/15 bg-white py-2 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black"
              >
                {copiedLink ? '✓ Copied URL' : 'Share profile'}
              </button>
              {currentUser && onSignOut && (
                <button
                  type="button"
                  onClick={async () => {
                    setIsEditing(false);
                    setIsPublishing(false);
                    await onSignOut();
                  }}
                  className="w-full rounded-full border border-[#ff4d00]/35 bg-[#FFF4EF] py-2 text-xs font-semibold text-[#ff4d00] transition hover:border-[#ff4d00] hover:bg-[#ff4d00] hover:text-white"
                >
                  Sign out
                </button>
              )}
            </div>

            <div className="space-y-2 border-t border-black/10 pt-4 text-xs text-black/65">
              <div>{profile.department}</div>
              <div>{profile.location}</div>
              {profile.portfolio && (
                <a
                  href={profile.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate font-semibold text-[#ff4d00] underline decoration-[#ff4d00]/30 underline-offset-4"
                >
                  {profile.portfolio}
                </a>
              )}
              {profile.github && (
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate font-mono text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00]"
                >
                  {profile.github.replace(/^https?:\/\//, '')}
                </a>
              )}
              {profile.githubUsername &&
                profile.showGithubContributions !== false &&
                !profile.github.toLowerCase().includes(`github.com/${profile.githubUsername.toLowerCase()}`) && (
                  <a
                    href={`https://github.com/${profile.githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-mono text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00]"
                  >
                    github.com/{profile.githubUsername}
                  </a>
                )}
              {profile.gitlabUsername &&
                profile.showGitlabContributions !== false &&
                !profile.github.toLowerCase().includes(`gitlab.com/${profile.gitlabUsername.toLowerCase()}`) && (
                  <a
                    href={`https://gitlab.com/${profile.gitlabUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-mono text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00]"
                  >
                    gitlab.com/{profile.gitlabUsername}
                  </a>
                )}
            </div>

            <div className="border-t border-black/10 pt-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                Declared competencies
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-black/75"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Area */}
          <div ref={editorSectionRef} className="space-y-8 md:col-span-8 lg:col-span-9">
            {isPublishing ? (
              <CreateProjectWizard
                variant="inline"
                currentUser={currentUser || profile}
                onClose={() => setIsPublishing(false)}
                onSubmit={async (newProj) => {
                  if (onPublishProject) {
                    await onPublishProject(newProj);
                  } else {
                    onOpenCreateWizard();
                  }
                  setIsPublishing(false);
                }}
              />
            ) : isEditing ? (
              <div className="rounded-[1.75rem] border border-black/15 bg-white/80 p-6 sm:p-8">
                <div className="mb-6 flex items-start justify-between gap-4 border-b border-black/10 pb-5">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
                      Profile settings
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-black">
                      Edit builder profile
                    </h2>
                    <p className="mt-1 text-xs text-black/55">
                      Update your public handle, academic details, bio, and verified stack directly
                      on your profile page.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={() => setIsEditing(false)}
                    aria-label="Close profile editor"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-base text-black/60 transition hover:border-black hover:text-black disabled:opacity-50"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <UsernameField
                    id="profile-edit-username"
                    label="Username (@handle)"
                    value={editForm.handle}
                    currentSavedHandle={profile.handle}
                    userId={profile.id}
                    active={isEditing}
                    onChange={(nextHandle) => {
                      setEditForm({ ...editForm, handle: nextHandle });
                      setProfileSaveError(null);
                    }}
                    onStatusChange={(nextStatus) => setHandleStatus(nextStatus)}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                        Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                        Institution
                      </label>
                      <input
                        type="text"
                        value={editForm.institution}
                        onChange={(e) => setEditForm({ ...editForm, institution: e.target.value })}
                        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                        Department / Track
                      </label>
                      <input
                        type="text"
                        value={editForm.department}
                        onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                        Location
                      </label>
                      <input
                        type="text"
                        value={editForm.location}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                      Portfolio / Website
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={editForm.portfolio}
                      onChange={(e) => setEditForm({ ...editForm, portfolio: e.target.value })}
                      className="w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      className="w-full resize-none rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/55">
                      Declared competencies
                    </label>
                    <div className="mb-2.5 flex gap-2">
                      <input
                        type="text"
                        placeholder="Add skill (e.g. Docker, Rust)"
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                        className="flex-1 rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm text-black focus:border-[#ff4d00] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="rounded-full border border-black/15 bg-white px-5 py-2 text-xs font-semibold text-black hover:border-black"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 rounded-2xl border border-black/10 bg-[#f7f3ee]/70 p-3.5">
                      {editForm.skills.map((skill) => (
                        <span
                          key={skill}
                          className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 font-mono text-[11px] text-black"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="text-black/45 hover:text-[#ff4d00]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <label className="block text-xs font-semibold">
                    Learning interests (comma separated)
                    <input type="text" value={editForm.learningInterests.join(', ')} onChange={(e) => setEditForm({ ...editForm, learningInterests: e.target.value.split(',') })} className="mt-2 w-full rounded-2xl border border-black/15 bg-white px-4 py-2.5 text-sm" />
                  </label>
                  {profileSaveError && (
                    <div className="rounded-2xl border border-[#ff4d00]/40 bg-white p-3.5 text-xs text-[#ff4d00]">
                      {profileSaveError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-black/10 pt-5">
                    <button
                      type="button"
                      disabled={savingProfile}
                      onClick={() => setIsEditing(false)}
                      className="rounded-full border border-black/15 bg-white px-5 py-2.5 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={
                        savingProfile ||
                        handleStatus === 'invalid' ||
                        handleStatus === 'checking' ||
                        handleStatus === 'taken'
                      }
                      className="rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {savingProfile ? 'Saving...' : 'Save changes'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight text-black">
                      Pinned showcases
                    </h2>
                    <button
                      type="button"
                      onClick={openInlinePublish}
                      className="text-xs font-semibold text-[#ff4d00] underline decoration-[#ff4d00]/30 underline-offset-4 hover:decoration-[#ff4d00]"
                    >
                      + Publish showcase
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {userProjects.map((p) => (
                      <Link
                        key={p.id}
                        to={`/projects/${p.id}`}
                        className="group flex flex-col justify-between rounded-[1.75rem] border border-black/15 bg-white/60 p-6 transition hover:-translate-y-1 hover:bg-white"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-black/45">
                              Public
                            </span>
                            <span className="font-mono text-xs text-black/40">↗</span>
                          </div>
                          <h3 className="mt-3 text-xl font-semibold tracking-tight text-black">
                            {p.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-black/60">{p.pitch}</p>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-3 font-mono text-[11px] text-black/55">
                          <span>{p.techStack[0] || 'TypeScript'}</span>
                          <span>★ 38</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Live GitHub / GitLab Contributions */}
                <ContributionHeatmap
                  profile={profile}
                  activeRequestsCount={userApplicationsCount}
                  canEdit={Boolean(currentUser || !isSupabaseConfigured)}
                  onUpdateProfile={handleQuickProfileUpdate}
                />
              </>
            )}

            {activeTab === 'repositories' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="search"
                    value={repoSearch}
                    onChange={(e) => setRepoSearch(e.target.value)}
                    placeholder="Filter your showcases…"
                    className="w-full max-w-sm rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs text-black placeholder:text-black/40 focus:border-[#ff4d00] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={openInlinePublish}
                    className="rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                  >
                    + New showcase
                  </button>
                </div>

                <div className="space-y-3">
                  {filteredUserProjects.map((p) => (
                    <Link
                      key={p.id}
                      to={`/projects/${p.id}`}
                      className="flex flex-col justify-between gap-4 rounded-3xl border border-black/15 bg-white/60 p-6 transition hover:-translate-y-0.5 hover:bg-white sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="text-lg font-semibold text-black">{p.title}</h3>
                        <p className="mt-1 text-xs text-black/60">{p.pitch}</p>
                        <p className="mt-2 font-mono text-[11px] text-black/45">
                          {p.techStack.join(' · ')}
                        </p>
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#ff4d00]">
                        Open ↗
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'gaps' && (
              <div className="space-y-5">
                <div className="rounded-3xl border border-black/15 bg-[#d9ff63] p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/60">
                    Explainable skill matching
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-black">
                    Open roles matched to your competencies
                  </h2>
                </div>

                <FlowExplainer flowId="explainable-matching-peers" label="Matching algorithm" />

                {recommendedRoles.length === 0 && <p className="rounded-3xl border border-black/15 bg-white/60 p-6 text-sm text-black/60">No matching open roles yet. Add your skills to your profile or explore the directory.</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                  {recommendedRoles.map(({ project, role, matchingSkills, growthSkills }) => (
                    <Link
                      key={role.id}
                      to={`/projects/${project.id}`}
                      className="group flex flex-col justify-between rounded-[1.75rem] border border-black/15 bg-white/60 p-6 transition hover:-translate-y-1 hover:bg-white"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-black/45">
                            {project.title}
                          </span>
                          <span className="rounded-full bg-[#d9ff63] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-black">
                            Match
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-black">{role.roleName}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-black/60">
                          {role.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-black/10 pt-3">
                          {matchingSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-full bg-[#d9ff63] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-black"
                            >
                              ✓ {s}
                            </span>
                          ))}
                          {growthSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-full border border-[#ff4d00]/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#ff4d00]"
                            >
                              Learn {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-5 text-xs font-semibold uppercase tracking-wider text-black">
                        Apply on showcase ↗
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'peers' && (
              <div className="space-y-5">
                <FlowExplainer flowId="explainable-matching-peers" label="Peer & match flow" />
                {peerError && <p role="alert">{peerError}</p>}
                {!peerError && peerCollaborators.length === 0 && <p className="rounded-3xl border border-black/15 bg-white/60 p-6 text-sm text-black/60">No other builders have published profiles yet.</p>}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {peerCollaborators.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-[1.75rem] border border-black/15 bg-white/60 p-6"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <img
                          src={c.avatar}
                          alt={c.name}
                          className="h-11 w-11 rounded-full border border-black/15 object-cover"
                        />
                        <div>
                          {isSupabaseConfigured ? <Link to={'/builders/' + c.handle.replace(/^@/, '')} className="text-sm font-semibold text-black hover:underline">{c.name}</Link> : <h3 className="text-sm font-semibold text-black">{c.name}</h3>}
                          <p className="font-mono text-[11px] text-black/45">{c.handle}</p>
                        </div>
                      </div>
                      <p className="mt-4 text-xs leading-relaxed text-black/65">
                        {c.recommendationReason}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {c.primarySkills.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-black/10 bg-white px-2.5 py-0.5 font-mono text-[10px] text-black/70"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-3 text-xs">
                      <span className="font-semibold text-[#ff4d00]">{c.availability}</span>
                      <a
                        href={c.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-black underline decoration-black/25 underline-offset-4"
                      >
                        Git profile ↗
                      </a>
                    </div>
                  </div>
                ))}
                </div>
              </div>
            )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
