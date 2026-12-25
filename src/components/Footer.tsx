import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PATCH_CLUB_DISCORD_URL, PATCH_CLUB_REPO_URL, PatchClubBrand, GitHubMark } from './Nav';

export function DiscordMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
    </svg>
  );
}

function DevStatusBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
        dark
          ? 'border-[#ff8051]/40 bg-white/5 text-[#ff8051]'
          : 'border-[#ff4d00]/35 bg-white/70 text-[#ff4d00]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 animate-pulse rounded-full ${
          dark ? 'bg-[#ff8051]' : 'bg-[#ff4d00]'
        }`}
      />
      In Development
    </span>
  );
}

export function SiteFooter({ note }: { note?: React.ReactNode }) {
  return (
    <footer className="border-t border-black/15 px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-6xl flex-col flex-wrap items-start justify-between gap-4 text-xs font-medium text-black/55 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <span>© {new Date().getFullYear()} Patch Club</span>
          <DevStatusBadge />
        </div>
        <span>{note ?? 'Project collaboration, skill-gap matching, and peer mentorship in one place.'}</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/terms" className="text-black/55 transition hover:text-black">
            Terms
          </Link>
          <Link to="/privacy" className="text-black/55 transition hover:text-black">
            Privacy
          </Link>
          <Link to="/flows" className="text-[#ff4d00] transition hover:underline">
            Flow blueprints
          </Link>
          <a
            href={PATCH_CLUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-black/55 transition hover:text-black"
          >
            <GitHubMark />
            Contribute on GitHub
          </a>
          <a
            href={PATCH_CLUB_DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Patch Club on Discord"
            className="text-black/55 transition hover:text-black"
          >
            <DiscordMark />
          </a>
        </div>
      </div>
    </footer>
  );
}

export function HomeDarkFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#111111] px-5 py-16 text-white/60 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 grid gap-10 border-b border-white/10 pb-12 sm:grid-cols-3 md:grid-cols-5">
          <div className="sm:col-span-3 md:col-span-2">
            <Link to="/" className="group inline-flex items-center" aria-label="Patch Club home">
              <PatchClubBrand dark alwaysShowWordmark />
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed">
              A project collaboration hub built for student engineers. Showcase software builds, surface missing competencies, and connect with co-builders clearly.
            </p>
            <a
              href="mailto:devsnapz@gmail.com"
              className="mt-5 inline-block text-xs font-semibold text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white hover:decoration-white"
            >
              Email Patch Club
            </a>
          </div>
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
              Tracks
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/explore" className="transition hover:text-white">
                  All showcases
                </Link>
              </li>
              <li>
                <Link to="/explore?filter=Web" className="transition hover:text-white">
                  Web &amp; full-stack
                </Link>
              </li>
              <li>
                <Link to="/explore?filter=AI%20%2F%20ML" className="transition hover:text-white">
                  AI &amp; machine learning
                </Link>
              </li>
              <li>
                <Link to="/explore?filter=Open%20Gaps" className="transition hover:text-white">
                  Open skill gaps
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
              Workspace
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/explore" className="transition hover:text-white">
                  Project directory
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition hover:text-white">
                  Maintainer queue
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-white">
                  Builder profile
                </Link>
              </li>
              <li>
                <Link to="/flows" className="transition hover:text-white">
                  Visual flow blueprints
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="transition hover:text-white">
                  How matching works
                </a>
              </li>
              <li>
                <a href="/#faq" className="transition hover:text-white">
                  Questions &amp; FAQ
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
              Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/terms" className="transition hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/PatchClubdot/web/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white"
                >
                  MIT License
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 font-mono text-[11px] md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span>© {new Date().getFullYear()} Patch Club. All rights reserved.</span>
            <DevStatusBadge dark />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={PATCH_CLUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <GitHubMark />
              Contribute on GitHub
            </a>
            <a
              href={PATCH_CLUB_DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <DiscordMark />
              Discord
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  const location = useLocation();
  if (location.pathname === '/') {
    return <HomeDarkFooter />;
  }
  return <SiteFooter />;
}
