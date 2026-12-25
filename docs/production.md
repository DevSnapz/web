# Production setup and verification

## Supabase

Apply [`supabase/schema.sql`](../supabase/schema.sql) in the project's SQL Editor. The schema can be reapplied and includes profile onboarding, row-level security, transactional project publication, application review and task claiming. Back up existing production data before schema changes.

In Authentication, check GitHub, GitLab and Bitbucket are enabled and their OAuth applications use the project's `/auth/v1/callback` URL. Set the application's production URL as the Site URL and allow the actual local and production redirect paths, including project and profile pages used to start sign-in. Use explicit trusted domains. [Supabase redirect URL documentation](https://supabase.com/docs/guides/auth/redirect-urls)

With the project URL and publishable key in `.env.local`, run `npm run test:production`. The read-only checks verify the API schema, inaccessible anonymous applications, restricted RPCs, and all three OAuth authorization redirects. The database suite (`npm test`) also applies the schema twice to embedded PostgreSQL and exercises three distinct authenticated identities.

## Vercel environment

The production Vercel project needs the following environment variables. Set them for Preview as well when using a separate test backend.

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase public client key |
| `GROQ_API_KEY` | Server-only Groq credential |
| `GROQ_MODEL` | Optional model override, defaults to `openai/gpt-oss-20b` |
| `VITE_SENTRY_DSN` | Public Sentry React DSN |
| `VITE_SENTRY_ENVIRONMENT` | `production` or `preview` |
| `SENTRY_AUTH_TOKEN` | Build-only Sentry organization token with `org:ci` scope |

Redeploy after changing environment variables. Set `PRODUCTION_URL` in the shell to the production origin and run `npm run test:production` again to check SPA routing and the AI endpoint. A `401` from the unauthenticated AI probe confirms the endpoint requires sign-in and has its required environment variables. A `503` means the configuration is incomplete. [Groq model documentation](https://console.groq.com/docs/models)

## CI/CD

The [GitHub Actions workflow](../.github/workflows/ci.yml) runs type checking, unit and schema tests, the Vite build, and Playwright Chromium tests on pull requests and pushes to `main`. Require the `verify` job on the default branch in GitHub branch protection.

If using GitHub Actions for production deployments, configure the repository's `production` environment:

- Secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`.
- Repository variable `VERCEL_DEPLOY_ENABLED=true` and production environment variable `PRODUCTION_URL` pointing at the public site.

The deployment job runs only after verification has succeeded on `main`. It pulls the production configuration, creates the Vercel build, deploys it, and runs the smoke checks with the pulled configuration. Disable competing automatic Vercel Git production deployments when switching to the Actions deploy job. Until the deployment flag is enabled, the workflow runs CI only and existing Vercel Git deployments continue as configured. [Vercel CLI deployment documentation](https://vercel.com/docs/cli/deploying-from-cli)

## Error monitoring

Create a React project in Sentry, configure its DSN in Vercel, and enable issue alert notifications for the appropriate maintainer. The frontend captures unhandled browser errors, technical diagnostic logs and React Router performance traces. Development traces are sampled at 100% and production traces at 10%. Request and user details are excluded, and the browser traces only same-origin API requests. In Vercel's runtime logs, filter for `skill-analysis` and `gitlab-calendar` to locate structured API failure events. Configure notifications from Vercel's observability tools if available on the project's plan. [Sentry React documentation](https://docs.sentry.io/platforms/javascript/guides/react/)

The Vite Sentry plugin uploads hidden JavaScript source maps to the `devsnapz/devsnapz-web` project when `SENTRY_AUTH_TOKEN` is present during the build. It removes the maps from the public build output. Builds without the token continue normally. [Sentry Vite source maps documentation](https://docs.sentry.io/platforms/javascript/guides/react/sourcemaps/uploading/vite/)

In an isolated preview deployment, trigger a deliberate render error and verify that the Sentry issue appears with the correct environment. Use an invalid test model configuration to verify that the AI route records an upstream failure and presents rule-based suggestions. Restore the valid configuration afterward.

## Real-account acceptance checks

Use test accounts and a unique test project. Git providers that share the same confirmed email may resolve to one Supabase user, so confirm that the owner and contributor have distinct Patch Club user IDs or profiles.

1. Open the production site in separate browser profiles. Test GitHub, GitLab and Bitbucket logins individually, including authorization, callback, onboarding, reload and sign-out.
2. As the owner, publish the test project with an open role, starter task and sponsorship tier. Analyze a description containing a database or frontend requirement. Verify the wizard reports AI-generated suggestions from Groq.
3. As the contributor, find the project in Explore, apply for the role, claim the starter task, post guidance and leave a test pledge.
4. As the owner, refresh the dashboard, approve the application, reply to guidance and mark the task merged. Verify the published project shows the changes.
5. As the contributor, reload and check the application status, owner reply and task state. With a third account or signed-out browser, verify private application details cannot be read and creator controls are unavailable.

Record provider, account role, deployment URL and result for each check. Do not record access tokens, API keys or application contact details.
