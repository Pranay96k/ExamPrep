import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'

export default async function PracticePage({ searchParams }) {
  const { topic: requestedTopic } = await searchParams
  const topic = typeof requestedTopic === 'string' && requestedTopic.length <= 160 ? requestedTopic : ''
  const query = topic ? `?topic=${encodeURIComponent(topic)}` : ''
  const result = await accountRequest(`/api/v1/practice/papers${query}`)
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return <main><h1>Practice unavailable</h1><Link href="/account">Back to account</Link></main>

  return <main className="study-shell">
    <Link className="study-back" href={topic ? '/practice' : '/student'}>{topic ? '← All practice' : '← Today'}</Link>
    <header className="study-hero"><p className="study-kicker">Prelims practice</p><h1>{topic || 'Prelims practice'}</h1><p>Choose a reviewed set for your exam. See your score and the verified answers after submission.</p></header>
    <section className="study-section">
      <h2>Available sets</h2>
      {result.data.length ? <ul className="exam-grid">{result.data.map(paper => <li className="exam-card" key={paper.id}>
        <p className="study-badge">{paper.question_count} questions{paper.paper_year ? ` · ${paper.paper_year}` : ''}{paper.submitted_at ? ' · Completed' : ''}</p>
        <h3>{paper.title}</h3>
        {paper.topic && !topic && <p className="intro">{paper.topic}</p>}
        <p className="intro topic-description">{paper.source_reference}</p>
        <div className="exam-card-actions"><Link className="button" href={`/practice/${paper.id}`}>{paper.submitted_at ? 'Review result' : 'Open set'}</Link></div>
      </li>)}</ul> : <div className="empty-state">
        <span className="empty-state-mark" aria-hidden="true">01</span>
        <h3>Practice sets are being prepared</h3>
        <p>There are no approved sets for {topic ? 'this topic' : 'your exam'} yet. Only reviewed questions and verified keys appear here.</p>
        <div className="account-actions"><Link className="button" href="/exams">Explore the syllabus</Link><Link className="button button-secondary" href="/student">Return to your study plan</Link></div>
      </div>}
    </section>
  </main>
}
