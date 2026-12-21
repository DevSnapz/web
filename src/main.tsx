import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()
if (import.meta.env.PROD && dsn) {
  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || 'production',
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      stackFrameVariables: false,
    },
    beforeBreadcrumb: () => null,
    beforeSend(event) {
      // OAuth callback URLs can contain short-lived codes. Keep stack traces,
      // but omit request details and user-provided context from error reports.
      delete event.request
      delete event.user
      delete event.extra
      delete event.breadcrumbs
      return event
    },
  })
}

const container = document.getElementById('root')!
createRoot(container).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary fallback={
      <main className="mx-auto max-w-xl p-12 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="my-4">Reload DevSnapz to try again.</p>
        <button className="rounded-full bg-black px-6 py-3 text-white" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    }>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Sentry.ErrorBoundary>
  </React.StrictMode>
)
