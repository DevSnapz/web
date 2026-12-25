export type FlowCategory =
  | 'Overview & Routes'
  | 'Discovery & Matching'
  | 'Collaboration & Delivery'
  | 'Auth & Architecture';

export interface FlowStepNote {
  label: string;
  detail: string;
}

export interface FlowBlueprint {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  diagramType: string;
  category: FlowCategory;
  tagline: string;
  description: string;
  svgPath: string;
  stripPath?: string;
  steps: FlowStepNote[];
  involvedFiles: string[];
  tables: string[];
  tryLabel: string;
  tryRoute?: string;
  tryAction?: 'create' | 'auth';
}

export const FLOW_CATEGORIES: Array<'All' | FlowCategory> = [
  'All',
  'Overview & Routes',
  'Discovery & Matching',
  'Collaboration & Delivery',
  'Auth & Architecture',
];

export const flowBlueprints: FlowBlueprint[] = [
  {
    id: 'platform-overview',
    number: '00',
    title: 'End-to-End Platform Pipeline',
    shortTitle: 'Platform Overview',
    diagramType: '4-Stage Pipeline',
    category: 'Overview & Routes',
    tagline: 'Showcase projects, spot skill gaps, match co-builders, and ship together.',
    description:
      'The complete Patch Club lifecycle: publish a technical showcase with stack tags and links, compute coverage against open roles, review incoming role pitches via Git OAuth, and coordinate starter tasks and guidance threads.',
    svgPath: '/overview.svg',
    steps: [
      {
        label: '01 · Showcase',
        detail: 'Publish build summary, stack chips, GitHub & live URLs, and open roles.',
      },
      {
        label: '02 · Skill Matrix',
        detail: 'Compare verified team skills against open role needs to calculate coverage %.',
      },
      {
        label: '03 · Collaborate',
        detail: 'Builders authenticate via Git OAuth and apply to matching skill gaps.',
      },
      {
        label: '04 · Ship Together',
        detail: 'Claim starter issues, ask Q&A, and sync state to PostgreSQL RLS.',
      },
    ],
    involvedFiles: ['src/App.tsx', 'src/pages/HomePage.tsx', 'src/pages/ProjectDetailPage.tsx'],
    tables: ['projects', 'open_roles', 'collaborator_applications', 'contribute_issues'],
    tryLabel: 'Explore live showcases',
    tryRoute: '/explore',
  },
  {
    id: 'git-oauth-identity',
    number: '01',
    title: 'Git OAuth & Identity Sequence',
    shortTitle: 'Git OAuth & Sync',
    diagramType: 'Sequence Diagram',
    category: 'Auth & Architecture',
    tagline: 'PKCE GitHub, GitLab, and Bitbucket login with @username onboarding and RLS sync.',
    description:
      'Protected mutations check if Supabase is configured and a user session exists. Signing in runs a PKCE OAuth handshake, triggers handle_new_user() in Postgres (username_set = false), opens UsernameOnboardingDrawer to claim a unique @username, or falls back seamlessly to localStorage when unconfigured.',
    svgPath: '/flows/01-git-oauth-identity.svg',
    stripPath: '/flows/strips/strip-oauth.svg',
    steps: [
      {
        label: '1 · Action Gate',
        detail: 'Publish, apply, star, claim, or sponsor prompts AuthModal when signed out in cloud mode.',
      },
      {
        label: '2 · PKCE + Trigger',
        detail: 'signInWithGitProvider finishes PKCE exchange and handle_new_user() seeds public.profiles.',
      },
      {
        label: '3 · Claim @username',
        detail: 'UsernameOnboardingDrawer checks availability via checkHandleAvailability() and sets username_set = true.',
      },
      {
        label: '4 · Session or Fallback',
        detail: 'Hydrates Nav & Profile under RLS, editable anytime in Profile, or runs offline demo via localStorage.',
      },
    ],
    involvedFiles: [
      'src/components/AuthModal.tsx',
      'src/components/UsernameOnboardingDrawer.tsx',
      'src/lib/db.ts',
      'supabase/schema.sql',
    ],
    tables: ['auth.users', 'public.profiles'],
    tryLabel: 'Open Git sign-in dialog',
    tryAction: 'auth',
  },
  {
    id: 'project-publish-wizard',
    number: '02',
    title: 'Publish Wizard & Multi-Table Fan-Out',
    shortTitle: 'Publish Showcase',
    diagramType: 'Exploded Stack + Fan-Out',
    category: 'Collaboration & Delivery',
    tagline: 'Turn a project idea, open roles, and starter tasks into a live hub in one submit.',
    description:
      'CreateProjectWizard gathers project metadata, auto-generates a URL-safe slug, collects open roles and starter issues, and dispatches atomic inserts across four relational tables before navigating straight to /projects/:id.',
    svgPath: '/flows/02-project-publish-wizard.svg',
    stripPath: '/flows/strips/strip-publish.svg',
    steps: [
      {
        label: 'Layer 1 · Metadata',
        detail: 'Title, one-sentence pitch, context, stack tags, GitHub repo, and live demo URL.',
      },
      {
        label: 'Layer 2 · Open Roles',
        detail: 'Define missing collaborator roles and skillsNeeded arrays to feed the Skill Matrix.',
      },
      {
        label: 'Layer 3 · Tasks & Tiers',
        detail: 'Attach beginner starter issues and default $5 / $25 sponsorship tiers.',
      },
      {
        label: 'Route · /projects/:id',
        detail: 'Inserts across 4 tables (or localStorage) and redirects directly to the live hub.',
      },
    ],
    involvedFiles: ['src/components/CreateProjectWizard.tsx', 'src/App.tsx', 'src/lib/db.ts'],
    tables: ['projects', 'open_roles', 'contribute_issues', 'sponsorship_tiers'],
    tryLabel: 'Launch publish wizard',
    tryAction: 'create',
  },
  {
    id: 'discovery-search-filtering',
    number: '03',
    title: 'Discovery Sieve & Optimistic Stars',
    shortTitle: 'Directory & Search',
    diagramType: 'Filter Sieve + Circuit',
    category: 'Discovery & Matching',
    tagline: 'Shareable URL search parameters, multi-field skill filtering, and instant star sync.',
    description:
      'ShowcaseFeed binds search input and category pills (All, Web, AI / ML, Open Gaps) to URL searchParams, evaluates matches across titles, pitches, stacks, and open role skills, and toggles project_stars optimistically.',
    svgPath: '/flows/03-discovery-search-filtering.svg',
    stripPath: '/flows/strips/strip-discovery.svg',
    steps: [
      {
        label: 'URL Sync',
        detail: 'Query ?q= and ?filter= stay synced with React Router searchParams for shareable links.',
      },
      {
        label: 'Multi-Field Sieve',
        detail: 'Matches search text across title, pitch, description, techStack, and openRoles skills.',
      },
      {
        label: 'Track Predicates',
        detail: 'Filters cleanly by Web stack, AI/ML frameworks, or projects with open roles.',
      },
      {
        label: 'Optimistic Star',
        detail: 'Clicking ☆ immediately flips count while toggling composite PK (project_id, user_id).',
      },
    ],
    involvedFiles: ['src/pages/ExplorePage.tsx', 'src/components/ShowcaseFeed.tsx', 'src/lib/db.ts'],
    tables: ['projects', 'open_roles', 'project_stars'],
    tryLabel: 'Open project directory',
    tryRoute: '/explore?filter=Open%20Gaps',
  },
  {
    id: 'skill-gap-matrix',
    number: '04',
    title: 'Skill-Gap Detection Set Algebra',
    shortTitle: 'Skill-Gap Matrix',
    diagramType: 'Venn Set Algebra',
    category: 'Discovery & Matching',
    tagline: 'Partition project stack vs. open role requirements into transparent coverage metrics.',
    description:
      'ProjectDetailPage extracts unique skillsNeeded across open roles, subtracts them from the project techStack to isolate verified team competencies, computes the coverage percentage bar, and renders an interactive chip inspector.',
    svgPath: '/flows/04-skill-gap-matrix.svg',
    stripPath: '/flows/strips/strip-matrix.svg',
    steps: [
      {
        label: 'Collect Gaps',
        detail: 'Deduplicates skillsNeeded from every role where status === "open".',
      },
      {
        label: 'Set Difference',
        detail: 'Filters techStack items not listed in allGapSkills into knownSkills.',
      },
      {
        label: 'Coverage Ratio',
        detail: 'Computes round(known / (known + gaps) * 100) for the dual-segment bar.',
      },
      {
        label: 'Chip Inspector',
        detail: 'Clicking any chip explains either maintainer coverage or the exact open role needing it.',
      },
    ],
    involvedFiles: ['src/pages/ProjectDetailPage.tsx'],
    tables: ['projects', 'open_roles'],
    tryLabel: 'Inspect StudyMate AI matrix',
    tryRoute: '/projects/studymate-ai',
  },
  {
    id: 'collaborator-application-queue',
    number: '05',
    title: 'Two-Sided Role Application Swimlane',
    shortTitle: 'Application Queue',
    diagramType: 'Dual Swimlane + RLS Vault',
    category: 'Collaboration & Delivery',
    tagline: 'Private contributor pitches flow through RLS into the maintainer review queue and fill roles.',
    description:
      'Applicants submit pitches inline on a project hub. Applications stay strictly private under RLS to the applicant and project owner, trigger a live badge in Nav, and cascade upon approval to mark the target open role filled.',
    svgPath: '/flows/05-collaborator-application-queue.svg',
    stripPath: '/flows/strips/strip-queue.svg',
    steps: [
      {
        label: 'Submit Pitch',
        detail: 'Contributor picks an open role; form pre-fills required skills and @handle.',
      },
      {
        label: 'RLS Privacy Wall',
        detail: 'collaborator_applications denies anon reads; only applicant_id & owner_id can view.',
      },
      {
        label: 'Maintainer Review',
        detail: 'Owner sees pending badge in Nav and opens CreatorDashboard to approve or decline.',
      },
      {
        label: 'Cascade to Role',
        detail: 'Approving updates application status and marks open_roles.status = "filled".',
      },
    ],
    involvedFiles: [
      'src/pages/ProjectDetailPage.tsx',
      'src/components/CreatorDashboard.tsx',
      'src/lib/db.ts',
    ],
    tables: ['collaborator_applications', 'open_roles'],
    tryLabel: 'Open maintainer workspace',
    tryRoute: '/dashboard',
  },
  {
    id: 'explainable-matching-peers',
    number: '06',
    title: 'Explainable Match Constellation',
    shortTitle: 'Explainable Matching',
    diagramType: 'Bipartite Constellation',
    category: 'Discovery & Matching',
    tagline: 'Match builder competencies against open roles with transparent matched vs. growth skills.',
    description:
      'Instead of opaque percentage scores, ProfilePage intersects your verified skills with every open role across other builds—showing exact Matching Skills you already bring alongside Growth Skills you can learn on the team.',
    svgPath: '/flows/06-explainable-matching-peers.svg',
    stripPath: '/flows/strips/strip-matching.svg',
    steps: [
      {
        label: 'Builder Stack',
        detail: 'Editable verified skills[], learningInterests[], and availability on ProfilePage.',
      },
      {
        label: 'Skill Intersection',
        detail: 'Partitions each open role into matchingSkills (overlap) and growthSkills (to learn).',
      },
      {
        label: 'Transparent Cards',
        detail: 'Sorts by matched count and ratio, rendering lime ✓ badges beside orange Learn tags.',
      },
      {
        label: 'Complementary Peers',
        detail: 'Surfaces builders with complementary IoT, Vision ML, and Rust/WASM stacks.',
      },
    ],
    involvedFiles: ['src/pages/ProfilePage.tsx'],
    tables: ['public.profiles', 'public.open_roles'],
    tryLabel: 'Inspect profile matches',
    tryRoute: '/profile',
  },
  {
    id: 'starter-tasks-lifecycle',
    number: '07',
    title: 'Starter Issues State Machine (FSM)',
    shortTitle: 'Starter Tasks FSM',
    diagramType: 'Finite State Machine',
    category: 'Collaboration & Delivery',
    tagline: 'Three-state issue lifecycle with database-level race protection on claiming.',
    description:
      'Maintainers scope beginner-friendly tasks in contribute_issues. Contributors claim open tasks under an atomic RLS guard ensuring only status="open" rows can be claimed, then maintainers transition completed PRs to merged.',
    svgPath: '/flows/07-starter-tasks-lifecycle.svg',
    stripPath: '/flows/strips/strip-tasks.svg',
    steps: [
      {
        label: 'State 01 · Open',
        detail: 'Scoped easy/medium/hard task tagged "good first issue" with claimed_by = null.',
      },
      {
        label: 'Claim Guard',
        detail: 'issues_claim_contributor RLS checks USING (status="open") before setting claimed_by.',
      },
      {
        label: 'State 02 · Claimed',
        detail: 'Task locks to the claiming builder while they implement and open a GitHub PR.',
      },
      {
        label: 'State 03 · Merged',
        detail: 'Owner calls closeIssueInDb() to flip the badge to acid-lime ✓ merged.',
      },
    ],
    involvedFiles: ['src/pages/ProjectDetailPage.tsx', 'src/lib/db.ts', 'supabase/schema.sql'],
    tables: ['public.contribute_issues'],
    tryLabel: 'Try claiming a starter task',
    tryRoute: '/projects/campus-recycling',
  },
  {
    id: 'guidance-qa-loop',
    number: '08',
    title: 'Guidance Thread Tree & Knowledge Base',
    shortTitle: 'Guidance Q&A',
    diagramType: 'Branching Thread Tree',
    category: 'Collaboration & Delivery',
    tagline: 'Turn architectural onboarding questions into permanent, maintainer-verified project docs.',
    description:
      'Contributors post architecture questions on a showcase hub. Both peers and owners reply in chronological order, and replies authored by the project owner automatically earn an acid-lime Maintainer verification badge.',
    svgPath: '/flows/08-guidance-qa-loop.svg',
    stripPath: '/flows/strips/strip-guidance.svg',
    steps: [
      {
        label: 'Post Question',
        detail: 'addGuidanceTopicInDb inserts a persistent topic directly inside /projects/:id.',
      },
      {
        label: 'Threaded Replies',
        detail: 'Peers share engineering answers sorted chronologically beneath the question stem.',
      },
      {
        label: 'Owner Verification',
        detail: 'Checking project.ownerId === authUser.id stamps is_creator = true (Maintainer pill).',
      },
      {
        label: 'Living Docs',
        detail: 'Prevents design decisions from disappearing into ephemeral group chat scrollback.',
      },
    ],
    involvedFiles: ['src/pages/ProjectDetailPage.tsx', 'src/App.tsx', 'src/lib/db.ts'],
    tables: ['public.guidance_topics', 'public.guidance_replies'],
    tryLabel: 'Open Q&A on Campus Recycling',
    tryRoute: '/projects/campus-recycling',
  },
  {
    id: 'sponsorship-milestones',
    number: '09',
    title: 'Milestones & Sponsorship Backing',
    shortTitle: 'Milestones & Backing',
    diagramType: 'Thermometer + Ledger',
    category: 'Collaboration & Delivery',
    tagline: 'Back student infrastructure milestones through preset tiers or custom pledges.',
    description:
      'Projects define infrastructure funding goals and sponsorship tiers. Backers pick a tier or enter a custom USD amount with a support note, writing to public.sponsors and dynamically advancing the project funding gauge.',
    svgPath: '/flows/09-sponsorship-milestones.svg',
    stripPath: '/flows/strips/strip-milestones.svg',
    steps: [
      {
        label: 'Tier Staircase',
        detail: 'Select preset sponsorship_tiers ($15, $50) or enter any custom USD amount.',
      },
      {
        label: 'Ledger Insert',
        detail: 'sponsorProjectInDb writes backer name, Dicebear avatar, amount, and note.',
      },
      {
        label: 'Dynamic Sum',
        detail: 'mapProjectRow adds sum(sponsors.amount) onto base funding_raised.',
      },
      {
        label: 'Progress & Roll',
        detail: 'Updates the visual milestone progress bar and Recent Sponsors ledger.',
      },
    ],
    involvedFiles: ['src/pages/ProjectDetailPage.tsx', 'src/lib/db.ts', 'supabase/schema.sql'],
    tables: ['public.sponsorship_tiers', 'public.sponsors'],
    tryLabel: 'View OpenFarm milestones',
    tryRoute: '/projects/openfarm',
  },
  {
    id: 'supabase-rls-fallback',
    number: '10',
    title: 'Dual-Mode Persistence & 10-Table RLS',
    shortTitle: 'Supabase & Fallback',
    diagramType: 'ER Cluster + Fallback',
    category: 'Auth & Architecture',
    tagline: 'Full 10-table PostgreSQL RLS security in cloud mode, automatic localStorage parity offline.',
    description:
      'At runtime, isSupabaseConfigured validates environment keys. Cloud mode enforces least-privilege grants across 10 normalized tables; offline mode falls back seamlessly to localStorage with rich seeded showcases.',
    svgPath: '/flows/10-supabase-rls-fallback.svg',
    steps: [
      {
        label: 'Env Guard',
        detail: 'Rejects empty or placeholder URL/key values to decide Cloud vs. Local mode.',
      },
      {
        label: '10-Table ER',
        detail: 'Normalized Postgres 17 schema anchored on profiles and projects with FK cascades.',
      },
      {
        label: 'Least Privilege',
        detail: 'anon reads public tables only; private applications restricted to participants.',
      },
      {
        label: 'Offline Parity',
        detail: 'localStorage keys persist projects, applications, and profiles with zero setup.',
      },
    ],
    involvedFiles: ['src/App.tsx', 'src/lib/supabase.ts', 'src/lib/db.ts', 'supabase/schema.sql'],
    tables: ['All 10 public tables', 'localStorage fallback'],
    tryLabel: 'Test live persistence in Explore',
    tryRoute: '/explore',
  },
  {
    id: 'navigation-sitemap-flow',
    number: '11',
    title: 'App Route & Workspace Topology',
    shortTitle: 'App Sitemap',
    diagramType: 'SPA Route Topology',
    category: 'Overview & Routes',
    tagline: 'Six bookmarkable routes, persistent navigation chrome, and two global action modals.',
    description:
      'React Router v6 powers clean, bookmarkable routes across Home (/), Directory (/explore), Project Hub (/projects/:id), Maintainer Workspace (/dashboard), Builder Profile (/profile), and Flow Blueprints (/flows), wrapped in global Nav, Modals, and contextual Footer.',
    svgPath: '/flows/11-navigation-sitemap-flow.svg',
    steps: [
      {
        label: 'Persistent Nav',
        detail: 'Kinetic signature-to-wordmark brand, mega menus, live notification pill, and auth status.',
      },
      {
        label: '6 Core Routes',
        detail: 'Home, Explore, ProjectDetail, Dashboard, Profile, and Visual Flows Atlas.',
      },
      {
        label: '2 Global Modals',
        detail: 'AuthModal and CreateProjectWizard trigger cleanly from any route.',
      },
      {
        label: 'Contextual Footer',
        detail: 'Switches between dark HomeDarkFooter on "/" and editorial cream SiteFooter elsewhere.',
      },
    ],
    involvedFiles: ['src/App.tsx', 'src/components/Nav.tsx', 'src/components/Footer.tsx'],
    tables: ['React Router v6 routes'],
    tryLabel: 'Back to Home landing',
    tryRoute: '/',
  },
];

export function getFlowById(id: string): FlowBlueprint | undefined {
  return flowBlueprints.find((f) => f.id === id);
}
