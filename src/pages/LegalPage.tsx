import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

interface LegalSection {
  number: string;
  heading: string;
  body: string[];
}

interface LegalDocumentConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  sections: LegalSection[];
  siblingRoute: string;
  siblingLabel: string;
}

const LEGAL_DOCS: Record<'terms' | 'privacy', LegalDocumentConfig> = {
  terms: {
    eyebrow: 'Legal · Terms of Service',
    title: 'Terms of Service',
    subtitle:
      'Rules and expectations for publishing showcases, claiming @usernames, and collaborating with fellow builders on Patch Club.',
    effectiveDate: 'December 2026',
    siblingRoute: '/privacy',
    siblingLabel: 'Read Privacy Policy →',
    sections: [
      {
        number: '01',
        heading: 'Platform scope & eligibility',
        body: [
          'Patch Club is a collaborative project directory designed for students, independent builders, and open-source contributors to showcase software builds, surface open skill gaps, and coordinate starter tasks.',
          'You must be legally permitted to create an account under GitHub, GitLab, or Bitbucket terms and maintain accurate ownership of the external repositories you submit.',
        ],
      },
      {
        number: '02',
        heading: 'Git OAuth accounts & @username handles',
        body: [
          'Accounts authenticate via PKCE OAuth through GitHub, GitLab, or Bitbucket. After first sign-in, you may claim a unique @username (3–24 lowercase characters: letters, numbers, hyphens, or underscores).',
          'Handles that impersonate another person, infringe protected trademarks, or attempt to spoof reserved system routes may be reassigned or removed.',
        ],
      },
      {
        number: '03',
        heading: 'Showcases, repositories & content ownership',
        body: [
          'You retain full copyright and licensing ownership of all source code, demos, architectures, and documentation linked from your showcases.',
          'By publishing a showcase on Patch Club, you grant us a non-exclusive license to display your project metadata, stack tags, open roles, and @handle attribution across Patch Club discovery feeds.',
        ],
      },
      {
        number: '04',
        heading: 'Collaboration & acceptable use',
        body: [
          'Do not submit spam collaborator applications, post deceptive repository links, abuse public API endpoints, attempt to bypass Row-Level Security (RLS) boundaries, or harass maintainers and applicants.',
          'Maintainers are responsible for reviewing incoming collaboration pitches and accurately representing open project roles and starter issues.',
        ],
      },
      {
        number: '05',
        heading: 'Service status & warranties',
        body: [
          'Patch Club is currently labeled In Development and provided "as is" and "as available" without warranties of uptime, fitness for a particular purpose, or uninterrupted third-party provider availability.',
          'Open-source source code for the web client is licensed under the MIT License; sponsorship pledges and team collaborations are coordinated directly between participating builders.',
        ],
      },
      {
        number: '06',
        heading: 'Contact & updates',
        body: [
          'We may revise these Terms as Patch Club evolves. Continued use after an update indicates acceptance of the revised Terms.',
          'For takedown requests, abuse reports, or questions about these Terms, contact devsnapz@gmail.com.',
        ],
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal · Privacy Policy',
    title: 'Privacy Policy',
    subtitle:
      'What data Patch Club reads from your Git OAuth login, how contribution graphs work, and how you control visibility.',
    effectiveDate: 'December 2026',
    siblingRoute: '/terms',
    siblingLabel: 'Read Terms of Service →',
    sections: [
      {
        number: '01',
        heading: 'Information collected via Git OAuth',
        body: [
          'When you sign in with GitHub, GitLab, or Bitbucket through Supabase Auth (PKCE OAuth), Patch Club receives basic identity metadata permitted by your login scope: provider user ID, display name, avatar URL, public handle, and email address.',
          'Patch Club does not ask for write permissions to your source repositories, private commits, or OAuth secret tokens in the browser.',
        ],
      },
      {
        number: '02',
        heading: 'Profile, showcase & collaboration data',
        body: [
          'We store the profile details you explicitly enter or save—such as your @username, institution, department/track, location, bio, portfolio URL, verified competencies, published showcases, open role applications, guidance questions, and starter-task claims.',
          'Non-sensitive UI preferences (such as onboarding dismissal state and contribution graph visibility preferences) may also be cached locally in browser localStorage for responsive offline fallback.',
        ],
      },
      {
        number: '03',
        heading: 'GitHub & GitLab contribution graphs',
        body: [
          'If you sign in with GitHub or GitLab (or explicitly connect a GitHub or GitLab username on your Profile page), Patch Club fetches public annual contribution counts from GitHub/GitLab endpoints—via our Vercel /api/gitlab-calendar read-only proxy or public REST APIs—solely to render your activity grid.',
          'You control visibility at any time using the "Don\'t show GitHub" and "Don\'t show GitLab" buttons right on your Builder Profile.',
        ],
      },
      {
        number: '04',
        heading: 'Infrastructure, storage & Row-Level Security',
        body: [
          'Application data is persisted in PostgreSQL via Supabase using Row-Level Security (RLS) policies scoped to authenticated user IDs, ensuring only authenticated owners can insert or edit their own profile and showcase records.',
          'The frontend and edge API route are hosted on Vercel. We do not sell personal information or run third-party advertising trackers.',
          'If AI skill-gap analysis is enabled, the project description and technology stack you submit for analysis are sent to Groq to generate role suggestions.',
          'When monitoring is enabled, Sentry receives technical browser error reports, sampled performance timings, and structured diagnostic logs to help us diagnose failures. Reports are configured to omit request details, user identity, and browsing breadcrumbs.',
        ],
      },
      {
        number: '05',
        heading: 'Your choices & data deletion',
        body: [
          'You can edit your @username, profile bio, linked GitHub/GitLab handles, and contribution visibility directly inside your Profile page, or sign out anytime to clear your local browser session.',
          'To request permanent deletion of your profile and associated database rows, email devsnapz@gmail.com from your registered account address.',
        ],
      },
    ],
  },
};

export default function LegalPage({ doc }: { doc: 'terms' | 'privacy' }) {
  const content = LEGAL_DOCS[doc];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [doc]);

  return (
    <main className="min-h-screen px-5 pb-24 pt-36 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="border-b border-black/15 pb-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4d00]">
            {content.eyebrow}
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-black sm:text-6xl">
            {content.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/65">
            {content.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/70 px-3.5 py-1.5 font-mono text-[11px] font-medium text-black/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d00]" />
              Effective {content.effectiveDate}
            </span>
            <Link
              to={content.siblingRoute}
              className="rounded-full border border-black/15 bg-white/75 px-4 py-1.5 font-mono text-[11px] font-semibold text-black transition hover:border-black hover:bg-black hover:text-[#EEE9E3]"
            >
              {content.siblingLabel}
            </Link>
          </div>
        </div>

        {/* Numbered Legal Sections */}
        <div className="mt-10 space-y-5">
          {content.sections.map((section) => (
            <section
              key={section.number}
              className="rounded-[1.75rem] border border-black/12 bg-white/65 p-6 sm:p-8"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-[#ff4d00]">{section.number}</span>
                <h2 className="text-lg font-semibold tracking-tight text-black sm:text-xl">
                  {section.heading}
                </h2>
              </div>
              <div className="mt-3 space-y-3 pl-0 sm:pl-7">
                {section.body.map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-black/70">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer Contact Bar */}
        <div className="mt-10 flex flex-col justify-between gap-4 rounded-[1.75rem] border border-black/15 bg-black p-6 text-[#EEE9E3] sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff4d00]">
              Contact Patch Club
            </p>
            <p className="mt-1 text-sm text-white/80">
              Questions or deletion requests? Email{' '}
              <a
                href="mailto:devsnapz@gmail.com"
                className="font-semibold text-[#d9ff63] underline underline-offset-4 hover:text-white"
              >
                Email Patch Club
              </a>
              .
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#EEE9E3] px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-[#ff4d00] hover:text-white"
          >
            Back to showcases →
          </Link>
        </div>
      </div>
    </main>
  );
}
