import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'
import { signOut } from '../../(auth)/sign-in/actions'
import { StudyPlan } from './study-plan'

const longDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' })
const todayDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' })

export default async function TodayPage({ searchParams }) {
  const result = await accountRequest('/api/v1/practice/today')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return <main><h1>{result.status === 403 ? 'Student access required' : 'Today is temporarily unavailable'}</h1><Link href="/account">Back to account</Link></main>

  const { profile, syllabus, progress, topics, plan, latest } = result.data
  const { plan: planFeedback } = await searchParams
  const syllabusPath = `/exams/${profile.exam}`
  const accuracy = progress.answered ? Math.round(progress.correct * 100 / progress.answered) : null

  return <main className="study-shell">
    <header className="study-hero syllabus-hero">
      <div>
        <p className="study-kicker">{todayDate.format(new Date(plan.study_day))}</p>
        <h1>Today</h1>
        <p>{syllabus.name} · {plan.daily_minutes} minutes planned</p>
      </div>
      <Link className="button study-hero-action" href={syllabusPath}>View syllabus <span aria-hidden="true">↗</span></Link>
    </header>
    <div className="syllabus-layout">
      <div className="today-main">
        <StudyPlan plan={plan} topics={topics} profile={profile} syllabusPath={syllabusPath} saved={planFeedback === 'saved'} />
        <section className="exam-editor-panel" aria-labelledby="study-topics">
          <div className="study-section-title"><h2 id="study-topics">Syllabus topics</h2><span className="study-badge">{topics.length} topics</span></div>
          {topics.length ? <ul className="today-topics">{topics.map(topic => <li key={topic.position}>
            <div>
              <Link href={`${syllabusPath}#topic-${topic.position}`}>{topic.title}</Link>
              {topic.answered > 0 && <p className="intro">{topic.correct} correct out of {topic.answered} answered</p>}
            </div>
            {topic.available > 0 ? <Link className="button button-secondary" href={`/practice?topic=${encodeURIComponent(topic.title)}`}>Practice ({topic.available})</Link> : <span className="intro">No approved sets yet</span>}
          </li>)}</ul> : <p className="intro">Syllabus topics are awaiting publication.</p>}
          <div className="account-actions"><Link className="text-link" href="/mentor">Ask MPSC mentor</Link><Link className="text-link" href="/practice">Browse all practice</Link><Link className="text-link" href="/exams">Browse exams</Link></div>
        </section>
      </div>
      <div className="today-main">
        <section className="exam-editor-panel" aria-labelledby="practice-progress">
          <h2 id="practice-progress">Practice progress</h2>
          <dl className="workspace-preferences today-stats">
            <div><dt>Sets completed today</dt><dd>{progress.today_attempts}</dd></div>
            <div><dt>Total sets completed</dt><dd>{progress.attempts}</dd></div>
            <div><dt>Accuracy on answered questions</dt><dd>{accuracy === null ? 'No answers yet' : `${accuracy}% · ${progress.correct} of ${progress.answered}`}</dd></div>
          </dl>
          {latest && <Link className="text-link" href={`/practice/${latest.id}`}>View latest result</Link>}
        </section>
        <section className="exam-editor-panel" aria-labelledby="study-preferences">
          <h2 id="study-preferences">Your study preferences</h2>
          <dl className="workspace-preferences">
            <div><dt>Language</dt><dd>{profile.language === 'mr' ? 'मराठी' : 'English'}</dd></div>
            <div><dt>Target date</dt><dd><time dateTime={profile.target_date}>{longDate.format(new Date(profile.target_date))}</time></dd></div>
            <div><dt>Daily study time</dt><dd>{profile.daily_minutes} minutes</dd></div>
          </dl>
          <Link className="text-link" href="/onboarding">Edit preferences</Link>
          <form action={signOut}><button className="button-secondary">Sign out</button></form>
        </section>
      </div>
    </div>
  </main>
}
