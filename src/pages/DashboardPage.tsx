import React from 'react';
import CreatorDashboard from '../components/CreatorDashboard';
import type { BuilderProfile, CollaboratorApplication, Project } from '../types';

interface DashboardPageProps {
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

export default function DashboardPage({
  projects,
  applications,
  currentUser,
  onOpenAuth,
  onApproveApplication,
  onDeclineApplication,
  onReplyToGuidance,
  onCloseIssue,
}: DashboardPageProps) {
  return (
    <CreatorDashboard
      projects={projects}
      applications={applications}
      currentUser={currentUser}
      onOpenAuth={onOpenAuth}
      onApproveApplication={onApproveApplication}
      onDeclineApplication={onDeclineApplication}
      onReplyToGuidance={onReplyToGuidance}
      onCloseIssue={onCloseIssue}
    />
  );
}
