import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Project } from '../types';

const FlowExplainer = React.lazy(() => import('./FlowExplainer'));

interface ShowcaseFeedProps {
  loading: boolean;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onOpenCreateWizard: () => void;
  onToggleStar: (projectId: string) => void;
}

type FilterOption = 'All' | 'Web' | 'AI / ML' | 'Open Gaps' | 'Mentorship' | 'Issues' | 'Sponsors';

const FILTERS: FilterOption[] = ['All', 'Web', 'AI / ML', 'Open Gaps', 'Mentorship', 'Issues', 'Sponsors'];

export default function ShowcaseFeed({
  loading,
  projects,
  onOpenCreateWizard,
  onToggleStar,
}: ShowcaseFeedProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilterParam = searchParams.get('filter');
  const initialFilter: FilterOption = FILTERS.includes(initialFilterParam as FilterOption)
    ? (initialFilterParam as FilterOption)
    : 'All';

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>(initialFilter);

  useEffect(() => {
    const paramFilter = searchParams.get('filter');
    if (paramFilter && FILTERS.includes(paramFilter as FilterOption)) {
      setSelectedFilter(paramFilter as FilterOption);
    } else {
      setSelectedFilter('All');
    }
    setSearchQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  const handleFilterChange = (filter: FilterOption) => {
    setSelectedFilter(filter);
    const next = new URLSearchParams(searchParams);
    if (filter === 'All') next.delete('filter');
    else next.set('filter', filter);
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const q = searchQuery.toLowerCase().trim();

      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.pitch.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q)) ||
        project.openRoles?.some(
          (r) =>
            r.roleName.toLowerCase().includes(q) ||
            r.skillsNeeded.some((s) => s.toLowerCase().includes(q))
        );

      let matchesFilter = true;
      if (selectedFilter === 'Web') {
        matchesFilter =
          project.category === 'Web Development' ||
          project.techStack.some((t) =>
            ['React', 'JavaScript', 'Node.js', 'PostgreSQL', 'HTML', 'CSS', 'TailwindCSS'].includes(t)
          );
      } else if (selectedFilter === 'AI / ML') {
        matchesFilter =
          project.category === 'AI / ML' ||
          project.techStack.some((t) =>
            ['Python', 'Machine Learning', 'PyTorch', 'ONNX', 'FastAPI', 'Vector DB', 'OpenAI API'].includes(t)
          );
      } else if (selectedFilter === 'Open Gaps') {
        matchesFilter =
          (project.openRoles?.some((r) => r.status === 'open') ?? false);
      }

      else if (selectedFilter === 'Mentorship') matchesFilter = project.helpNeeded.guide;
      else if (selectedFilter === 'Issues') matchesFilter = project.contributeIssues?.some((issue) => issue.status === 'open') ?? false;
      else if (selectedFilter === 'Sponsors') matchesFilter = project.helpNeeded.sponsor;
      return matchesSearch && matchesFilter;
    });
  }, [projects, searchQuery, selectedFilter]);

  const toggleStar = (projectId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleStar(projectId);
  };

  return (
    <main id="explore-feed" className="min-h-screen overflow-hidden">
      {/* Header matching Backend-Engineers /topics and /architecture */}
      <section className="px-5 pb-14 pt-36 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            Project directory
          </p>
          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h1 className="max-w-4xl text-balance text-5xl font-semibold leading-[.94] tracking-[-.065em] text-black sm:text-7xl">
              Every showcase, organized for discovery and collaboration.
            </h1>
            <button
              type="button"
              onClick={onOpenCreateWizard}
              className="self-start rounded-full bg-black px-6 py-3 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00] lg:self-auto"
            >
              + Publish showcase
            </button>
          </div>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-black/60">
            Filter active student builds by stack, category, or open skill gaps — inspect what each team covers and where you can step in.
          </p>

          {/* Search + Filter Controls matching TopicSearchInput + QuestionBank */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl flex-1">
              <label htmlFor="showcase-search" className="sr-only">
                Search showcases
              </label>
              <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white/50 px-5 py-3 transition focus-within:border-[#ff4d00]/40 focus-within:bg-white">
                <span className="text-black/35" aria-hidden="true">
                  ⌕
                </span>
                <input
                  id="showcase-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search projects or skills - React, PyTorch, UI/UX…"
                  className="w-full bg-transparent text-sm text-black placeholder:text-black/40 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleFilterChange(filter)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    selectedFilter === filter
                      ? 'border-black bg-black text-[#EEE9E3]'
                      : 'border-black/15 bg-white/40 text-black/60 hover:border-black/30 hover:text-black'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cards Section */}
      <section className="border-t border-black/10 bg-white/20 px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <React.Suspense fallback={<div className="mb-8 h-16" />}>
            <FlowExplainer
              flowId="discovery-search-filtering"
              label="Discovery flow"
              className="mb-8"
            />
          </React.Suspense>

          <div className="mb-8 flex items-center justify-between text-xs font-mono uppercase tracking-[0.14em] text-black/45">
            <span>
              {loading ? 'Loading showcases…' : `${filteredProjects.length} showcase${filteredProjects.length === 1 ? '' : 's'} live`}
            </span>
            <span>Filter: {selectedFilter}</span>
          </div>

          {loading ? (
            <div aria-hidden="true" className="grid gap-4 motion-safe:animate-pulse md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map(id => <div key={id} className="h-64 rounded-3xl bg-black/5" />)}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-[1.75rem] border border-black/10 bg-white/40 p-14 text-center">
              <p className="text-lg font-semibold text-black">
                No showcases match &ldquo;{searchQuery}&rdquo; yet.
              </p>
              <p className="mt-2 text-sm text-black/55">
                Try clearing your query or switching the category filter above.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleSearchChange('');
                  handleFilterChange('All');
                }}
                className="mt-6 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => {
                const openGapsCount =
                  project.openRoles?.filter((r) => r.status === 'open').length || 0;
                const isStar = Boolean(project.isStarredByMe);
                const starCount = project.starCount ?? 0;

                return (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="group flex min-h-[16rem] flex-col rounded-[1.75rem] border border-black/10 bg-[#f7f3ee]/85 p-7 transition hover:-translate-y-1 hover:border-black/20 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black/45">
                        @{project.creatorGithub || project.creatorName.toLowerCase().replace(/\s+/g, '-')}
                      </span>
                      <div className="flex items-center gap-2">
                        {openGapsCount > 0 && (
                          <span className="rounded-full border border-[#ff4d00]/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ff4d00]">
                            {openGapsCount} {openGapsCount === 1 ? 'gap' : 'gaps'}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => toggleStar(project.id, e)}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition ${
                            isStar
                              ? 'border-black bg-black text-[#EEE9E3]'
                              : 'border-black/15 bg-white text-black/60 hover:border-black/35 hover:text-black'
                          }`}
                        >
                          {isStar ? `★ ${starCount}` : `☆ ${starCount}`}
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-5 text-2xl font-semibold leading-tight tracking-[-.04em] text-black">
                      {project.title}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-black/60">
                      {project.pitch}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-black/10 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-black/55"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-black/10 pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
                      <span>Open showcase</span>
                      <span className="text-base text-black transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        ↗
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
