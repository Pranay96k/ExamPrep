'use client'

import Link from 'next/link'

export default function PageError({ retry }) {
  return <main className="account-card"><p className="eyebrow">Unable to load this page</p><h1>Let’s try that again</h1><p className="intro">The page could not be loaded. Try again or return to your workspace.</p><div className="account-actions"><button onClick={() => retry()}>Try again</button><Link className="button button-secondary" href="/account">Back to workspace</Link></div></main>
}
