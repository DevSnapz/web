import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, createRoutesFromChildren, matchRoutes, useLocation, useNavigationType } from 'react-router-dom'
import App from './App'
import './index.css'
import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()
if (dsn) {
  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || (import.meta.env.PROD ? 'production' : 'development'),
    integrations: [Sentry.reactRouterBrowserTracingIntegration({
      useEffect: React.useEffect,
      useLocation,
      useNavigationType,
      createRoutesFromChildren,
      matchRoutes,
      shouldCreateSpanForRequest(url) {
        const request = new URL(url, window.location.origin)
        return request.origin === window.location.origin && request.pathname.startsWith('/api/')
      },
      ignoreResourceSpans: ['resource.img', 'resource.other'],
    })],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1,
    tracePropagationTargets: [/^\/api\//],
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 0,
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
    beforeSendSpan(span) {
      span.name = span.name
        .replace(/[?#].*$/, '')
        .replace(/\/projects\/[^/\s]+/g, '/projects/:id')
        .replace(/\/builders\/[^/\s]+/g, '/builders/:handle')
      for (const key of Object.keys(span.attributes)) {
        if (/url|referrer|user|cookie|header|body|query/i.test(key)) delete span.attributes[key]
      }
      return span
    },
    beforeSendLog(log) {
      const operation = log.attributes?.operation
      log.attributes = typeof operation === 'string' ? { operation } : {}
      return log
    },
  })
}

const container = document.getElementById('root')!
createRoot(container).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary fallback={
      <main className="mx-auto max-w-xl p-12 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="my-4">Reload Patch Club to try again.</p>
        <button className="rounded-full bg-black px-6 py-3 text-white" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    }>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Sentry.ErrorBoundary>
  </React.StrictMode>
)
