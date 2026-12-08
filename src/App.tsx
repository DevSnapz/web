import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import Nav from './components/Nav';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import UsernameOnboardingDrawer from './components/UsernameOnboardingDrawer';

// Pages
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import FlowsPage from './pages/FlowsPage';
import LegalPage from './pages/LegalPage';

// Data, DB & Types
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
  profileFromAuthUser,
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
    roleName: 'Frontend Engineer (Framer Motion)',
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
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [applications, setApplications] = useState<CollaboratorApplication[]>([]);

  const loadLocalState = useCallback(() => {
    try {
      const savedProjects = localStorage.getItem('devsnapz_projects');
      if (
        savedProjects &&
        savedProjects.includes('campus-recycling') &&
        !savedProjects.includes('commit-flow') &&
        !savedProjects.includes('words-museum')
      ) {
        setProjects(JSON.parse(savedProjects));
      } else {
        setProjects(initialProjects);
        localStorage.setItem('devsnapz_projects', JSON.stringify(initialProjects));
      }
    } catch {
      setProjects(initialProjects);
    }

    try {
      const savedApps = localStorage.getItem('devsnapz_applications');
      if (savedApps) {
        setApplications(JSON.parse(savedApps));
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

      try {
        const dbProjects = await fetchProjects(user?.id);
        if (dbProjects && dbProjects.length > 0) {
          setProjects(dbProjects);
        } else {
          setProjects(initialProjects);
        }
      } catch {
        // Fallback cleanly if tables haven't been created yet
        loadLocalState();
      }

      if (user) {
        setAuthModalReason(null);
        const shouldClaimUsername = (prof: BuilderProfile) =>
          !prof.usernameSet && !localStorage.getItem(`devsnapz_username_claimed_${user.id}`);

        try {
          const [prof, dbApps] = await Promise.all([
            fetchMyProfile(user),
            fetchApplications(),
          ]);
          setCurrentProfile(prof);
          setShowUsernameOnboarding(shouldClaimUsername(prof));
          if (dbApps) setApplications(dbApps);
        } catch {
          const fallback = profileFromAuthUser(user);
          setCurrentProfile(fallback);
          setShowUsernameOnboarding(shouldClaimUsername(fallback));
        }
      } else {
        setCurrentProfile(null);
        setApplications([]);
        setShowUsernameOnboarding(false);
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

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const user = data.user ?? null;
      setAuthUser(user);
      refreshFromSupabase(user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const user = session?.user ?? null;
      setAuthUser(user);
      refreshFromSupabase(user);
    });

    return () => {
      active = false;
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
    if (!authUser) {
      setAuthModalReason(
        'Sign in with GitHub, GitLab, or Bitbucket to publish a new showcase to DevSnapz.'
      );
      return;
    }
    navigate('/profile?publish=1');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setAuthUser(null);
    setCurrentProfile(null);
    setShowUsernameOnboarding(false);
    refreshFromSupabase(null);
    navigate('/');
  };

  const handleAddProject = async (newProject: Project) => {
    if (!authUser) {
      setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to publish a showcase.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      await createProjectInDb(newProject, authUser.id);
      await refreshFromSupabase(authUser);
      navigate(`/projects/${newProject.id}`);
      return;
    }

    const updated = [newProject, ...projects];
    saveProjectsLocal(updated);
    navigate(`/projects/${newProject.id}`);
  };

  const handleToggleStar = async (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const currentlyStarred = Boolean(target.isStarredByMe);

    if (isSupabaseConfigured && supabase) {
      if (!authUser) {
        setAuthModalReason('Sign in with GitHub, GitLab, or Bitbucket to star showcases.');
        return;
      }
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                isStarredByMe: !currentlyStarred,
                starCount: (p.starCount ?? 38) + (currentlyStarred ? -1 : 1),
              }
            : p
        )
      );
      await toggleStarInDb(projectId, authUser.id, currentlyStarred);
      return;
    }

    const updated = projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            isStarredByMe: !currentlyStarred,
            starCount: (p.starCount ?? 38) + (currentlyStarred ? -1 : 1),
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
    const projectTitle = targetProject ? targetProject.title : 'Project Showcase';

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
    if (isSupabaseConfigured && supabase && authUser) {
      await updateApplicationStatusInDb(
        appId,
        'approved',
        targetApp?.projectId,
        targetApp?.roleName
      );
      await refreshFromSupabase(authUser);
      return;
    }

    const updatedApps = applications.map((app) =>
      app.id === appId ? { ...app, status: 'approved' as const } : app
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
        isCreator: isCreatorResponse || isOwner,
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
      await claimIssueInDb(issueId, authUser.id);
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
      localStorage.setItem(`devsnapz_username_claimed_${authUser.id}`, '1');
      setCurrentProfile(withClaimed);
    } else {
      localStorage.setItem('devsnapz_student_profile', JSON.stringify(withClaimed));
      setCurrentProfile(withClaimed);
    }
  };

  const handleSkipUsernameOnboarding = () => {
    if (authUser) {
      localStorage.setItem(`devsnapz_username_claimed_${authUser.id}`, '1');
    }
    setShowUsernameOnboarding(false);
  };

  const pendingAppsCount = applications.filter((app) => app.status === 'pending').length;

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#eee9e3] text-[#050505]">
      <Nav
        onOpenCreateWizard={openCreateWizard}
        pendingNotifications={pendingAppsCount}
        currentUser={currentProfile}
        onOpenAuth={() => setAuthModalReason('')}
      />

      <div className="flex-grow">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                projects={projects}
                applications={applications}
                onOpenCreateWizard={openCreateWizard}
                onOpenAuth={() => setAuthModalReason('')}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                projects={projects}
                onOpenCreateWizard={openCreateWizard}
                onToggleStar={handleToggleStar}
              />
            }
          />
          <Route
            path="/projects/:id"
            element={
              <ProjectDetailPage
                projects={projects}
                currentUser={currentProfile}
                onOpenAuth={(reason) => setAuthModalReason(reason)}
                onToggleStar={handleToggleStar}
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
              <DashboardPage
                projects={projects}
                applications={applications}
                currentUser={currentProfile}
                onOpenAuth={() =>
                  setAuthModalReason(
                    'Sign in with GitHub, GitLab, or Bitbucket to review applications in your workspace.'
                  )
                }
                onApproveApplication={handleApproveApplication}
                onDeclineApplication={handleDeclineApplication}
                onReplyToGuidance={(pId, tId, rTxt, isC) =>
                  handleReplyToGuidance(pId, tId, rTxt, isC)
                }
                onCloseIssue={handleCloseIssue}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProfilePage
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
                onSignOut={handleSignOut}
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
          <Route path="/terms" element={<LegalPage doc="terms" />} />
          <Route path="/privacy" element={<LegalPage doc="privacy" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <Footer />

      <AuthModal
        isOpen={authModalReason !== null}
        reason={authModalReason || undefined}
        onClose={() => setAuthModalReason(null)}
      />

      <UsernameOnboardingDrawer
        isOpen={showUsernameOnboarding}
        profile={currentProfile}
        onSave={async (updated) => {
          await handleSaveProfile(updated);
          setShowUsernameOnboarding(false);
        }}
        onSkip={handleSkipUsernameOnboarding}
      />
    </div>
  );
}
