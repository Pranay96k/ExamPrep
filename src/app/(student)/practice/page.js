import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'

export default async function PracticePage({ searchParams }) {
  const { topic: requestedTopic, year: requestedYear } = await searchParams
  const topic = typeof requestedTopic === 'string' && requestedTopic.length <= 160 ? requestedTopic : ''
  const year = typeof requestedYear === 'string' && /^\d{4}$/.test(requestedYear)
    && Number(requestedYear) >= 1900 && Number(requestedYear) <= 2100 ? requestedYear : ''
  const filters = new URLSearchParams()
  if (topic) filters.set('topic', topic)
  if (year) filters.set('year', year)
  const result = await accountRequest(`/api/v1/practice/papers?${filters}`)
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return <main><h1>Practice unavailable</h1><Link href="/account">Back to account</Link></main>

  return <main className="study-shell">
    <header className="study-hero"><h1>{topic || 'Objective practice'}</h1><p>Choose a published question set for your selected exam and stage. See your result and the verified answers after submission.</p></header>
    <section className="study-section">
      <form action="/practice" method="get" className="practice-filters">
        {topic && <input type="hidden" name="topic" value={topic} />}
        <label>Paper year<input name="year" type="number" min="1900" max="2100" defaultValue={year} placeholder="Any year" /></label>
        <button type="submit" className="button-secondary">Filter by year</button>
        {(topic || year) && <Link className="text-link" href="/practice">Clear filters</Link>}
      </form>
      <h2>Available sets</h2>
      {result.data.length ? <ul className="exam-grid">{result.data.map(paper => <li className="exam-card" key={paper.id}>
        <p className="study-badge">{paper.question_count} questions{paper.paper_year ? ` · ${paper.paper_year}` : ''}{paper.submitted_at ? ' · Completed' : ''}</p>
        <h3>{paper.title}</h3>
        {paper.topic && !topic && <p className="intro">{paper.topic}</p>}
        <p className="intro topic-description">{paper.source_reference}</p>
        <div className="exam-card-actions"><Link className="button" href={`/practice/${paper.id}`}>{paper.submitted_at ? 'Review result' : 'Open set'}</Link></div>
      </li>)}</ul> : <div className="empty-state">
        <span className="empty-state-mark" aria-hidden="true">01</span>
        <h3>{topic || year ? 'No sets match these filters' : 'No approved practice sets yet'}</h3>
        <p>Only reviewed questions with verified keys appear here.</p>
        <div className="account-actions"><Link className="button" href="/exams">Explore the syllabus</Link><Link className="button button-secondary" href="/student#plan">Return to your study plan</Link></div>
      </div>}
    </section>
  </main>
}
