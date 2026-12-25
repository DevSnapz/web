import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const visualSteps = [
  {
    id: 'skill-gap',
    title: 'Skill-Gap Detection & Routing',
    label: 'matching blueprint',
    hint: 'hover to route missing skill',
    description:
      'Every showcase compares known maintainer skills against what is needed to ship. Hover over the diagram to see how an open database gap routes directly to a verified peer.',
    render: () => (
      <div className="relative mx-auto flex h-48 w-[340px] items-center justify-center sm:w-[360px]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          fill="none"
        >
          <path d="M 40 96 L 150 96" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
          <path
            d="M 150 96 L 310 146"
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-black/5"
          />
          <path
            d="M 150 96 L 310 46"
            stroke="rgba(0,0,0,0.06)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-[#ff4d00]/50"
          />
          <circle r="4" fill="#ff4d00" className="group-hover:hidden">
            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 146" />
          </circle>
          <circle r="4" fill="#ff4d00" className="hidden group-hover:block">
            <animateMotion dur="1.5s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 46" />
          </circle>
        </svg>

        <div className="absolute left-2 top-[78px] flex flex-col items-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white font-mono text-[10px] font-semibold text-black/75 shadow-sm">
            Repo
          </div>
        </div>
        <div className="absolute left-[130px] top-[74px] flex flex-col items-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black bg-black font-mono text-[10px] font-semibold text-[#EEE9E3] shadow-md">
            Matrix
          </div>
        </div>
        <div className="absolute right-2 top-[24px] flex items-center gap-2">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-black/55 transition-colors group-hover:text-[#ff4d00]">
            Matched Peer
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/70 shadow-sm transition-colors group-hover:border-[#ff4d00]">
            DB
          </div>
        </div>
        <div className="absolute bottom-[24px] right-2 flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/55 transition-colors group-hover:text-black/20">
            Open Gap
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/60 shadow-sm transition-colors group-hover:border-black/5">
            ?
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'team-queue',
    title: 'Application Review & Merge',
    label: 'team blueprint',
    hint: 'hover to approve role',
    description:
      'Instead of losing collaborator pitches in group chats, Patch Club turns each role application into a structured review request that updates project coverage when merged.',
    render: () => (
      <div className="relative mx-auto flex h-48 w-[340px] items-center justify-center sm:w-[360px]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          fill="none"
        >
          <path d="M 40 96 L 150 96" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
          <path
            d="M 150 96 L 310 96"
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-black/5"
          />
          <path
            d="M 150 96 L 310 46"
            stroke="rgba(0,0,0,0.06)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-[#ff4d00]/50"
          />
          <path
            d="M 150 96 L 310 146"
            stroke="rgba(0,0,0,0.06)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-[#ff4d00]/50"
          />
          <circle r="4" fill="#ff4d00" className="group-hover:hidden">
            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 96" />
          </circle>
          <circle r="4" fill="#ff4d00" className="hidden group-hover:block">
            <animateMotion dur="2s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 46" />
          </circle>
          <circle r="4" fill="#ff4d00" className="hidden group-hover:block">
            <animateMotion dur="2.8s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 146" />
          </circle>
        </svg>

        <div className="absolute left-2 top-[78px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white font-mono text-[10px] font-semibold text-black/75 shadow-sm">
            Pitch
          </div>
        </div>
        <div className="absolute left-[130px] top-[74px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black bg-black font-mono text-[10px] font-semibold text-[#EEE9E3] shadow-md">
            Queue
          </div>
        </div>
        <div className="absolute right-2 top-[24px] flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/55 transition-colors group-hover:text-[#ff4d00]">
            Role Filled
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/60 shadow-sm transition-colors group-hover:border-[#ff4d00]">
            OK
          </div>
        </div>
        <div className="absolute right-2 top-[78px] flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/45 transition-colors group-hover:text-black/20">
            Pending
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ff4d00]/35 bg-white font-mono text-[10px] font-semibold text-[#ff4d00] shadow-sm">
            ...
          </div>
        </div>
        <div className="absolute bottom-[24px] right-2 flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/55 transition-colors group-hover:text-[#ff4d00]">
            Starter PR
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/60 shadow-sm transition-colors group-hover:border-[#ff4d00]">
            PR
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'guidance',
    title: 'Starter Tasks & Guidance Loops',
    label: 'mentorship blueprint',
    hint: 'hover to ship task',
    description:
      'New contributors can claim scoped starter issues and ask architecture questions directly inside each showcase before opening their first pull request.',
    render: () => (
      <div className="relative mx-auto flex h-48 w-[340px] items-center justify-center sm:w-[360px]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          fill="none"
        >
          <path d="M 40 96 L 150 96" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
          <path
            d="M 150 96 L 310 96"
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-black/5"
          />
          <path
            d="M 150 96 L 230 46 L 310 46"
            stroke="rgba(0,0,0,0.06)"
            strokeWidth="1.5"
            className="transition-all duration-300 group-hover:stroke-[#ff4d00]/50"
          />
          <circle r="4" fill="#ff4d00" className="group-hover:hidden">
            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 40 96 L 150 96 L 310 96" />
          </circle>
          <circle r="4" fill="#ff4d00" className="hidden group-hover:block">
            <animateMotion dur="1.5s" repeatCount="indefinite" path="M 40 96 L 150 96 L 230 46 L 310 46" />
          </circle>
        </svg>

        <div className="absolute left-2 top-[78px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white font-mono text-[10px] font-semibold text-black/75 shadow-sm">
            Issue
          </div>
        </div>
        <div className="absolute left-[130px] top-[74px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black bg-black font-mono text-[10px] font-semibold text-[#EEE9E3] shadow-md">
            Q&amp;A
          </div>
        </div>
        <div className="absolute right-2 top-[24px] flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/45 transition-colors group-hover:text-[#ff4d00]">
            Shipped
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/60 shadow-sm transition-colors group-hover:border-[#ff4d00]">
            ↗
          </div>
        </div>
        <div className="absolute right-2 top-[78px] flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-black/55 transition-colors group-hover:text-black/20">
            Blocked
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white font-mono text-[10px] font-semibold text-black/60 shadow-sm">
            !
          </div>
        </div>
      </div>
    ),
  },
];

export default function HeroVisual() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentStep = visualSteps[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % visualSteps.length);
  };

  return (
    <div
      className="group w-full max-w-md select-none rounded-4xl border border-black/15 bg-white/50 p-6 transition hover:bg-white/80"
      aria-label="Interactive collaboration blueprints visualizer"
    >
      <div className="flex items-center justify-between border-b border-black/5 pb-3">
        <div>
          <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            {currentStep.label}
          </span>
          <h3 className="text-sm font-semibold text-black transition-all duration-300">
            {currentStep.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="font-mono text-[10px] font-semibold uppercase tracking-widest text-black transition hover:text-[#ff4d00]"
        >
          Next Visual →
        </button>
      </div>

      {currentStep.render()}

      <div className="mt-4 border-t border-black/10 px-1 pt-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            How it works
          </span>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-black/35">
            {currentStep.hint}
          </span>
        </div>
        <p className="mt-2 min-h-[54px] text-xs leading-relaxed text-black/65 transition-all duration-300">
          {currentStep.description}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3">
          <span className="font-mono text-[9px] text-black/45">
            {currentIndex + 1} / {visualSteps.length} live interactive schematics
          </span>
          <Link
            to="/flows"
            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00] hover:underline"
          >
            All 12 SVG blueprints →
          </Link>
        </div>
      </div>
    </div>
  );
}
