import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FlowExplorer from '../components/FlowExplorer';

interface FlowsPageProps {
  onOpenCreateWizard: () => void;
  onOpenAuth: () => void;
}

const CornerMark = ({ className }: { className: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className={`pointer-events-none absolute h-3.5 w-3.5 text-black/25 ${className}`}
  >
    <path d="M8 1V15M1 8H15" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export default function FlowsPage({ onOpenCreateWizard, onOpenAuth }: FlowsPageProps) {
  const [searchParams] = useSearchParams();
  const initialFlow = searchParams.get('flow') || undefined;

  return (
    <main className="min-h-screen overflow-hidden">
      {/* Blueprint Header */}
      <section className="relative px-5 pb-12 pt-36 sm:px-8 lg:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <CornerMark className="left-0 top-0 -translate-x-1/2 -translate-y-1/2" />
          <CornerMark className="right-0 top-0 translate-x-1/2 -translate-y-1/2" />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
              Visual architecture atlas
            </p>
            <Link
              to="/explore"
              className="font-mono text-xs font-semibold text-black/60 underline decoration-black/25 underline-offset-4 transition hover:text-[#ff4d00] hover:decoration-[#ff4d00]"
            >
              Jump to live directory →
            </Link>
          </div>

          <h1 className="mt-5 max-w-4xl text-balance text-5xl font-semibold leading-[.94] tracking-[-.065em] text-black sm:text-7xl">
            Every flow in Patch Club,{' '}
            <em className="font-serif font-normal text-[#ff4d00]">mapped visually.</em>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-black/60">
            Explore twelve bespoke animated SVG diagrams covering Git OAuth handshakes, project publishing fan-out, skill-gap Venn algebra, private RLS queues, starter task state machines, and offline fallback parity.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-black/10 pt-8 sm:grid-cols-4">
            {[
              ['12', 'Animated SVG blueprints'],
              ['9', 'Inline context strips'],
              ['10', 'PostgreSQL RLS tables'],
              ['6', 'Live workspace routes'],
            ].map(([num, label]) => (
              <div key={label}>
                <div className="font-display text-3xl font-semibold tracking-tight text-black">
                  {num}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-black/50">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Explorer + Full Atlas Grid */}
      <section className="border-t border-black/10 bg-white/25 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-6xl">
          <FlowExplorer
            initialFlowId={initialFlow}
            onOpenCreateWizard={onOpenCreateWizard}
            onOpenAuth={onOpenAuth}
            showAtlasGrid
          />
        </div>
      </section>
    </main>
  );
}
