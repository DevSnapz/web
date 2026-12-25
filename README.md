# Patch Club — Project Collaboration Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build: Vite](https://img.shields.io/badge/Built%20with-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Stack: React + TypeScript](https://img.shields.io/badge/Stack-React%20%7C%20TypeScript-blue?logo=react&logoColor=white)](https://reactjs.org/)
[![Styling: Tailwind CSS](https://img.shields.io/badge/CSS-Tailwind%20CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> Discover projects, find collaborators, and connect the skills and resources needed to bring ideas to life.

---

## About Patch Club

Patch Club is a platform for people building technical projects. It brings project discovery, collaboration, and learning resources together in one place, helping project owners find contributors and helping developers find projects that match their interests and skills.

Projects often rely on scattered posts, chat groups, and forums to find help. Patch Club provides a shared space to showcase work, describe what support is needed, and make it easier for people to connect around meaningful projects.

---

## Features

1. **Project Showcase Gallery:** Discover projects, filter by technology tags, and search by the kind of help needed (*Sponsors*, *Collaborators*, *Mentoring*, *Contributors*).
2. **AI-Assisted Skill-Gap Analysis:** Analyze project descriptions to identify required competencies and highlight skills that may be missing from a project team.
3. **Explainable Collaborator Matching:** Find developers whose skills and interests fit a project, with clear explanations of why they may be a good match.
4. **Interactive Project Hub & Role Applications:** Explore project details, open roles, mentorship Q&A threads, sponsorship tiers, and beginner-friendly issues.
5. **Project Management Dashboard:** Give project owners a workspace to review collaborator applications, answer questions, and track project status.
6. **Dark & Light Mode:** Switch between themes with a theme-aware interface built with CSS variables and Tailwind CSS.

---

## Technology

| Component | Technology | Notes |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite | Component-driven single-page application |
| **Styling** | Tailwind CSS 3.4, CSS Variables | Responsive, theme-aware interface |
| **Hosting** | Vercel | Vite SPA hosting with `vercel.json` rewrites |
| **Backend & Database** | Supabase, PostgreSQL | Database and backend services |
| **Skill matching** | Normalized skill comparison | Explainable role and peer recommendations |
| **AI Requirement Inference** | Groq Cloud API (`openai/gpt-oss-20b`) | Automated skill extraction |
| **Search Fallback** | Local keyword and technology filtering | Works with local demo data |
| **Testing** | Vitest, Playwright | Unit, database and browser workflow tests |

---

## Project Structure

```
web/
├── docs/                     # Project documentation
├── public/                   # Static public assets
├── src/
│   ├── components/           # UI components and platform modules
│   ├── data/                 # Seed data and mock fixtures
│   ├── hooks/                # Custom React hooks
│   ├── types/                # TypeScript domain models and interfaces
│   ├── App.tsx               # Root application coordinator
│   ├── index.css             # Theme variables and base Tailwind styles
│   └── main.tsx              # React DOM entry point
├── CONTRIBUTING.md           # Contribution guide
├── LICENSE                   # MIT License
├── package.json              # Dependencies and npm scripts
├── tailwind.config.cjs       # Tailwind CSS configuration
├── tsconfig.json             # TypeScript compiler settings
└── vite.config.ts            # Vite bundler configuration
```

---

## Getting Started

### Prerequisites

- Node.js 22.12+ (Node 24 recommended) and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/PatchClubdot/web.git
cd web
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:3000`).

### 4. Build for production

```bash
npm run build
```

The production build is saved to the `dist/` directory.

---

## Configuration

Without Supabase credentials, the app runs in local demo mode. You can publish projects, edit the demo profile, submit and review requests, claim tasks, ask questions, and record sponsorship pledges. Changes are saved in the current browser.

For a shared deployment:

1. Create a Supabase project and execute [supabase/schema.sql](supabase/schema.sql) in its SQL editor. Run the current schema on existing installations too, to install the transactional publish, application review, and task claim functions.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key.
3. Configure GitHub, GitLab and/or Bitbucket OAuth providers in Supabase Auth. Add the local and deployed site URLs to Auth redirect settings.
4. For Vercel, set the same Supabase environment variables in the project settings. Vercel serves the SPA and the `api/` functions using the included configuration.
5. Optionally set `GROQ_API_KEY` and `GROQ_MODEL` in Vercel's server environment for AI-assisted skill suggestions. The key must not use a `VITE_` prefix. If AI is unavailable, the app generates suggestions from project requirements using its built-in rules.
6. Set `VITE_SENTRY_DSN` to the public DSN of a Sentry React project and `VITE_SENTRY_ENVIRONMENT` to `production` in Vercel. API errors are also logged to Vercel's runtime logs. See [production setup](docs/production.md) for deployment, monitoring and account verification.

Seed showcases are illustrative. Signed-in users can publish their own projects, apply to other builder-owned showcases, review requests for their projects, and share public profile links. Funding records represent pledges. Payment checkout and fund transfers are outside this MVP.

## Verification

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:production
```

The browser suite uses a locally installed Chrome by default and runs with Supabase credentials disabled. To use the installed Microsoft Edge browser, set `PLAYWRIGHT_CHANNEL=msedge`. The database tests install the Supabase schema in embedded PostgreSQL and verify rollback, ownership and task transitions. Browser tests exercise project publishing, persistence, discovery, applications, reviews, and task management.

## Development Roadmap

- [x] Project discovery, category filters, and shareable project and builder profile links
- [x] OAuth integration and persistent projects and collaboration data
- [x] Skill-gap suggestions, explainable role matching, and profile-based peer discovery
- [x] Local and transactional collaboration workflows
- [x] Automated unit and browser workflow tests
- [x] CI validation workflow and production smoke checks
- [ ] Configure and validate OAuth providers and production database in the deployed environment
- [ ] Semantic vector search, direct messaging, and sponsorship checkout

---

## Contributing

Contributions are welcome from developers of all experience levels. Please see [CONTRIBUTING.md](CONTRIBUTING.md) for information about setting up the project, coding standards, and submitting changes.

---

## License

This project is licensed under the [MIT License](LICENSE) — free to use, modify, and distribute.
