import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import HeroVisual from '../components/HeroVisual';
import FlowExplorer from '../components/FlowExplorer';
import { Project, CollaboratorApplication } from '../types';

interface HomePageProps {
  projects: Project[];
  applications: CollaboratorApplication[];
  onOpenCreateWizard: () => void;
  onOpenAuth?: () => void;
}

const Arrow = () => (
  <span aria-hidden="true" className="text-lg leading-none">
    ↗
  </span>
);

const WorkspaceMiniGraphic = ({ kind }: { kind: string }) => {
  switch (kind) {
    case 'directory':
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <rect x="1" y="5" width="22" height="18" rx="4" stroke="#050505" strokeWidth="1.4" />
          <path d="M27 14H37" stroke="#ff4d00" strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon points="39,6 55,10 55,18 39,22" fill="#050505" />
          <path d="M59 14H66" stroke="#ff4d00" strokeWidth="1.5" />
          <circle cx="72" cy="14" r="5" fill="#d9ff63" stroke="#050505" strokeWidth="1.3" />
        </svg>
      );
    case 'matrix':
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <circle cx="24" cy="14" r="10" stroke="#050505" strokeWidth="1.5" />
          <circle cx="38" cy="14" r="10" fill="#ff4d00" fillOpacity="0.16" stroke="#ff4d00" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="54" y="9" width="24" height="10" rx="5" fill="#050505" />
          <rect x="66" y="9" width="12" height="10" rx="5" fill="#ff4d00" />
        </svg>
      );
    case 'queue':
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <rect x="2" y="6" width="20" height="16" rx="4" fill="#fff" stroke="#050505" strokeWidth="1.3" />
          <path d="M24 14H34" stroke="#ff4d00" strokeWidth="1.5" />
          <rect x="35" y="4" width="16" height="20" rx="4" fill="#050505" />
          <circle cx="43" cy="14" r="3" fill="#d9ff63" />
          <path d="M53 14H62" stroke="#ff4d00" strokeWidth="1.5" />
          <circle cx="70" cy="14" r="6" fill="#d9ff63" stroke="#050505" strokeWidth="1.3" />
        </svg>
      );
    case 'profile':
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="8" fill="#050505" />
          <circle cx="14" cy="14" r="3" fill="#d9ff63" />
          <path d="M22 12L44 7M22 14L44 14M22 17L44 21" stroke="#ff4d00" strokeWidth="1.4" />
          <rect x="46" y="4" width="30" height="6" rx="3" fill="#d9ff63" stroke="#050505" strokeWidth="1" />
          <rect x="46" y="12" width="24" height="5" rx="2.5" fill="#050505" />
          <rect x="46" y="19" width="28" height="5" rx="2.5" fill="#ff4d00" fillOpacity="0.25" stroke="#ff4d00" strokeWidth="1" />
        </svg>
      );
    case 'tasks':
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <circle cx="12" cy="14" r="7" stroke="#050505" strokeWidth="1.5" />
          <path d="M20 14H32" stroke="#ff4d00" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="40" cy="14" r="7" fill="#FFF4EF" stroke="#ff4d00" strokeWidth="1.5" />
          <path d="M48 14H60" stroke="#050505" strokeWidth="1.5" />
          <circle cx="68" cy="14" r="7" fill="#d9ff63" stroke="#050505" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
          <rect x="4" y="15" width="12" height="9" rx="2" fill="#050505" />
          <rect x="20" y="10" width="12" height="14" rx="2" fill="#ff4d00" />
          <rect x="36" y="5" width="12" height="19" rx="2" fill="#d9ff63" stroke="#050505" strokeWidth="1.2" />
          <path d="M54 19H76" stroke="#050505" strokeWidth="1.5" />
          <rect x="54" y="11" width="16" height="5" rx="2.5" fill="#ff4d00" />
        </svg>
      );
  }
};

const faqs = [
  {
    question: 'Is DevSnapz free for student builders?',
    answer: 'Yes, all of it — no paywall, no gate to publish showcases or apply for roles.',
  },
  {
    question: 'Do I need a finished product before posting?',
    answer:
      'No. Most projects here are early prototypes or campus builds looking for co-builders to fill specific gaps.',
  },
  {
    question: 'How does the skill-gap detection matrix work?',
    answer:
      'Each project compares its required tech stack and open roles against existing maintainer competencies so you can see exactly what is covered and what is missing.',
  },
  {
    question: 'What happens after I apply for an open role?',
    answer:
      'Your pitch lands in the project’s Maintainer Workspace queue, where the project lead can approve your request and mark the role filled.',
  },
];

export default function HomePage({
  projects,
  applications,
  onOpenCreateWizard,
  onOpenAuth,
}: HomePageProps) {
  const [digestEmail, setDigestEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const openRolesCount = projects.reduce(
    (sum, p) => sum + (p.openRoles?.filter((r) => r.status === 'open').length || 0),
    0
  );
  const starterTasksCount = projects.reduce(
    (sum, p) => sum + (p.contributeIssues?.length || 0),
    0
  );
  const pendingAppsCount = applications.filter((a) => a.status === 'pending').length;

  const mappedPillars = [
    {
      num: '01',
      title: 'Project Showcase Gallery',
      desc: 'Publish technical prototypes, architectural summaries, and live demos in a clean directory built for discovery.',
      meta: `${projects.length} showcases live`,
      to: '/explore',
    },
    {
      num: '02',
      title: 'Skill-Gap Detection Matrix',
      desc: 'Automatically surface missing competencies next to what your founding team already covers.',
      meta: `${openRolesCount} open role${openRolesCount === 1 ? '' : 's'}`,
      to: '/explore?filter=Open%20Gaps',
    },
    {
      num: '03',
      title: 'Maintainer Review Queue',
      desc: 'Turn scattered collaborator DMs into structured role requests you can approve or decline in one workspace.',
      meta: `${pendingAppsCount} pending review`,
      to: '/dashboard',
    },
    {
      num: '04',
      title: 'Starter Tasks & Mentorship',
      desc: 'Break big repositories into approachable starter issues and open architecture Q&A threads for new contributors.',
      meta: `${starterTasksCount} starter task${starterTasksCount === 1 ? '' : 's'}`,
      to: '/projects/campus-recycling',
    },
  ];

  const workspaceTools = [
    {
      to: '/explore',
      kind: 'directory',
      label: `${projects.length} showcases`,
      title: 'Project Directory',
      desc: 'Filter student builds by web, AI/ML, tech stack keywords, or teams actively recruiting.',
    },
    {
      to: '/explore?filter=Open%20Gaps',
      kind: 'matrix',
      label: `${openRolesCount} open roles`,
      title: 'Skill-Gap Explorer',
      desc: 'Inspect what skills a team already has and jump directly into roles where you can contribute.',
    },
    {
      to: '/dashboard',
      kind: 'queue',
      label: 'Maintainer queue',
      title: 'Collaborations Workspace',
      desc: 'Review collaborator applications, check applicant competencies, and add teammates cleanly.',
    },
    {
      to: '/profile',
      kind: 'profile',
      label: 'Skill matching',
      title: 'Builder Profile',
      desc: 'Manage your verified skills, view contribution activity, and discover roles matched to your stack.',
    },
    {
      to: '/projects/campus-recycling',
      kind: 'tasks',
      label: `${starterTasksCount} tasks`,
      title: 'Starter Issues & Q&A',
      desc: 'Claim beginner-friendly issues or ask architectural guidance questions before writing code.',
    },
    {
      to: '/projects/openfarm',
      kind: 'milestones',
      label: 'Milestones',
      title: 'Sponsorship & Backing',
      desc: 'Track infrastructure funding goals and sponsor tiers directly inside active student projects.',
    },
  ];

  const featuredShowcases = projects.slice(0, 6);
  const startHereProjects = projects.slice(0, 3);

  const handleDigestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!digestEmail.trim()) return;
    setSubscribed(true);
    setDigestEmail('');
  };

  return (
    <main className="overflow-hidden">
      {/* 1. Blueprint Hero */}
      <Hero onOpenCreateWizard={onOpenCreateWizard} />

      {/* 1.5 Interactive Visual Blueprint Explorer (All 12 SVG Flows) */}
      <section
        id="every-flow"
        className="border-t border-black/10 bg-white/30 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-black/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                System blueprints · SVG visual guide
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-black sm:text-5xl">
                Understand every flow before you ship.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-black/65">
                Inspect twelve interactive SVG diagrams — sequence diagrams, Venn matrices, state machines, RLS vaults, and route topologies — explaining how every DevSnapz workflow runs end to end.
              </p>
            </div>
            <Link
              to="/flows"
              className="group shrink-0 rounded-full bg-black px-5 py-3 text-xs font-semibold text-[#EEE9E3] transition hover:bg-[#ff4d00]"
            >
              Open full SVG Atlas{' '}
              <span className="inline-block transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="mt-10">
            <FlowExplorer
              onOpenCreateWizard={onOpenCreateWizard}
              onOpenAuth={onOpenAuth}
            />
          </div>
        </div>
      </section>

      {/* 2. Dark Architectural Index Band */}
      <section className="bg-black px-5 py-20 text-[#EEE9E3] sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8051]">
              DevSnapz workflow, mapped
            </p>
            <h2 className="max-w-3xl text-balance text-3xl font-medium leading-tight tracking-[-0.045em] sm:text-5xl">
              We skip the scattered group chats. Let&rsquo;s build stronger software teams together.
            </h2>
          </div>

          <div className="mt-16 grid border-t border-white/15 md:grid-cols-2">
            {mappedPillars.map((item) => (
              <Link
                key={item.num}
                to={item.to}
                className="group grid min-h-[15rem] grid-cols-[auto_1fr] gap-x-6 border-b border-white/15 py-8 transition hover:bg-white/[0.04] md:px-7 md:odd:pl-0 md:even:border-l md:even:pl-7"
              >
                <span className="font-mono text-xs text-[#ff8051]">{item.num}</span>
                <div className="flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-2xl font-medium tracking-tight">{item.title}</h3>
                    <span className="text-[#ff8051] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
                      <Arrow />
                    </span>
                  </div>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
                    {item.desc}
                  </p>
                  <span className="mt-auto pt-9 text-xs font-semibold uppercase tracking-wider text-white/75">
                    {item.meta}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-10 max-w-xl text-sm text-white/40">
            Every showcase includes a transparent skill coverage breakdown, open roles, starter tasks, and mentorship Q&amp;A.
          </p>
        </div>
      </section>

      {/* 3. Active Project Showcases (mirrors Company Case Studies grid) */}
      <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-black/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                Active student builds
              </p>
              <h2 className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl">
                Showcases from builders looking to ship together.
              </h2>
            </div>
            <Link
              to="/explore"
              className="group text-sm font-semibold underline decoration-black/25 underline-offset-4 hover:decoration-black"
            >
              See every showcase{' '}
              <span className="inline-block transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="grid gap-5 pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredShowcases.map((project) => {
              const openGaps = project.openRoles?.filter((r) => r.status === 'open').length || 0;
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="group flex min-h-[13rem] flex-col justify-between rounded-4xl border border-black/15 bg-white/60 p-7 transition hover:-translate-y-1 hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                        {project.category || 'Engineering'}
                      </span>
                      {openGaps > 0 && (
                        <span className="rounded-full border border-[#ff4d00]/35 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff4d00]">
                          {openGaps} {openGaps === 1 ? 'gap' : 'gaps'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold tracking-tight text-black">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-black/65">
                      {project.pitch}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 text-[11px] font-semibold text-black/60"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-4 text-xs font-semibold uppercase tracking-wider text-black">
                    <span>Inspect skill gaps</span>
                    <Arrow />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Visual + Why DevSnapz */}
      <section
        id="how-it-works"
        className="border-b border-black/5 bg-white/20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                Why collaborate on DevSnapz
              </span>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-5xl">
                Because a clear skill map beats a hundred cold messages.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-black/65">
                Student projects usually stall not from a lack of ideas, but because teams can&rsquo;t see which skills are missing or who can step in. DevSnapz bridges that gap by mapping known competencies, flagging open roles, and explaining why each match fits.
              </p>
            </div>

            <div className="flex justify-center lg:justify-end">
              <HeroVisual />
            </div>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {[
              [
                'Visual Skill Matrix',
                'See known maintainer competencies beside open skill gaps on every project page at a glance.',
              ],
              [
                'Explainable Matching',
                'Recommendations show both the skills you already match and the growth skills you can learn on the team.',
              ],
              [
                'Always Open',
                'Built openly under MIT for student innovators across campuses, hackathons, and indie labs.',
              ],
            ].map(([title, desc]) => (
              <div key={title} className="border-t border-black/10 pt-6">
                <h4 className="font-semibold text-black">{title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-black/60">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. More than listings - Workspace tools */}
      <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
              More than listings
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-5xl">
              A workspace, not just a project list.
            </h2>
          </div>

          <div className="mt-14 grid gap-5 border-t border-black/15 pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {workspaceTools.map((tool) => (
              <Link
                key={tool.title}
                to={tool.to}
                className="group flex flex-col justify-between rounded-4xl border border-black/15 bg-white/35 p-8 transition hover:-translate-y-1 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#ff4d00]">
                      {tool.label}
                    </p>
                    <WorkspaceMiniGraphic kind={tool.kind} />
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight text-black">
                    {tool.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-black/65">{tool.desc}</p>
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-4 text-xs font-semibold uppercase tracking-wider text-black">
                  <span>Open</span>
                  <Arrow />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why this exists - Dark manifesto band */}
      <section
        id="community"
        className="border-t border-black/10 bg-black px-5 py-20 text-[#EEE9E3] sm:px-8 lg:px-12 lg:py-28"
      >
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8051]">
              Why this exists
            </span>
            <h2 className="mt-4 text-balance text-3xl font-medium leading-tight tracking-[-0.045em] sm:text-5xl">
              Built by student builders, for the teammates we couldn&rsquo;t find.
            </h2>
          </div>
          <div className="flex flex-col gap-5 text-base leading-relaxed text-white/65 sm:text-lg">
            <p>
              Most student projects live inside scattered Discord messages, hackathon forms, or forgotten GitHub repos. Nobody can tell what tech stack is covered, what roles are missing, or where a new contributor can help first.
            </p>
            <p className="text-white/45">
              DevSnapz brings project discovery, explainable skill-gap matching, starter tasks, mentorship discussions, and maintainer approvals into one cohesive workspace — completely free and open source.
            </p>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section
        id="faq"
        className="border-b border-t border-black/10 bg-white/20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
              Before you dive in
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-5xl">
              Questions people usually ask first.
            </h2>
          </div>
          <div className="mt-14 grid gap-x-12 gap-y-10 border-t border-black/15 pt-10 md:grid-cols-2">
            {faqs.map(({ question, answer }) => (
              <div key={question}>
                <h3 className="text-lg font-semibold tracking-tight text-black">{question}</h3>
                <p className="mt-3 text-sm leading-relaxed text-black/60">{answer}</p>
              </div>
            ))}
          </div>
          <p className="mt-14 border-t border-black/15 pt-8 text-sm text-black/55">
            Still have a question?{' '}
            <a
              href="mailto:devsnapz@gmail.com"
              className="font-semibold text-black underline decoration-black/25 underline-offset-4 hover:decoration-black"
            >
              devsnapz@gmail.com
            </a>
          </p>
        </div>
      </section>

      {/* 8. Start here - Signature acid-lime highlight + cream cards */}
      <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-black/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
                Start here
              </p>
              <h2 className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl">
                Three showcases to begin with.
              </h2>
            </div>
            <Link
              to="/explore"
              className="group text-sm font-semibold underline decoration-black/25 underline-offset-4 hover:decoration-black"
            >
              See every showcase{' '}
              <span className="inline-block transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="grid gap-6 pt-8 md:grid-cols-3">
            {startHereProjects.map((project, index) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className={`group flex flex-col justify-between rounded-4xl p-7 transition hover:-translate-y-1 sm:p-10 ${
                  index === 0
                    ? 'bg-[#d9ff63]'
                    : 'border border-black/15 bg-white/35 hover:bg-white'
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      index === 0 ? 'text-black/60' : 'text-[#ff4d00]'
                    }`}
                  >
                    {project.category || 'Engineering'} · @{project.creatorGithub || 'builder'}
                  </p>
                  <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-tight text-black">
                    {project.title}
                  </h3>
                </div>
                <div>
                  <p className="mt-8 text-sm leading-relaxed text-black/65">
                    {project.pitch}
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-4 text-xs font-semibold text-black">
                    <span>Open showcase</span>
                    <Arrow />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Dark Community / Digest CTA */}
      <section className="border-t border-white/10 bg-black px-5 py-20 text-[#EEE9E3] sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8051]">
            Join the community
          </span>
          <h2 className="mt-4 text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Get weekly open roles and student project highlights.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm text-white/60">
            No spam, no fluff. Just curated builds seeking collaborators and open-source starter issues across DevSnapz.
          </p>
          {subscribed ? (
            <div className="mx-auto mt-8 max-w-md rounded-full border border-[#ff8051]/40 bg-white/10 px-6 py-3 text-sm font-semibold text-[#ff8051]">
              You&rsquo;re on the list — welcome to DevSnapz.
            </div>
          ) : (
            <form
              onSubmit={handleDigestSubmit}
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                value={digestEmail}
                onChange={(e) => setDigestEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm text-white placeholder-white/40 transition focus:border-[#ff8051] focus:outline-none"
                required
              />
              <button
                type="submit"
                className="rounded-full bg-[#ff8051] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#ff4d00] hover:text-white"
              >
                Subscribe
              </button>
            </form>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-white/50">
            <button
              type="button"
              onClick={onOpenCreateWizard}
              className="underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white"
            >
              + Publish your project now
            </button>
            <span>·</span>
            <Link
              to="/explore"
              className="underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white"
            >
              Browse {projects.length} active repositories →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
