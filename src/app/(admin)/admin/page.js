import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'
import { authClient } from '../../../lib/auth/supabase'
import Link from 'next/link'

export default async function AdminPage() {
  const result = await accountRequest('/api/v1/admin/me')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) {
    const supabase = await authClient()
    const { data } = await supabase.auth.getClaims()
    if (data?.claims?.app_metadata?.app_role === 'admin' && data.claims.aal !== 'aal2') redirect('/admin/mfa')
    return <main><h1>Administrator access required</h1><a href="/account">Account</a></main>
  }
  if (result.status !== 200) return <main><h1>Admin access is temporarily unavailable</h1></main>
  return <main className="study-shell"><header className="study-hero"><p className="study-kicker">Content administration</p><h1>Prepare content students can trust.</h1><p>Keep drafts private. Verify the source and answer key before publishing.</p></header>
    <section className="study-section" aria-labelledby="admin-workflow"><h2 id="admin-workflow">Your publishing workflow</h2><div className="admin-workflow">
      <Link href="/admin/exams" className="workflow-link"><span className="step-label">01</span><div><h3>Exams & syllabus</h3><p>Create an exam, organize topics and publish the syllabus.</p></div><span aria-hidden="true">↗</span></Link>
      <Link href="/admin/imports" className="workflow-link"><span className="step-label">02</span><div><h3>Validate a CSV</h3><p>Check format and row issues before importing authorized questions.</p></div><span aria-hidden="true">↗</span></Link>
      <Link href="/admin/practice" className="workflow-link"><span className="step-label">03</span><div><h3>Review & publish practice</h3><p>Import a paper, verify its key and publish the reviewed set.</p></div><span aria-hidden="true">↗</span></Link>
    </div></section><p className="notice">Student views show published content only. Import validation checks structure; it does not verify the correctness of an answer key.</p></main>
}
