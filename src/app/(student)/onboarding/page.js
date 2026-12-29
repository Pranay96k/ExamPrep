import Link from 'next/link'
import { accountRequest } from '../../../lib/api/account'
import { loadStudent } from '../../../lib/auth/student'
import { ProfileForm } from './form'

export default async function OnboardingPage({ searchParams }) {
  const result = await loadStudent()
  if (result.status !== 200) {
    return <main className="account-card"><h1>{result.status === 403 ? 'Student access required' : 'Student profile unavailable'}</h1><Link href="/account">Back to account</Link></main>
  }
  const { profile } = result.data
  const { exam } = await searchParams
  const catalog = await accountRequest('/api/v1/exams')
  if (catalog.status !== 200) return <main><h1>Exam catalog unavailable</h1><Link href="/account">Back to account</Link></main>
  if (!catalog.data.length) return <main><h1>No exams published yet</h1><Link href="/exams">Back to exams</Link></main>
  const desired = typeof exam === 'string' ? exam : profile?.exam
  const selected = catalog.data.some(item => item.slug === desired) ? desired : ''
  return (
    <main className="account-card">
      <p className="eyebrow">Student workspace</p>
      <h1>{profile ? 'Edit study preferences' : 'Set up your workspace'}</h1>
      <p className="intro">Choose your exam, study language, target date, and daily study time.</p>
      <ProfileForm profile={profile} exams={catalog.data} selected={selected} />
      {profile && <Link className="text-link" href="/student">Back to workspace</Link>}
    </main>
  )
}
