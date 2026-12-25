import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { BuilderProfile } from '../types';

interface NavProps {
  onOpenCreateWizard: () => void;
  pendingNotifications: number;
  currentUser: BuilderProfile | null;
  onOpenAuth: () => void;
}

export const PATCH_CLUB_REPO_URL = 'https://github.com/PatchClubdot/web';
export const PATCH_CLUB_DISCORD_URL = 'https://discord.gg/HKtj4rxZEF';

function PatchClubSignatureSvg({
  dark = false,
  animated = false,
}: {
  dark?: boolean;
  animated?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 44 36"
      className="h-7 w-[34px] shrink-0 overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <path
        pathLength={animated ? 1 : undefined}
        className={animated ? 'brand-sig-path' : undefined}
        d="M19.5 7.5 C16.0 13.0, 11.5 20.5, 8.8 25.8 C7.6 28.0, 9.4 28.8, 11.8 26.4 C15.4 22.6, 19.2 17.6, 22.2 14.8 C24.0 13.0, 24.6 14.8, 22.6 18.4 C20.4 22.2, 18.6 25.4, 19.2 27.0 C19.8 28.5, 22.2 27.2, 24.4 24.2 C26.6 21.2, 28.6 19.2, 30.2 19.8 C31.8 20.4, 30.2 24.8, 32.0 26.6 C33.2 27.8, 35.0 27.0, 36.2 25.5"
        stroke={dark ? '#EEE9E3' : '#050505'}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="35.8"
        cy="11.2"
        r="3.4"
        fill="#ff4d00"
        className={animated ? 'brand-sig-dot' : undefined}
      />
    </svg>
  );
}

export function PatchClubBrand({
  dark = false,
  alwaysShowWordmark = false,
}: {
  dark?: boolean;
  alwaysShowWordmark?: boolean;
}) {
  if (alwaysShowWordmark) {
    return (
      <span className="inline-flex items-center gap-2">
        <PatchClubSignatureSvg dark={dark} />
        <span
          className={`font-display text-[19px] font-bold tracking-[-0.04em] ${
            dark ? 'text-white' : 'text-black'
          }`}
        >
          Patch Club
        </span>
      </span>
    );
  }

  return (
    <span className="relative inline-flex h-8 items-center">
      {/* Default state: only the unboxed marker signature + orange snap dot */}
      <span className="brand-sig-wrap inline-flex items-center">
        <PatchClubSignatureSvg dark={dark} animated />
      </span>

      {/* Hover / focus state: glides smoothly into Patch Club wordmark */}
      <span
        className={`brand-wordmark font-display absolute inset-y-0 left-0 inline-flex items-center gap-1 whitespace-nowrap text-[19px] font-bold tracking-[-0.04em] ${
          dark ? 'text-white' : 'text-black'
        }`}
      >
        <span>Patch Club</span>
        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff4d00]" />
      </span>
    </span>
  );
}

export function GitHubMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

const projectTracks = [
  {
    to: '/explore',
    title: 'All Showcases',
    meta: 'Directory · Active student builds',
  },
  {
    to: '/explore?filter=Web',
    title: 'Web & Full-Stack',
    meta: 'React · Node.js · PostgreSQL',
  },
  {
    to: '/explore?filter=AI%20%2F%20ML',
    title: 'AI & Machine Learning',
    meta: 'PyTorch · FastAPI · Vector DB',
  },
  {
    to: '/explore?filter=Open%20Gaps',
    title: 'Open Skill Gaps',
    meta: 'Roles actively recruiting peers',
  },
];

const workspaceLinks = [
  { to: '/dashboard', title: 'Maintainer Queue', desc: 'Review incoming team requests' },
  { to: '/profile', title: 'Builder Profile', desc: 'Competencies & role matches' },
  { to: '/flows', title: 'Visual Flow Atlas', desc: '12 SVG blueprints of every flow' },
  { to: '/#how-it-works', title: 'Skill-Gap Matrix', desc: 'How team matching works' },
];

export default function Nav({
  onOpenCreateWizard,
  pendingNotifications,
  currentUser,
  onOpenAuth,
}: NavProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [projectsExpanded, setProjectsExpanded] = useState(false);
  const [workspaceExpanded, setWorkspaceExpanded] = useState(false);

  const projectsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workspaceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateWithHash = (to: string) => {
    if (to.startsWith('/#')) {
      const hashId = to.slice(2);
      if (location.pathname === '/') {
        const el = document.getElementById(hashId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    navigate(to);
  };

  const handleMobileNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => {
      navigateWithHash(href);
    }, 260);
  };

  const filterParam = new URLSearchParams(location.search).get('filter');
  const isOpenGapsActive =
    location.pathname.startsWith('/explore') && filterParam === 'Open Gaps';
  const isExploreActive =
    (location.pathname.startsWith('/explore') && !isOpenGapsActive) ||
    location.pathname.startsWith('/projects');
  const isDashboardActive = location.pathname.startsWith('/dashboard');
  const isProfileActive = location.pathname.startsWith('/profile');
  const isFlowsActive = location.pathname.startsWith('/flows');

  const navPillClass = (active: boolean) =>
    `flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-black text-[#EEE9E3]'
        : 'text-black/65 hover:bg-black/5 hover:text-black'
    }`;

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <header
        className={`w-full max-w-6xl rounded-3xl transition-all duration-300 ease-in-out ${
          scrolled || open
            ? 'border border-black/10 bg-[#EEE9E3]/92 shadow-sm backdrop-blur-xl'
            : 'border border-black/[0.06] bg-[#EEE9E3]/55 backdrop-blur-md'
        }`}
      >
        {/* Top Bar: 3 balanced zones on desktop (Brand | Centered Pill Nav | Actions) */}
        <div className="flex h-14 items-center justify-between px-4 sm:px-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
          <div className="flex items-center lg:justify-self-start">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group relative inline-flex w-[104px] items-center"
              aria-label="Patch Club home"
            >
              <PatchClubBrand />
            </Link>
          </div>

          {/* Centered Desktop Nav Pill Tray */}
          <nav
            className="hidden items-center gap-0.5 rounded-full border border-black/10 bg-white/50 p-1 lg:flex lg:justify-self-center"
            aria-label="Primary navigation"
          >
            {/* Explore / Projects Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (projectsTimer.current) clearTimeout(projectsTimer.current);
                setProjectsOpen(true);
              }}
              onMouseLeave={() => {
                projectsTimer.current = setTimeout(() => setProjectsOpen(false), 120);
              }}
            >
              <Link
                to="/explore"
                onClick={() => setProjectsOpen(false)}
                className={navPillClass(isExploreActive)}
              >
                <span>Explore</span>
                <svg
                  viewBox="0 0 12 12"
                  width="9"
                  height="9"
                  className={`transition-transform duration-200 ${projectsOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  <path
                    d="M2 4l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <div
                className={`absolute left-1/2 top-full z-50 w-[30rem] -translate-x-1/2 pt-3 transition-all duration-200 ease-out ${
                  projectsOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                <div className="rounded-2xl border border-black/10 bg-[#EEE9E3] p-2 shadow-xl">
                  <div className="grid grid-cols-2 gap-1">
                    {projectTracks.map((track) => (
                      <Link
                        key={track.to}
                        to={track.to}
                        onClick={() => setProjectsOpen(false)}
                        className="group rounded-xl px-3 py-2.5 transition hover:bg-black/5"
                      >
                        <p className="text-sm font-semibold leading-snug text-black">{track.title}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-black/45">{track.meta}</p>
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/explore"
                    onClick={() => setProjectsOpen(false)}
                    className="mt-1 flex items-center justify-between rounded-xl bg-black px-4 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                  >
                    See the full project directory
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </div>

            <Link
              to="/explore?filter=Open%20Gaps"
              className={navPillClass(isOpenGapsActive)}
            >
              Open Gaps
            </Link>

            <Link to="/dashboard" className={navPillClass(isDashboardActive)}>
              <span>Collaborations</span>
              {pendingNotifications > 0 && (
                <span className="rounded-full bg-[#ff4d00] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-white">
                  {pendingNotifications}
                </span>
              )}
            </Link>

            <Link to="/flows" className={navPillClass(isFlowsActive)}>
              Flows
            </Link>

            {/* Workspace Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (workspaceTimer.current) clearTimeout(workspaceTimer.current);
                setWorkspaceOpen(true);
              }}
              onMouseLeave={() => {
                workspaceTimer.current = setTimeout(() => setWorkspaceOpen(false), 120);
              }}
            >
              <button
                type="button"
                onClick={() => setWorkspaceOpen((v) => !v)}
                aria-expanded={workspaceOpen}
                className={navPillClass(false)}
              >
                <span>Workspace</span>
                <svg
                  viewBox="0 0 12 12"
                  width="9"
                  height="9"
                  className={`transition-transform duration-200 ${workspaceOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  <path
                    d="M2 4l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div
                className={`absolute left-1/2 top-full z-50 w-[30rem] -translate-x-1/2 pt-3 transition-all duration-200 ease-out ${
                  workspaceOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                <div className="rounded-2xl border border-black/10 bg-[#EEE9E3] p-2 shadow-xl">
                  <div className="grid grid-cols-2 gap-1">
                    {workspaceLinks.map((item) => (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => {
                          setWorkspaceOpen(false);
                          navigateWithHash(item.to);
                        }}
                        className="group rounded-xl px-3 py-2.5 text-left transition hover:bg-black/5"
                      >
                        <p className="text-sm font-semibold leading-snug text-black">{item.title}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-black/45">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspaceOpen(false);
                      onOpenCreateWizard();
                    }}
                    className="mt-1 flex w-full items-center justify-between rounded-xl bg-black px-4 py-2.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                  >
                    <span>Publish a new showcase</span>
                    <span>+</span>
                  </button>
                </div>
              </div>
            </div>
          </nav>

          {/* Desktop Right Zone: GitHub + Primary CTA (+ New project) + Auth */}
          <div className="hidden items-center gap-2 lg:flex lg:justify-self-end">
            <a
              href={PATCH_CLUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-black/10 bg-white/55 text-black/55 transition hover:border-black/30 hover:text-black"
            >
              <GitHubMark />
            </a>
            <button
              type="button"
              onClick={onOpenCreateWizard}
              className="whitespace-nowrap rounded-full border border-black/15 bg-white/55 px-3.5 py-1.5 text-xs font-semibold text-black/80 transition hover:border-[#ff4d00] hover:text-[#ff4d00]"
            >
              + New project
            </button>
            {currentUser ? (
              <Link
                to="/profile"
                aria-label={`Open profile for @${currentUser.handle}`}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border py-1 pl-1.5 pr-3.5 text-xs font-semibold transition ${
                  isProfileActive
                    ? 'border-black bg-black text-[#EEE9E3]'
                    : 'border-black/15 bg-white/75 text-black hover:border-black hover:bg-white'
                }`}
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-6 w-6 rounded-full border border-black/10 object-cover"
                />
                <span className="max-w-[130px] truncate font-mono text-[11px]">
                  @{currentUser.handle}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="whitespace-nowrap rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
              >
                Sign in
              </button>
            )}
          </div>

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="grid h-8 w-8 place-items-center rounded-full border border-black/10 bg-white/55 text-black lg:hidden"
            aria-expanded={open}
            aria-label="Toggle navigation"
          >
            <span className="text-lg leading-none">{open ? '×' : '≡'}</span>
          </button>
        </div>

        {/* Animated Mobile / Tablet Sheet Expansion */}
        <div
          className={`grid transition-all duration-300 ease-in-out lg:hidden ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <nav className="flex flex-col gap-1 border-t border-black/10 px-5 pb-5 pt-3">
              <button
                type="button"
                onClick={() => setProjectsExpanded((v) => !v)}
                className="flex items-center justify-between py-2.5 text-sm font-medium text-black/75 hover:text-black"
                aria-expanded={projectsExpanded}
              >
                <span>Projects</span>
                <span className="text-xs text-black/40">{projectsExpanded ? '−' : '+'}</span>
              </button>
              {projectsExpanded && (
                <div className="mb-1 flex flex-col gap-1 border-l border-black/10 pl-3">
                  {projectTracks.map((track) => (
                    <a
                      key={track.to}
                      href={track.to}
                      onClick={(e) => handleMobileNav(e, track.to)}
                      className="py-1.5 text-xs text-black/65 hover:text-black"
                    >
                      {track.title}
                    </a>
                  ))}
                </div>
              )}

              <a
                href="/explore?filter=Open%20Gaps"
                onClick={(e) => handleMobileNav(e, '/explore?filter=Open%20Gaps')}
                className="py-2.5 text-sm font-medium text-black/75 hover:text-black"
              >
                Open Gaps
              </a>

              <a
                href="/dashboard"
                onClick={(e) => handleMobileNav(e, '/dashboard')}
                className="flex items-center justify-between py-2.5 text-sm font-medium text-black/75 hover:text-black"
              >
                <span>Collaborations</span>
                {pendingNotifications > 0 && (
                  <span className="rounded-full bg-[#ff4d00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    {pendingNotifications}
                  </span>
                )}
              </a>

              <a
                href="/flows"
                onClick={(e) => handleMobileNav(e, '/flows')}
                className="py-2.5 text-sm font-medium text-[#ff4d00] hover:text-black"
              >
                Flows (SVG Atlas)
              </a>

              <button
                type="button"
                onClick={() => setWorkspaceExpanded((v) => !v)}
                className="flex items-center justify-between py-2.5 text-sm font-medium text-black/75 hover:text-black"
                aria-expanded={workspaceExpanded}
              >
                <span>Workspace</span>
                <span className="text-xs text-black/40">{workspaceExpanded ? '−' : '+'}</span>
              </button>
              {workspaceExpanded && (
                <div className="mb-1 flex flex-col gap-1 border-l border-black/10 pl-3">
                  {workspaceLinks.map((item) => (
                    <a
                      key={item.to}
                      href={item.to}
                      onClick={(e) => handleMobileNav(e, item.to)}
                      className="py-1.5 text-xs text-black/65 hover:text-black"
                    >
                      {item.title}
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenCreateWizard();
                  }}
                  className="rounded-full border border-black/15 px-4 py-3 text-center text-sm font-semibold text-black"
                >
                  + New project
                </button>
                {currentUser ? (
                  <a
                    href="/profile"
                    onClick={(e) => handleMobileNav(e, '/profile')}
                    className="flex items-center justify-center gap-2.5 rounded-full border border-black/15 bg-white/75 px-4 py-2.5 text-sm font-semibold text-black"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="h-6 w-6 rounded-full border border-black/10 object-cover"
                    />
                    <span className="font-mono text-xs">@{currentUser.handle}</span>
                    <span className="text-xs text-black/45">· Profile →</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenAuth();
                    }}
                    className="rounded-full bg-black px-4 py-3 text-center text-sm font-semibold text-[#EEE9E3]"
                  >
                    Sign in with GitHub / GitLab / Bitbucket
                  </button>
                )}
                <a
                  href="/explore"
                  onClick={(e) => handleMobileNav(e, '/explore')}
                  className="rounded-full border border-black/15 px-4 py-3 text-center text-sm font-semibold text-black"
                >
                  Explore projects →
                </a>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </div>
  );
}
