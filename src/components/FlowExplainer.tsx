import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getFlowById } from '../data/flowsData';

interface FlowExplainerProps {
  flowId: string;
  label?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export default function FlowExplainer({
  flowId,
  label,
  defaultExpanded = false,
  className = '',
}: FlowExplainerProps) {
  const flow = getFlowById(flowId);
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!flow) return null;

  return (
    <div
      className={`rounded-2xl border border-black/15 bg-white/60 p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-black px-2 py-0.5 font-mono text-[10px] font-bold text-[#d9ff63]">
            FLOW {flow.number}
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ff4d00]">
            {label || flow.diagramType}
          </span>
          <span className="text-sm font-semibold text-black">{flow.shortTitle}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="rounded-full border border-black/15 bg-white px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-black transition hover:border-[#ff4d00] hover:text-[#ff4d00]"
          >
            {expanded ? 'Hide full SVG blueprint ▴' : 'Inspect full SVG blueprint ▾'}
          </button>
          <Link
            to={`/flows?flow=${flow.id}`}
            className="rounded-full bg-black px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#EEE9E3] transition hover:bg-[#ff4d00]"
          >
            All 12 flows →
          </Link>
        </div>
      </div>

      {/* Inline animated strip SVG tuned for component width */}
      {flow.stripPath && (
        <div className="mt-3.5 overflow-hidden rounded-xl border border-black/10 bg-[#f7f3ee]">
          <img
            src={flow.stripPath}
            alt={`${flow.title} quick visual strip`}
            className="block h-auto w-full"
            loading="lazy"
          />
        </div>
      )}

      {/* Expandable Full Architectural Blueprint SVG */}
      {expanded && (
        <div className="mt-4 space-y-4 border-t border-black/10 pt-4">
          <p className="text-xs leading-relaxed text-black/65">{flow.description}</p>

          <div className="overflow-hidden rounded-2xl border border-black/15 bg-[#EEE9E3] shadow-sm">
            <img
              src={flow.svgPath}
              alt={`${flow.title} full architectural blueprint SVG`}
              className="block h-auto w-full"
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {flow.steps.map((step) => (
              <div
                key={step.label}
                className="rounded-xl border border-black/10 bg-[#f7f3ee] p-3"
              >
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff4d00]">
                  {step.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-black/70">{step.detail}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[10px] text-black/50">
            <span>Files: {flow.involvedFiles.join(' · ')}</span>
            <span>Tables: {flow.tables.join(' · ')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
