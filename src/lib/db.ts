import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';
import type {
  BuilderProfile,
  CollaboratorApplication,
  GitOAuthProvider,
  Project,
} from '../types';

interface DbProjectRow {
  id: string;
  owner_id: string | null;
  title: string;
  pitch: string;
  description: string;
  creator_name: string;
  creator_avatar: string;
  creator_github: string | null;
  banner_gradient: string;
  category: Project['category'] | null;
  tech_stack: string[] | null;
  github_url: string;
  live_url: string | null;
  funding_goal: number | null;
  funding_raised: number | null;
  help_needed: Project['helpNeeded'] | null;
  base_star_count: number | null;
  open_roles?: Array<{
    id: string;
    role_name: string;
    description: string;
    skills_needed: string[] | null;
    status: 'open' | 'filled';
  }>;
  contribute_issues?: Array<{
    id: string;
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    link: string;
    status: 'open' | 'claimed' | 'merged';
  }>;
  guidance_topics?: Array<{
    id: string;
    question: string;
    asked_by: string;
    asked_at: string;
    guidance_replies?: Array<{
      id: string;
      replied_by: string;
      reply_text: string;
      replied_at: string;
      is_creator: boolean;
    }>;
  }>;
  sponsorship_tiers?: Array<{
    id: string;
    name: string;
    amount: number;
    benefits: string;
  }>;
  sponsors?: Array<{
    name: string;
    avatar: string;
    amount: number;
    message: string | null;
    sponsored_at: string;
  }>;
  project_stars?: Array<{ user_id: string }>;
}

function mapProjectRow(row: DbProjectRow, currentUserId?: string | null): Project {
  const sponsorsList = (row.sponsors || [])
    .map((s) => ({
      name: s.name,
      avatar: s.avatar || '',
      amount: Number(s.amount),
      message: s.message ?? undefined,
      sponsoredAt: s.sponsored_at,
    }))
    .sort((a, b) => b.sponsoredAt.localeCompare(a.sponsoredAt));

  const extraRaised = sponsorsList.reduce((sum, s) => sum + s.amount, 0);
  const stars = row.project_stars || [];

  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    pitch: row.pitch,
    description: row.description,
    creatorName: row.creator_name,
    creatorAvatar: row.creator_avatar,
    creatorGithub: row.creator_github ?? undefined,
    bannerGradient: row.banner_gradient || 'from-black to-neutral-800',
    category: row.category || 'Web Development',
    techStack: row.tech_stack || [],
    githubUrl: row.github_url,
    liveUrl: row.live_url ?? undefined,
    fundingGoal: row.funding_goal !== null ? Number(row.funding_goal) : undefined,
    fundingRaised: Number(row.funding_raised || 0) + extraRaised,
    starCount: (row.base_star_count ?? 38) + stars.length,
    isStarredByMe: Boolean(currentUserId && stars.some((s) => s.user_id === currentUserId)),
    helpNeeded: row.help_needed || {
      sponsor: false,
      collaborate: true,
      guide: false,
      contribute: true,
    },
    openRoles: (row.open_roles || []).map((r) => ({
      id: r.id,
      roleName: r.role_name,
      description: r.description,
      skillsNeeded: r.skills_needed || [],
      status: r.status,
    })),
    contributeIssues: (row.contribute_issues || []).map((i) => ({
      id: i.id,
      title: i.title,
      difficulty: i.difficulty,
      link: i.link,
      status: i.status,
    })),
    guidanceTopics: (row.guidance_topics || [])
      .map((t) => ({
        id: t.id,
        question: t.question,
        askedBy: t.asked_by,
        askedAt: t.asked_at,
        replies: (t.guidance_replies || [])
          .map((rep) => ({
            id: rep.id,
            repliedBy: rep.replied_by,
            replyText: rep.reply_text,
            repliedAt: rep.replied_at,
            isCreator: rep.is_creator,
          }))
          .sort((a, b) => a.repliedAt.localeCompare(b.repliedAt)),
      }))
      .sort((a, b) => b.askedAt.localeCompare(a.askedAt)),
    sponsorshipTiers: (row.sponsorship_tiers || []).map((tier) => ({
      id: tier.id,
      name: tier.name,
      amount: Number(tier.amount),
      benefits: tier.benefits,
    })),
    sponsorsList,
  };
}

export async function fetchProjects(currentUserId?: string | null): Promise<Project[] | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('projects')
    .select(
      `
      *,
      open_roles (*),
      contribute_issues (*),
      guidance_topics (*, guidance_replies (*)),
      sponsorship_tiers (*),
      sponsors (*),
      project_stars (user_id)
    `
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data as DbProjectRow[]).map((row) => mapProjectRow(row, currentUserId));
}

export async function fetchApplications(): Promise<CollaboratorApplication[] | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('collaborator_applications')
    .select('*')
    .order('applied_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    projectTitle: row.project_title,
    roleName: row.role_name,
    applicantId: row.applicant_id,
    applicantName: row.applicant_name,
    applicantEmail: row.applicant_contact,
    skills: row.skills,
    message: row.message,
    status: row.status,
    appliedAt: row.applied_at,
  }));
}

export async function createProjectInDb(project: Project, ownerId: string) {
  if (!supabase) throw new Error('Supabase is not configured');

  const { error: projErr } = await supabase.from('projects').insert({
    id: project.id,
    owner_id: ownerId,
    title: project.title,
    pitch: project.pitch,
    description: project.description,
    creator_name: project.creatorName,
    creator_avatar: project.creatorAvatar,
    creator_github: project.creatorGithub ?? null,
    banner_gradient: project.bannerGradient,
    category: project.category || 'Web Development',
    tech_stack: project.techStack,
    github_url: project.githubUrl,
    live_url: project.liveUrl ?? null,
    funding_goal: project.fundingGoal ?? null,
    funding_raised: project.fundingRaised ?? 0,
    help_needed: project.helpNeeded,
    base_star_count: 1,
  });
  if (projErr) throw projErr;

  if (project.openRoles && project.openRoles.length > 0) {
    const { error } = await supabase.from('open_roles').insert(
      project.openRoles.map((r) => ({
        id: r.id,
        project_id: project.id,
        role_name: r.roleName,
        description: r.description,
        skills_needed: r.skillsNeeded,
        status: r.status,
      }))
    );
    if (error) throw error;
  }

  if (project.contributeIssues && project.contributeIssues.length > 0) {
    const { error } = await supabase.from('contribute_issues').insert(
      project.contributeIssues.map((i) => ({
        id: i.id,
        project_id: project.id,
        title: i.title,
        difficulty: i.difficulty,
        link: i.link,
        status: i.status,
      }))
    );
    if (error) throw error;
  }

  if (project.sponsorshipTiers && project.sponsorshipTiers.length > 0) {
    const { error } = await supabase.from('sponsorship_tiers').insert(
      project.sponsorshipTiers.map((t) => ({
        id: `${project.id}-${t.id}`,
        project_id: project.id,
        name: t.name,
        amount: t.amount,
        benefits: t.benefits,
      }))
    );
    if (error) throw error;
  }
}

export async function toggleStarInDb(
  projectId: string,
  userId: string,
  currentlyStarred: boolean
) {
  if (!supabase) return;
  if (currentlyStarred) {
    const { error } = await supabase
      .from('project_stars')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('project_stars')
      .insert({ project_id: projectId, user_id: userId });
    if (error) throw error;
  }
}

export async function submitApplicationInDb(params: {
  projectId: string;
  projectTitle: string;
  roleName: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  skills: string;
  message: string;
}) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase
    .from('collaborator_applications')
    .insert({
      project_id: params.projectId,
      project_title: params.projectTitle,
      role_name: params.roleName,
      applicant_id: params.applicantId,
      applicant_name: params.applicantName,
      applicant_contact: params.applicantEmail,
      skills: params.skills,
      message: params.message,
      status: 'pending',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateApplicationStatusInDb(
  appId: string,
  status: 'approved' | 'declined',
  projectId?: string,
  roleName?: string
) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase
    .from('collaborator_applications')
    .update({ status })
    .eq('id', appId);
  if (error) throw error;

  if (status === 'approved' && projectId && roleName) {
    const { error: roleErr } = await supabase
      .from('open_roles')
      .update({ status: 'filled' })
      .eq('project_id', projectId)
      .eq('role_name', roleName);
    if (roleErr) throw roleErr;
  }
}

export async function sponsorProjectInDb(params: {
  projectId: string;
  sponsorId: string;
  sponsorName: string;
  amount: number;
  message: string;
}) {
  if (!supabase) throw new Error('Supabase is not configured');
  const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
    params.sponsorName
  )}`;
  const { error } = await supabase.from('sponsors').insert({
    project_id: params.projectId,
    sponsor_id: params.sponsorId,
    name: params.sponsorName,
    avatar,
    amount: params.amount,
    message: params.message || null,
  });
  if (error) throw error;
}

export async function addGuidanceTopicInDb(params: {
  projectId: string;
  authorId: string;
  askedBy: string;
  question: string;
}) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('guidance_topics').insert({
    project_id: params.projectId,
    author_id: params.authorId,
    asked_by: params.askedBy,
    question: params.question,
  });
  if (error) throw error;
}

export async function addGuidanceReplyInDb(params: {
  topicId: string;
  authorId: string;
  repliedBy: string;
  replyText: string;
  isCreator: boolean;
}) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('guidance_replies').insert({
    topic_id: params.topicId,
    author_id: params.authorId,
    replied_by: params.repliedBy,
    reply_text: params.replyText,
    is_creator: params.isCreator,
  });
  if (error) throw error;
}

export async function claimIssueInDb(issueId: string, userId: string) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase
    .from('contribute_issues')
    .update({ status: 'claimed', claimed_by: userId })
    .eq('id', issueId);
  if (error) throw error;
}

export async function closeIssueInDb(issueId: string) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase
    .from('contribute_issues')
    .update({ status: 'merged' })
    .eq('id', issueId);
  if (error) throw error;
}

interface ContribPrefsCache {
  githubUsername?: string;
  gitlabUsername?: string;
  showGithubContributions?: boolean;
  showGitlabContributions?: boolean;
}

const CONTRIB_PREFS_PREFIX = 'devsnapz_contrib_prefs_';

function readContribPrefs(userId: string): ContribPrefsCache {
  try {
    const raw = localStorage.getItem(`${CONTRIB_PREFS_PREFIX}${userId}`);
    if (raw) return JSON.parse(raw) as ContribPrefsCache;
  } catch {
    /* ignore */
  }
  return {};
}

function writeContribPrefs(userId: string, profile: BuilderProfile): void {
  try {
    const cache: ContribPrefsCache = {
      githubUsername: profile.githubUsername ?? '',
      gitlabUsername: profile.gitlabUsername ?? '',
      showGithubContributions: profile.showGithubContributions ?? true,
      showGitlabContributions: profile.showGitlabContributions ?? true,
    };
    localStorage.setItem(`${CONTRIB_PREFS_PREFIX}${userId}`, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
}

/** Extract a clean provider username from a raw `@handle` or full GitHub/GitLab URL. */
export function parseExternalGitUsername(raw: string, provider: 'github' | 'gitlab'): string {
  const trimmed = raw.trim().replace(/^@+/, '');
  if (!trimmed) return '';

  const expectedHost = provider === 'github' ? 'github.com' : 'gitlab.com';
  const otherHosts = provider === 'github' ? ['gitlab.com', 'bitbucket.org'] : ['github.com', 'bitbucket.org'];
  const lower = trimmed.toLowerCase();

  if (otherHosts.some((h) => lower.includes(h))) {
    return '';
  }

  if (/^https?:\/\//i.test(trimmed)) {
    const escaped = expectedHost.replace('.', '\\.');
    const urlMatch = trimmed.match(new RegExp(`^https?:\\/\\/(?:www\\.)?${escaped}\\/([^/?#]+)`, 'i'));
    return urlMatch ? urlMatch[1].replace(/[^a-zA-Z0-9._-]/g, '') : '';
  }

  if (lower.startsWith(`${expectedHost}/`)) {
    return trimmed
      .slice(expectedHost.length + 1)
      .split(/[/?#\s]/)[0]
      .replace(/[^a-zA-Z0-9._-]/g, '');
  }

  return trimmed.split(/[/?#\s]/)[0].replace(/[^a-zA-Z0-9._-]/g, '');
}

function extractIdentityUsername(
  user: User,
  targetProvider: 'github' | 'gitlab'
): string {
  const match = user.identities?.find((id) => id.provider === targetProvider);
  const data = (match?.identity_data || {}) as Record<string, unknown>;
  const fromIdentity =
    (typeof data.user_name === 'string' && data.user_name) ||
    (typeof data.preferred_username === 'string' && data.preferred_username) ||
    (typeof data.username === 'string' && data.username) ||
    '';
  if (fromIdentity) return parseExternalGitUsername(fromIdentity, targetProvider);

  const primary = (user.app_metadata?.provider as string | undefined) || '';
  if (primary === targetProvider) {
    const meta = (user.user_metadata || {}) as Record<string, string | undefined>;
    return parseExternalGitUsername(
      meta.user_name || meta.preferred_username || meta.nickname || '',
      targetProvider
    );
  }
  return '';
}

export function profileFromAuthUser(user: User): BuilderProfile {
  const meta = (user.user_metadata || {}) as Record<string, string | undefined>;
  const providerRaw = (user.app_metadata?.provider as string | undefined) || 'github';
  const provider: GitOAuthProvider =
    providerRaw === 'gitlab' || providerRaw === 'bitbucket' ? providerRaw : 'github';
  const handle =
    meta.user_name || meta.preferred_username || meta.nickname || `builder-${user.id.slice(0, 6)}`;
  const name = meta.full_name || meta.name || handle;
  const avatar =
    meta.avatar_url ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

  const gitBase =
    provider === 'gitlab'
      ? `https://gitlab.com/${handle}`
      : provider === 'bitbucket'
        ? `https://bitbucket.org/${handle}`
        : `https://github.com/${handle}`;

  const cached = readContribPrefs(user.id);
  const detectedGh = extractIdentityUsername(user, 'github');
  const detectedGl = extractIdentityUsername(user, 'gitlab');

  return {
    id: user.id,
    name,
    avatar,
    handle,
    usernameSet: false,
    institution: 'Student Innovation Network',
    department: 'Computer Science & Engineering',
    year: '',
    bio: '',
    github: gitBase,
    portfolio: '',
    discord: '',
    location: '',
    provider,
    githubUsername: cached.githubUsername ?? detectedGh,
    gitlabUsername: cached.gitlabUsername ?? detectedGl,
    showGithubContributions: cached.showGithubContributions ?? true,
    showGitlabContributions: cached.showGitlabContributions ?? true,
    availability: 'Available for Hackathons & Projects',
    skills: [],
    learningInterests: [],
  };
}

export async function fetchMyProfile(user: User): Promise<BuilderProfile> {
  const fallback = profileFromAuthUser(user);
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !data) return fallback;

  const provider: GitOAuthProvider =
    data.provider === 'gitlab' || data.provider === 'bitbucket' ? data.provider : 'github';
  const cached = readContribPrefs(user.id);
  const githubFromUrl = parseExternalGitUsername(data.github_url || '', 'github');
  const gitlabFromUrl = parseExternalGitUsername(data.github_url || '', 'gitlab');

  const githubUsername =
    (typeof data.github_username === 'string' && data.github_username) ||
    cached.githubUsername ||
    fallback.githubUsername ||
    githubFromUrl ||
    '';

  const gitlabUsername =
    (typeof data.gitlab_username === 'string' && data.gitlab_username) ||
    cached.gitlabUsername ||
    fallback.gitlabUsername ||
    gitlabFromUrl ||
    '';

  return {
    id: data.id,
    name: data.name || fallback.name,
    avatar: data.avatar_url || fallback.avatar,
    handle: data.handle || fallback.handle,
    usernameSet:
      typeof data.username_set === 'boolean'
        ? data.username_set
        : Boolean(data.handle && !String(data.handle).startsWith('builder-')),
    institution: data.institution || fallback.institution,
    department: data.department || fallback.department,
    year: data.graduation_year || '',
    bio: data.bio || '',
    github: data.github_url || fallback.github,
    portfolio: data.portfolio_url || '',
    discord: '',
    location: data.location || '',
    provider,
    githubUsername,
    gitlabUsername,
    showGithubContributions:
      typeof data.show_github_contributions === 'boolean'
        ? data.show_github_contributions
        : (cached.showGithubContributions ?? true),
    showGitlabContributions:
      typeof data.show_gitlab_contributions === 'boolean'
        ? data.show_gitlab_contributions
        : (cached.showGitlabContributions ?? true),
    availability:
      (data.availability as BuilderProfile['availability']) ||
      'Available for Hackathons & Projects',
    skills: data.skills || [],
    learningInterests: data.learning_interests || [],
  };
}

const RESERVED_HANDLES = new Set([
  'admin',
  'api',
  'auth',
  'dashboard',
  'devsnapz',
  'explore',
  'flows',
  'login',
  'new',
  'profile',
  'settings',
  'support',
]);

/** Normalize user-typed handles to valid lowercase `[a-z0-9_-]` characters (max 24 chars). */
export function sanitizeUsername(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/^[^a-z0-9]+/, '')
    .slice(0, 24);
}

/** Validate a DevSnapz `@handle`; returns an error string or `null` when valid. */
export function validateUsername(raw: string): string | null {
  const clean = raw.trim().toLowerCase();
  if (clean.length < 3) return 'Username must be at least 3 characters.';
  if (clean.length > 24) return 'Username must be 24 characters or fewer.';
  if (!/^[a-z0-9]/.test(clean)) return 'Username must start with a letter or number.';
  if (!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(clean)) {
    return 'Use only lowercase letters, numbers, "-" or "_".';
  }
  if (RESERVED_HANDLES.has(clean)) return 'This username is reserved.';
  return null;
}

/** Map Postgres/Supabase profile save failures to user-facing messages. */
export function formatProfileSaveError(err: unknown): string {
  const raw =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '')
      : String(err ?? '');
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code ?? '') : '';

  if (code === '23505' || /duplicate key|profiles_handle_key|unique/i.test(raw)) {
    return 'That @username is already claimed by another builder. Try a different handle.';
  }
  return raw || 'Could not save your profile right now. Please try again.';
}

export async function checkHandleAvailability(
  handle: string,
  excludeUserId?: string
): Promise<boolean> {
  const clean = handle.trim().toLowerCase();
  if (!clean || validateUsername(clean) !== null) return false;
  if (!supabase) return true;

  let query = supabase.from('profiles').select('id').eq('handle', clean);
  if (excludeUserId) {
    query = query.neq('id', excludeUserId);
  }
  const { data, error } = await query.maybeSingle();
  if (error) return true;
  return !data;
}

export async function upsertMyProfile(profile: BuilderProfile): Promise<void> {
  writeContribPrefs(profile.id, profile);
  if (!supabase) throw new Error('Supabase is not configured');

  const payload = {
    id: profile.id,
    handle: profile.handle.trim().toLowerCase(),
    username_set: profile.usernameSet ?? true,
    name: profile.name,
    avatar_url: profile.avatar,
    bio: profile.bio,
    institution: profile.institution,
    department: profile.department,
    graduation_year: profile.year,
    location: profile.location,
    portfolio_url: profile.portfolio,
    github_url: profile.github,
    provider: profile.provider,
    github_username: profile.githubUsername ?? '',
    gitlab_username: profile.gitlabUsername ?? '',
    show_github_contributions: profile.showGithubContributions ?? true,
    show_gitlab_contributions: profile.showGitlabContributions ?? true,
    availability: profile.availability,
    skills: profile.skills,
    learning_interests: profile.learningInterests,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('profiles').upsert(payload);
  if (error) {
    // Gracefully retry if database has not been migrated with newer profile columns yet
    const msg = error.message || '';
    if (
      msg.includes('username_set') ||
      msg.includes('github_username') ||
      msg.includes('gitlab_username') ||
      msg.includes('show_github_contributions') ||
      msg.includes('show_gitlab_contributions')
    ) {
      const {
        username_set: _u,
        github_username: _gh,
        gitlab_username: _gl,
        show_github_contributions: _sg,
        show_gitlab_contributions: _sl,
        ...legacyPayload
      } = payload;
      const { error: retryErr } = await supabase.from('profiles').upsert(legacyPayload);
      if (retryErr) throw retryErr;
      return;
    }
    throw error;
  }
}
