import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { captureMessage, logger, wrapReactRouterRouting } from '@sentry/react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

import Hero from './components/Hero';
import ExplorePage from './pages/ExplorePage';

function PagePlaceholder() {
  return (
    <div role="status" className="mx-auto min-h-screen max-w-6xl px-5 pt-36">
      <span className="sr-only">Loading page…</span>
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        <div className="h-12 w-2/3 rounded-xl bg-black/10" />
        <div className="h-5 w-1/2 rounded-lg bg-black/10" />
        <div className="h-64 rounded-3xl bg-black/5" />
      </div>
    </div>
  );
}

// Start the matched import immediately, but keep data-dependent pages from
// rendering missing-project or signed-out states during the initial refresh.
function dataPage<P extends object>(load: () => Promise<{ default: React.ComponentType<P> }>) {
  return lazy(async () => {
    const { default: Page } = await load();
    function ReadyPage({ loading, ...props }: P & { loading: boolean }) {
      return loading ? <PagePlaceholder /> : <Page {...props as P} />;
    }
    return { default: ReadyPage };
  });
}

const UsernameOnboardingDrawer = lazy(() => import('./components/UsernameOnboardingDrawer'));
const HomePage = lazy(() => import('./pages/HomePage'));
const ProjectDetailPage = dataPage(() => import('./pages/ProjectDetailPage'));
const DashboardPage = dataPage(() => import('./pages/DashboardPage'));
const ProfilePage = dataPage(() => import('./pages/ProfilePage'));
const FlowsPage = lazy(() => import('./pages/FlowsPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const PublicProfilePage = dataPage(() => import('./pages/PublicProfilePage'));
const MonitorRoutes = import.meta.env.VITE_SENTRY_DSN ? wrapReactRouterRouting(Routes) : Routes;

// Data, DB & Types
import { defaultStudent } from './data/localProfile';
import { initialProjects } from './data/initialData';
import { isSupabaseConfigured, signOutUser, supabase } from './lib/supabase';
import {
  addGuidanceReplyInDb,
  addGuidanceTopicInDb,
  claimIssueInDb,
  closeIssueInDb,
  createProjectInDb,
  fetchApplications,
  fetchMyProfile,
  fetchProjects,
  sponsorProjectInDb,
  submitApplicationInDb,
  toggleStarInDb,
  updateApplicationStatusInDb,
  upsertMyProfile,
} from './lib/db';
import type {
  BuilderProfile,
  CollaboratorApplication,
  GuidanceTopic,
  Project,
} from './types';

const initialAppsSeed: CollaboratorApplication[] = [
  {
    id: 'app-seed-1',
    projectId: 'ai-verse',
    projectTitle: 'AiVerse',
    roleName: 'Frontend Engineer (Canvas/Motion)',
    applicantName: 'David Miller',
    applicantEmail: 'david.miller@code.io',
    skills: 'React, Tailwind CSS, Framer Motion, Canvas API (3 years)',
    message:
      'Hey Frozen! I have been building multi-agent dashboards and custom layout grids. I would love to help build out the real-time canvas visualization editor.',
    status: 'pending',
    appliedAt: '2026-06-12T10:00:00Z',
  },
];

export default function App() {
  const navigate = useNavigate();
  const [showUsernameOnboarding, setShowUsernameOnboarding] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = useState<BuilderProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>(isSupabaseConfigured ? [] : initialProjects);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [actionError, setActionError] = useState('');
  const refreshSequence = useRef(0);
  const starRequests = useRef(new Set<string>());
  const [applications, setApplications] = useState<CollaboratorApplication[]>([]);

  const loadLocalState = useCallback(() => {
    try {
      const savedProjects = localStorage.getItem('devsnapz_projects');
      const parsed = savedProjects ? JSON.parse(savedProjects) : null;
      setProjects(Array.isArray(parsed) ? parsed : initialProjects);
    } catch {
      setProjects(initialProjects);
    }

    if (!isSupabaseConfigured) {
      try {
        const raw = localStorage.getItem('devsnapz_student_profile');
        setCurrentProfile(raw ? { ...defaultStudent, ...JSON.parse(raw) } : defaultStudent);
      } catch {
        setCurrentProfile(defaultStudent);
      }
    }
    try {
      const savedApps = localStorage.getItem('devsnapz_applications');
      if (savedApps) {
        const parsed = JSON.parse(savedApps);
        setApplications(Array.isArray(parsed) ? parsed : initialAppsSeed);
      } else {
        setApplications(initialAppsSeed);
        localStorage.setItem('devsnapz_applications', JSON.stringify(initialAppsSeed));
      }
    } catch {
      setApplications(initialAppsSeed);
    }
  }, []);

  const refreshFromSupabase = useCallback(
    async (user: User | null) => {
      if (!isSupabaseConfigured) {
        loadLocalState();
        return;
      }

      const sequence = ++refreshSequence.current;
      try {
        const [dbProjects, prof, dbApps] = await Promise.all([
          fetchProjects(user?.id),
          user ? fetchMyProfile(user) : Promise.resolve(null),
          user ? fetchApplications() : Promise.resolve([]),
        ]);
        if (sequence !== refreshSequence.current) return;
        setProjects(dbProjects || []);
        setApplications(dbApps || []);
        setCurrentProfile(prof);
        setShowUsernameOnboarding(Boolean(prof && !prof.usernameSet && !sessionStorage.getItem('devsnapz_username_skipped_' + prof.id)));
        if (user) setAuthModalReason(null);
      } catch (error) {
        if (sequence === refreshSequence.current) {
          captureMessage('Unable to load Patch Club data', { level: 'error', tags: { operation: 'supabase_refresh' } });
          logger.error('Unable to load Patch Club data', { operation: 'supabase_refresh' });
          setActionError(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Unable to load Patch Club data. Refresh to retry.');
        }
      } finally {
        if (sequence === refreshSequence.current) setLoading(false);
      }
    },
    [loadLocalState]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      loadLocalState();
      return;
    }

    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === 'TOKEN_REFRESHED') return;
      const user = session?.user ?? null;
      setAuthUser(user);
      if (!user) {
        ++refreshSequence.current;
        setCurrentProfile(null);
        setApplications([]);
      }
      window.setTimeout(() => {
        if (active) void refreshFromSupabase(user);
      }, 0);
    });

    return () => {
      active = false;
      ++refreshSequence.current;
      subscription.unsubscribe();
    };
  }, [loadLocalState, refreshFromSupabase]);

  const saveProjectsLocal = (updatedProjects: Project[]) => {
    setProjects(updatedProjects);
    if (!isSupabaseConfigured) {
      localStorage.setItem('devsnapz_projects', JSON.stringify(updatedProjects));
    }
  };

  const saveAppsLocal = (updatedApps: CollaboratorApplication[]) => {
    setApplications(updatedApps);
    if (!isSupabaseConfigured) {
      localStorage.setItem('devsnapz_applications', JSON.stringify(updatedApps));
    }
  };

  const openCreateWizard = () => {
    navigate('/profile?publish=1');
    if (isSupabaseConfigured && !authUser) {
      setAuthModalReason(
        'Sign in with GitHub, GitLab, or Bitbucket to publish a new showcase to Patch Club.'
      );
      return;
    }
  };

  const handleSignOut = async () => {
    const { error } = await signOutUser();
    if (error) throw error;
    setAuthUser(null);
    setCurrentProfile(null);
    setShowUsernameOnboarding(false);
    refreshFromSupabase(null);
    navigate('/');
  };

  const handleAddProject = async (newProject: Project) => {
    if (isSupabaseConfigured && !authUser) {
      setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to publish a showcase.');
      return;
    }

    if (isSupabaseConfigured && supabase && authUser) {
      await createProjectInDb(newProject);
      await refreshFromSupabase(authUser);
      navigate(`/projects/${newProject.id}`);
      return;
    }

    const updated = [{ ...newProject, ownerId: currentProfile?.id, starCount: 0 }, ...projects];
    saveProjectsLocal(updated);
    navigate(`/projects/${newProject.id}`);
  };

  const handleToggleStar = async (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target || starRequests.current.has(projectId)) return;
    const currentlyStarred = Boolean(target.isStarredByMe);

    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to star showcases.');
        return;
      }
      starRequests.current.add(projectId);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                isStarredByMe: !currentlyStarred,
                starCount: (p.starCount ?? 0) + (currentlyStarred ? -1 : 1),
              }
            : p
        )
      );
      try {
        await toggleStarInDb(projectId, authUser.id, currentlyStarred);
      } catch (error) {
        setProjects((prev) => prev.map((project) => project.id === projectId ? target : project));
        throw error;
      } finally {
        starRequests.current.delete(projectId);
      }
      return;
    }

    const updated = projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            isStarredByMe: !currentlyStarred,
            starCount: (p.starCount ?? 0) + (currentlyStarred ? -1 : 1),
          }
        : p
    );
    saveProjectsLocal(updated);
  };

  const handleApplyToCollaborate = async (application: {
    projectId: string;
    roleName: string;
    applicantName: string;
    applicantEmail: string;
    skills: string;
    message: string;
  }) => {
    const targetProject = projects.find((p) => p.id === application.projectId);
    if (!targetProject?.openRoles?.some((role) => role.roleName === application.roleName && role.status === 'open')) throw new Error('This role is no longer available.');
    if (applications.some((app) => app.projectId === application.projectId && app.roleName === application.roleName && app.applicantId === currentProfile?.id && app.status === 'pending')) {
      throw new Error('You already applied for this role.');
    }
    const projectTitle = targetProject.title;

    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to apply for an open role.');
        return;
      }
      await submitApplicationInDb({
        projectId: application.projectId,
        projectTitle,
        roleName: application.roleName,
        applicantId: authUser.id,
        applicantName: application.applicantName,
        applicantEmail: application.applicantEmail,
        skills: application.skills,
        message: application.message,
      });
      await refreshFromSupabase(authUser);
      return;
    }

    const newApp: CollaboratorApplication = {
      applicantId: currentProfile?.id,
      id: `app-${Date.now()}`,
      projectId: application.projectId,
      projectTitle,
      roleName: application.roleName,
      applicantName: application.applicantName,
      applicantEmail: application.applicantEmail,
      skills: application.skills,
      message: application.message,
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };
    saveAppsLocal([newApp, ...applications]);
  };

  const handleApproveApplication = async (appId: string) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp || targetApp.status !== 'pending') throw new Error('This request has already been reviewed.');
    if (isSupabaseConfigured && supabase && authUser) {
      await updateApplicationStatusInDb(
        appId,
        'approved'
      );
      await refreshFromSupabase(authUser);
      return;
    }

    const updatedApps = applications.map((app) =>
      app.id === appId ? { ...app, status: 'approved' as const } :
        targetApp && app.projectId === targetApp.projectId && app.roleName === targetApp.roleName && app.status === 'pending' ? { ...app, status: 'declined' as const } : app
    );
    saveAppsLocal(updatedApps);

    if (targetApp) {
      const updatedProjects = projects.map((p) => {
        if (p.id === targetApp.projectId && p.openRoles) {
          return {
            ...p,
            openRoles: p.openRoles.map((r) =>
              r.roleName === targetApp.roleName ? { ...r, status: 'filled' as const } : r
            ),
          };
        }
        return p;
      });
      saveProjectsLocal(updatedProjects);
    }
  };

  const handleDeclineApplication = async (appId: string) => {
    if (isSupabaseConfigured && supabase && authUser) {
      await updateApplicationStatusInDb(appId, 'declined');
      await refreshFromSupabase(authUser);
      return;
    }

    saveAppsLocal(
      applications.map((app) => (app.id === appId ? { ...app, status: 'declined' as const } : app))
    );
  };

  const handleSponsorProject = async (sponsorship: {
    projectId: string;
    amount: number;
    sponsorName: string;
    message: string;
  }) => {
    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to sponsor a project.');
        return;
      }
      await sponsorProjectInDb({
        projectId: sponsorship.projectId,
        sponsorId: authUser.id,
        sponsorName: sponsorship.sponsorName,
        amount: sponsorship.amount,
        message: sponsorship.message,
      });
      await refreshFromSupabase(authUser);
      return;
    }

    const updatedProjects = projects.map((p) => {
      if (p.id === sponsorship.projectId) {
        const updatedSponsors = [
          {
            name: sponsorship.sponsorName,
            avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
              sponsorship.sponsorName
            )}`,
            amount: sponsorship.amount,
            message: sponsorship.message || undefined,
            sponsoredAt: new Date().toISOString(),
          },
          ...(p.sponsorsList || []),
        ];
        return {
          ...p,
          fundingRaised: (p.fundingRaised || 0) + sponsorship.amount,
          sponsorsList: updatedSponsors,
        };
      }
      return p;
    });
    saveProjectsLocal(updatedProjects);
  };

  const handleAddGuidanceTopic = async (projectId: string, question: string) => {
    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to ask guidance questions.');
        return;
      }
      await addGuidanceTopicInDb({
        projectId,
        authorId: authUser.id,
        askedBy: currentProfile?.name || currentProfile?.handle || 'Builder',
        question,
      });
      await refreshFromSupabase(authUser);
      return;
    }

    const updatedProjects = projects.map((p) => {
      if (p.id === projectId) {
        const newTopic: GuidanceTopic = {
          id: `g-${Date.now()}`,
          question,
          askedBy: currentProfile?.name || 'Anonymous Dev',
          askedAt: new Date().toISOString(),
          replies: [],
        };
        return { ...p, guidanceTopics: [newTopic, ...(p.guidanceTopics || [])] };
      }
      return p;
    });
    saveProjectsLocal(updatedProjects);
  };

  const handleReplyToGuidance = async (
    projectId: string,
    topicId: string,
    replyText: string,
    isCreatorResponse: boolean = false
  ) => {
    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to reply to Q&A threads.');
        return;
      }
      const targetProj = projects.find((p) => p.id === projectId);
      const isOwner = Boolean(targetProj && targetProj.ownerId === authUser.id);
      await addGuidanceReplyInDb({
        topicId,
        authorId: authUser.id,
        repliedBy: currentProfile?.handle || currentProfile?.name || 'Builder',
        replyText,
        isCreator: isOwner,
      });
      await refreshFromSupabase(authUser);
      return;
    }

    const updatedProjects = projects.map((p) => {
      if (p.id === projectId && p.guidanceTopics) {
        return {
          ...p,
          guidanceTopics: p.guidanceTopics.map((topic) =>
            topic.id === topicId
              ? {
                  ...topic,
                  replies: [
                    ...(topic.replies || []),
                    {
                      id: `r-${Date.now()}`,
                      repliedBy: isCreatorResponse ? p.creatorName : 'Technical Guide',
                      replyText,
                      repliedAt: new Date().toISOString(),
                      isCreator: isCreatorResponse,
                    },
                  ],
                }
              : topic
          ),
        };
      }
      return p;
    });
    saveProjectsLocal(updatedProjects);
  };

  const handleClaimIssue = async (projectId: string, issueId: string) => {
    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to claim starter tasks.');
        return;
      }
      await claimIssueInDb(issueId);
      await refreshFromSupabase(authUser);
      return;
    }

    saveProjectsLocal(
      projects.map((p) =>
        p.id === projectId && p.contributeIssues
          ? {
              ...p,
              contributeIssues: p.contributeIssues.map((issue) =>
                issue.id === issueId ? { ...issue, status: 'claimed' as const } : issue
              ),
            }
          : p
      )
    );
  };

  const handleCloseIssue = async (projectId: string, issueId: string) => {
    if (isSupabaseConfigured && supabase && authUser) {
      await closeIssueInDb(issueId);
      await refreshFromSupabase(authUser);
      return;
    }

    saveProjectsLocal(
      projects.map((p) =>
        p.id === projectId && p.contributeIssues
          ? {
              ...p,
              contributeIssues: p.contributeIssues.map((issue) =>
                issue.id === issueId ? { ...issue, status: 'merged' as const } : issue
              ),
            }
          : p
      )
    );
  };

  const handleSaveProfile = async (updated: BuilderProfile) => {
    const withClaimed: BuilderProfile = {
      ...updated,
      handle: updated.handle.trim().toLowerCase(),
      usernameSet: updated.usernameSet ?? true,
    };

    if (isSupabaseConfigured && supabase && authUser) {
      await upsertMyProfile({ ...withClaimed, id: authUser.id });
      setCurrentProfile(withClaimed);
    } else {
      localStorage.setItem('devsnapz_student_profile', JSON.stringify(withClaimed));
      setCurrentProfile(withClaimed);
    }
  };

  const handleSkipUsernameOnboarding = () => {
    if (authUser) sessionStorage.setItem('devsnapz_username_skipped_' + authUser.id, '1');
    setShowUsernameOnboarding(false);
  };

  const ownedProjects = new Set(projects.filter((project) => project.ownerId === currentProfile?.id || (!isSupabaseConfigured && !project.ownerId)).map((project) => project.id));
  const pendingAppsCount = applications.filter((app) => ownedProjects.has(app.projectId) && app.status === 'pending').length;

  const runAction = async (action: () => Promise<void>) => {
    setActionError('');
    try { await action(); } catch (error) {
      setActionError(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'The request failed. Please retry.');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#eee9e3] text-[#050505]">
      <Nav
        onOpenCreateWizard={openCreateWizard}
        pendingNotifications={pendingAppsCount}
        currentUser={currentProfile}
        onOpenAuth={() => setAuthModalReason('')}
      />

      {actionError && <div role="alert" className="fixed bottom-5 left-5 right-5 z-50 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl border border-[#ff4d00] bg-white p-4 text-sm shadow-lg"><span>{actionError}</span><button onClick={() => setActionError('')} aria-label="Dismiss notification">×</button></div>}
      {!isSupabaseConfigured && <div className="fixed bottom-3 right-3 z-30 rounded-full bg-black px-3 py-1 text-xs text-white">Local demo · browser storage</div>}
      <div className="flex-grow">
        <Suspense fallback={<PagePlaceholder />}>
        <MonitorRoutes>
          <Route
            path="/"
            element={
              <main className="overflow-hidden">
                <Hero onOpenCreateWizard={openCreateWizard} />
                <Suspense fallback={<PagePlaceholder />}>
                  <HomePage
                    loading={loading}
                    projects={projects}
                    applications={applications}
                    onOpenCreateWizard={openCreateWizard}
                    onOpenAuth={() => setAuthModalReason('')}
                  />
                </Suspense>
              </main>
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                loading={loading}
                projects={projects}
                onOpenCreateWizard={openCreateWizard}
                onToggleStar={(id) => void runAction(() => handleToggleStar(id))}
              />
            }
          />
          <Route
            path="/projects/:id"
            element={
              <ProjectDetailPage loading={loading}
                projects={projects}
                currentUser={currentProfile}
                onOpenAuth={(reason) => setAuthModalReason(reason)}
                onToggleStar={(id) => void runAction(() => handleToggleStar(id))}
                onApplyToCollaborate={handleApplyToCollaborate}
                onSponsorProject={handleSponsorProject}
                onAddGuidanceTopic={handleAddGuidanceTopic}
                onReplyToGuidance={(pId, tId, rTxt) =>
                  handleReplyToGuidance(pId, tId, rTxt, false)
                }
                onClaimIssue={handleClaimIssue}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage loading={loading}
                projects={projects}
                applications={applications}
                currentUser={currentProfile}
                onOpenAuth={() =>
                  setAuthModalReason(
                    'Sign in with GitHub, GitLab, or Bitbucket to review applications in your workspace.'
                  )
                }
                onApproveApplication={(id) => runAction(() => handleApproveApplication(id))}
                onDeclineApplication={(id) => runAction(() => handleDeclineApplication(id))}
                onReplyToGuidance={(pId, tId, rTxt, isC) =>
                  handleReplyToGuidance(pId, tId, rTxt, isC)
                }
                onCloseIssue={(pid, iid) => runAction(() => handleCloseIssue(pid, iid))}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProfilePage loading={loading}
                projects={projects}
                applications={applications}
                currentUser={currentProfile}
                onSaveProfile={handleSaveProfile}
                onOpenAuth={() =>
                  setAuthModalReason(
                    'Connect GitHub, GitLab, or Bitbucket to sync your builder profile with Supabase.'
                  )
                }
                onOpenCreateWizard={openCreateWizard}
                onPublishProject={handleAddProject}
                onSignOut={isSupabaseConfigured ? () => runAction(handleSignOut) : undefined}
              />
            }
          />
          <Route
            path="/new"
            element={<Navigate to="/profile?publish=1" replace />}
          />
          <Route
            path="/flows"
            element={
              <FlowsPage
                onOpenCreateWizard={openCreateWizard}
                onOpenAuth={() => setAuthModalReason('')}
              />
            }
          />
          <Route path="/builders/:handle" element={<PublicProfilePage loading={loading} projects={projects} currentUser={currentProfile} />} />
          <Route path="/terms" element={<LegalPage doc="terms" />} />
          <Route path="/privacy" element={<LegalPage doc="privacy" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </MonitorRoutes>
        </Suspense>
      </div>

      <Footer />

      <AuthModal
        isOpen={authModalReason !== null}
        reason={authModalReason || undefined}
        onClose={() => setAuthModalReason(null)}
      />

      {showUsernameOnboarding && (
        <Suspense fallback={null}>
          <UsernameOnboardingDrawer
            isOpen
            profile={currentProfile}
            onSave={async (updated) => {
              await handleSaveProfile(updated);
              setShowUsernameOnboarding(false);
            }}
            onSkip={handleSkipUsernameOnboarding}
          />
        </Suspense>
      )}
    </div>
  );
}
