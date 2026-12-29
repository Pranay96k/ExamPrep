import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'
import { loadStudent } from '../../../lib/auth/student'

export default async function ExamsPage() {
  const [catalog, student] = await Promise.all([
    accountRequest('/api/v1/exams'),
    loadStudent(),
  ])
  if (catalog.status === 401) redirect('/sign-in')
  if (catalog.status !== 200 || student.status !== 200) {
    return <main className="account-card"><h1>{catalog.status === 403 ? 'Student access required' : 'Exam catalog unavailable'}</h1><Link href="/account">Back to account</Link></main>
  }

  return <main className="study-shell">
    <header className="study-hero">
      <p className="study-kicker">MPSC exam catalog</p>
      <h1>Choose your exam pathway</h1>
      <p>Browse published MPSC exams and stages. Each pathway shows its own syllabus and source so you can confirm what is covered.</p>
    </header>
    <section className="study-section" aria-labelledby="available-exams">
      <h2 id="available-exams">Available exams</h2>
      {catalog.data.length ? <ul className="exam-grid">
        {catalog.data.map(exam => {
          const selected = student.data.profile?.exam === exam.slug
          return <li className="exam-card" key={exam.slug}>
            <div className="exam-card-top">
              <span className="exam-glyph" aria-hidden="true">▤</span>
              {selected && <span className="study-badge">Current exam</span>}
            </div>
            <h3>{exam.name}</h3>
            {(exam.family || exam.stage) && <p className="field-help">{[exam.family, exam.stage].filter(Boolean).join(' · ')}</p>}
            <div className="exam-card-actions">
              <Link className="button" href={`/exams/${exam.slug}`}>View syllabus <span aria-hidden="true">↗</span></Link>
              {!selected && <Link className="button button-secondary" href={`/onboarding?exam=${exam.slug}`}>Select exam</Link>}
            </div>
          </li>
        })}
      </ul> : <p className="study-empty">No exams have been published yet.</p>}
    </section>
  </main>
}
