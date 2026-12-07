import React from 'react';
import { Link } from 'react-router-dom';

interface HeroProps {
  onOpenCreateWizard?: () => void;
}

const CornerMark = ({ className }: { className: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className={`absolute h-3.5 w-3.5 text-black/25 ${className}`}
  >
    <path d="M8 1V15M1 8H15" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export default function Hero({ onOpenCreateWizard }: HeroProps) {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-32 sm:px-8 lg:px-12 lg:pb-20 lg:pt-36">
      {/* Blueprint sheet texture - fine dot grid, fills the flat cream areas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.19) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto w-full max-w-5xl px-6 py-8 sm:px-10 sm:py-10">
        <CornerMark className="left-0 top-0 -translate-x-1/2 -translate-y-1/2" />
        <CornerMark className="right-0 top-0 translate-x-1/2 -translate-y-1/2" />
        <CornerMark className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
        <CornerMark className="bottom-0 right-0 translate-x-1/2 translate-y-1/2" />

        <div className="flex items-center justify-center">
          <span className="text-center font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/55">
            Project collaboration — mapped visually
          </span>
        </div>

        <h1 className="mx-auto mt-12 max-w-4xl text-balance text-center text-[clamp(2.75rem,7vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-black">
          Make the right team{' '}
          <em className="font-serif font-normal text-[#ff4d00]">click.</em>
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-pretty text-center text-lg leading-relaxed text-black/60">
          A builder&rsquo;s library for showcasing student software, surfacing
          missing technical skills, and finding co-builders - from the first
          idea, to open issues, to the shipped release.
        </p>

        <div className="mt-11 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
          <Link
            to="/explore"
            className="rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
          >
            Start exploring <span className="ml-2">→</span>
          </Link>
          {onOpenCreateWizard ? (
            <button
              type="button"
              onClick={onOpenCreateWizard}
              className="text-sm font-semibold text-black/70 underline decoration-black/25 underline-offset-[6px] transition hover:text-black hover:decoration-black"
            >
              Publish a showcase
            </button>
          ) : (
            <a
              href="#how-it-works"
              className="text-sm font-semibold text-black/70 underline decoration-black/25 underline-offset-[6px] transition hover:text-black hover:decoration-black"
            >
              See how matching works
            </a>
          )}
        </div>

        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-y-8 border-t border-black/10 pt-10 sm:grid-cols-3 sm:gap-y-0">
          {[
            ['Skill-Gap', 'detection matrix'],
            ['No guesswork', 'role matching'],
            ['Always', 'open source'],
          ].map(([stat, label]) => (
            <div key={stat} className="text-center">
              <div className="text-xl font-medium tracking-tight text-black">{stat}</div>
              <div className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-black/50">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
