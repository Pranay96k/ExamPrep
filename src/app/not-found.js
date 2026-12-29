import Link from 'next/link'

export default function NotFound() {
  return <main className="account-card"><p className="eyebrow">Page not found</p><h1>This page isn’t available</h1><p className="intro">The link may have changed, or the content may no longer be published.</p><div className="account-actions"><Link className="button" href="/account">Go to my workspace</Link><Link className="button button-secondary" href="/">ExamPrep home</Link></div></main>
}
