import React from 'react';
import { useNavigate } from 'react-router-dom';
import ShowcaseFeed from '../components/ShowcaseFeed';
import { Project } from '../types';

interface ExplorePageProps {
  loading: boolean;
  projects: Project[];
  onOpenCreateWizard: () => void;
  onToggleStar: (projectId: string) => void;
}

export default function ExplorePage({
  loading,
  projects,
  onOpenCreateWizard,
  onToggleStar,
}: ExplorePageProps) {
  const navigate = useNavigate();

  const handleSelectProject = (project: Project) => {
    navigate(`/projects/${project.id}`);
  };

  return (
    <ShowcaseFeed
      loading={loading}
      projects={projects}
      onSelectProject={handleSelectProject}
      onOpenCreateWizard={onOpenCreateWizard}
      onToggleStar={onToggleStar}
    />
  );
}
