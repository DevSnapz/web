import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FLOW_CATEGORIES,
  flowBlueprints,
  type FlowBlueprint,
  type FlowCategory,
} from '../data/flowsData';

interface FlowExplorerProps {
  initialFlowId?: string;
  onOpenCreateWizard?: () => void;
  onOpenAuth?: () => void;
  showAtlasGrid?: boolean;
}

export default function FlowExplorer({
  initialFlowId,
  onOpenCreateWizard,
  onOpenAuth,
  showAtlasGrid = false,
}: FlowExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FlowCategory>('All');
  const [activeFlowId, setActiveFlowId] = useState<string>(
    initialFlowId && flowBlueprints.some((f) => f.id === initialFlowId)
      ? initialFlowId
      : flowBlueprints[0].id
  );
  const [zoomedFlow, setZoomedFlow] = useState<FlowBlueprint | null>(null);

  useEffect(() => {
    if (initialFlowId && flowBlueprints.some((f) => f.id === initialFlowId)) {
      setActiveFlowId(initialFlowId);
    }
  }, [initialFlowId]);

  useEffect(() => {
    if (!zoomedFlow) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedFlow(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedFlow]);

  const filteredFlows = useMemo(() => {
    if (selectedCategory === 'All') return flowBlueprints;
    return flowBlueprints.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  const activeFlow = useMemo(() => {
    return (
      filteredFlows.find((f) => f.id === activeFlowId) ||
      flowBlueprints.find((f) => f.id === activeFlowId) ||
      filteredFlows[0]
    );
  }, [filteredFlows, activeFlowId]);

  const activeIdx = flowBlueprints.findIndex((f) => f.id === activeFlow.id);
  const prevFlow = flowBlueprints[(activeIdx - 1 + flowBlueprints.length) % flowBlueprints.length];
  const nextFlow = flowBlueprints[(activeIdx + 1) % flowBlueprints.length];

  const handleTryAction = (flow: FlowBlueprint) => {
    if (flow.tryAction === 'create' && onOpenCreateWizard) onOpenCreateWizard();
    if (flow.tryAction === 'auth' && onOpenAuth) onOpenAuth();
  };

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {FLOW_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                const firstInCat =
                  category === 'All'
                    ? flowBlueprints[0]
                    : flowBlueprints.find((f) => f.category === category);
                if (firstInCat) setActiveFlowId(firstInCat.id);
              }}
              className={`rounded-full border px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition ${
                selectedCategory === category
                  ? 'border-black bg-black text-[#EEE9E3]'
                  : 'border-black/15 bg-white/50 text-black/65 hover:border-black/40 hover:text-black'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs uppercase tracking-wider text-black/45">
          {filteredFlows.length} animated SVG blueprint{filteredFlows.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Interactive Stage: Selector Rail + Main Blueprint Canvas */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Selector Rail */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {filteredFlows.map((flow) => {
            const isActive = flow.id === activeFlow.id;
            return (
              <button
                key={flow.id}
                type="button"
                onClick={() => setActiveFlowId(flow.id)}
                className={`group flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  isActive
                    ? 'border-black bg-black text-[#EEE9E3] shadow-md'
                    : 'border-black/12 bg-white/55 text-black hover:border-black/30 hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                    isActive
                      ? 'bg-[#ff4d00] text-white'
                      : 'bg-black/5 text-black/70 group-hover:bg-black group-hover:text-[#EEE9E3]'
                  }`}
                >
                  {flow.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{flow.shortTitle}</span>
                    <span
                      className={`shrink-0 font-mono text-[9px] uppercase tracking-wider ${
                        isActive ? 'text-[#d9ff63]' : 'text-[#ff4d00]'
                      }`}
                    >
                      {flow.diagramType}
                    </span>
                  </div>
                  <p
                    className={`mt-1 line-clamp-1 text-xs ${
                      isActive ? 'text-white/65' : 'text-black/55'
                    }`}
                  >
                    {flow.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Blueprint Stage */}
        <div className="flex flex-col justify-between rounded-3xl border border-black/15 bg-white/75 p-5 sm:p-7 lg:col-span-8">
          <div>
            {/* Stage Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#ff4d00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    FLOW {activeFlow.number}
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/50">
                    {activeFlow.category} · {activeFlow.diagramType}
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-black">
                  {activeFlow.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-black/65">
                  {activeFlow.description}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomedFlow(activeFlow)}
                  className="rounded-full border border-black/15 bg-[#f7f3ee] px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-black transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
                >
                  Zoom SVG ⤢
                </button>
                <a
                  href={activeFlow.svgPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-black/15 bg-white px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-black/70 transition hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  Raw SVG ↗
                </a>
              </div>
            </div>

            {/* SVG Viewport */}
            <div
              onClick={() => setZoomedFlow(activeFlow)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setZoomedFlow(activeFlow);
                }
              }}
              aria-label={`Zoom ${activeFlow.title} SVG diagram`}
              className="mt-5 cursor-zoom-in overflow-hidden rounded-2xl border border-black/15 bg-[#EEE9E3] transition hover:border-[#ff4d00]/50"
            >
              <img
                src={activeFlow.svgPath}
                alt={`${activeFlow.title} blueprint diagram`}
                className="block h-auto w-full"
              />
            </div>

            {/* 4 Step Cards */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {activeFlow.steps.map((step) => (
                <div
                  key={step.label}
                  className="rounded-2xl border border-black/10 bg-[#f7f3ee] p-3.5"
                >
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff4d00]">
                    {step.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-black/75">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Stage Footer: Code References + Prev/Next + Try Live */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-black/10 pt-4 sm:flex-row sm:items-center">
            <div className="space-y-1 font-mono text-[10px] text-black/50">
              <div>Code: {activeFlow.involvedFiles.join(' · ')}</div>
              <div>Data: {activeFlow.tables.join(' · ')}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFlowId(prevFlow.id)}
                className="rounded-full border border-black/15 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase text-black/70 transition hover:border-black hover:text-black"
              >
                ← {prevFlow.number}
              </button>
              <button
                type="button"
                onClick={() => setActiveFlowId(nextFlow.id)}
                className="rounded-full border border-black/15 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase text-black/70 transition hover:border-black hover:text-black"
              >
                {nextFlow.number} →
              </button>

              {activeFlow.tryRoute ? (
                <Link
                  to={activeFlow.tryRoute}
                  className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  {activeFlow.tryLabel} →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTryAction(activeFlow)}
                  className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                >
                  {activeFlow.tryLabel} →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optional Full Atlas Grid (every SVG visible together on /flows) */}
      {showAtlasGrid && (
        <div className="border-t border-black/15 pt-14">
          <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                Complete SVG Blueprint Atlas
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
                Every flow side by side — click any diagram to zoom.
              </h2>
            </div>
            <span className="font-mono text-xs text-black/50">
              {flowBlueprints.length} full diagrams + 9 inline flow strips
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {filteredFlows.map((flow) => (
              <div
                key={flow.id}
                className="group flex flex-col justify-between rounded-3xl border border-black/15 bg-white/70 p-5 transition hover:-translate-y-0.5 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-black px-2 py-0.5 font-mono text-[10px] font-bold text-[#d9ff63]">
                        {flow.number}
                      </span>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00]">
                        {flow.diagramType}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setZoomedFlow(flow)}
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider text-black/50 transition hover:text-[#ff4d00]"
                    >
                      Zoom ⤢
                    </button>
                  </div>

                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-black">
                    {flow.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-black/60">{flow.tagline}</p>

                  <div
                    onClick={() => setZoomedFlow(flow)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setZoomedFlow(flow);
                      }
                    }}
                    className="mt-4 cursor-zoom-in overflow-hidden rounded-2xl border border-black/12 bg-[#EEE9E3]"
                  >
                    <img
                      src={flow.svgPath}
                      alt={`${flow.title} SVG diagram`}
                      className="block h-auto w-full"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFlowId(flow.id);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="font-semibold text-black underline decoration-black/25 underline-offset-4 hover:text-[#ff4d00] hover:decoration-[#ff4d00]"
                  >
                    Inspect breakdown ↑
                  </button>
                  {flow.tryRoute ? (
                    <Link
                      to={flow.tryRoute}
                      className="font-mono text-[11px] font-semibold text-[#ff4d00] hover:underline"
                    >
                      {flow.tryLabel} →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTryAction(flow)}
                      className="font-mono text-[11px] font-semibold text-[#ff4d00] hover:underline"
                    >
                      {flow.tryLabel} →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Zoom Modal */}
      {zoomedFlow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setZoomedFlow(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-black/20 bg-[#EEE9E3] p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#ff4d00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    FLOW {zoomedFlow.number}
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-black/55">
                    {zoomedFlow.diagramType}
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-semibold text-black">{zoomedFlow.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={zoomedFlow.svgPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-black hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  Open SVG tab ↗
                </a>
                <button
                  type="button"
                  onClick={() => setZoomedFlow(null)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-black text-base text-[#EEE9E3] transition hover:bg-[#ff4d00]"
                  aria-label="Close zoomed blueprint"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-black/15 bg-[#EEE9E3]">
              <img
                src={zoomedFlow.svgPath}
                alt={`${zoomedFlow.title} zoomed blueprint`}
                className="block h-auto w-full"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {zoomedFlow.steps.map((s) => (
                <div key={s.label} className="rounded-xl border border-black/10 bg-white/75 p-3">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                    {s.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-black/75">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
