import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'
import { MentorForm } from './form'

export default async function MentorPage() {
  const result = await accountRequest('/api/v1/practice/today')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return <main><h1>Mentor unavailable</h1><Link href="/student">Back to Today</Link></main>
  return <main className="study-shell">
    <Link className="study-back" href="/student">← Today</Link>
    <header className="study-hero"><p className="study-kicker">MPSC mentor · मराठी / English</p><h1>Ask your mentor</h1><p>Ask about your exam’s published syllabus. The current source library covers syllabus scope. Detailed explanations depend on approved study material.</p></header>
    <section className="study-section exam-editor-panel"><MentorForm topics={result.data.topics} language={result.data.profile.language} /></section>
  </main>
}
