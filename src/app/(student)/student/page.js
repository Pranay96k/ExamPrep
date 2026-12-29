import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'
import { StudyPlan } from './study-plan'

const longDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' })
const todayDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' })

export default async function DashboardPage({ searchParams }) {
  const result = await accountRequest('/api/v1/practice/today')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return <main><h1>{result.status === 403 ? 'Student access required' : 'Dashboard temporarily unavailable'}</h1><Link href="/account">Back to account</Link></main>

  const { profile, syllabus, progress, topics, plan, latest } = result.data
  const { plan: planFeedback } = await searchParams
  const syllabusPath = `/exams/${profile.exam}`
  const accuracy = progress.answered ? Math.round(progress.correct * 100 / progress.answered) : null
  const focus = plan.focus
  const practiceActivity = plan.activities.find(activity => activity.kind === 'practice')
  const reviewActivity = plan.activities.find(activity => activity.kind === 'review_attempt')
  const focusPath = focus ? `${syllabusPath}#topic-${focus.position}` : '/exams'
  const focusPracticePath = focus ? `/practice?topic=${encodeURIComponent(focus.title)}` : '/practice'
  const focusAction = plan.phase === 'past_target'
    ? { href: '/onboarding', label: 'Update target date' }
    : reviewActivity?.paper
      ? { href: `/practice/${reviewActivity.paper.id}`, label: 'Review latest answers' }
      : practiceActivity?.paper
        ? { href: `/practice/${practiceActivity.paper.id}`, label: 'Start today’s practice' }
        : focus?.available > 0
          ? { href: focusPracticePath, label: `Browse approved practice (${focus.available})` }
          : focus
            ? { href: focusPath, label: 'Review this syllabus topic' }
            : { href: '/exams', label: 'Browse published exams' }

  const focusMessage = plan.phase === 'past_target'
    ? 'Your target date has passed. Update it to refresh your study plan.'
    : !focus
      ? 'No published syllabus topics are available for this exam yet.'
      : plan.focus_reason === 'weak_topic'
        ? `Based on your submitted practice: ${focus.correct} correct out of ${focus.answered} answered.`
        : plan.focus_reason === 'chosen'
          ? 'You selected this topic as today’s focus.'
          : 'This is next in your syllabus topic rotation.'

  return <main className="study-shell">
    <header className="dashboard-heading">
      <div>
        <p className="eyebrow">{todayDate.format(new Date(plan.study_day))}</p>
        <h1>Dashboard</h1>
        <p className="dashboard-exam">{syllabus.name}</p>
      </div>
      <Link className="button button-secondary dashboard-syllabus-action" href={syllabusPath}>View syllabus <span aria-hidden="true">↗</span></Link>
    </header>
    <section className="dashboard-focus" aria-labelledby="today-focus-heading">
      <div className="dashboard-focus-copy">
        <p className="study-kicker">Today’s focus</p>
        <h2 id="today-focus-heading">{focus?.title || 'Your study plan'}</h2>
        <p>{focusMessage}</p>
        {focus && focus.available > 0 && !practiceActivity?.paper && <p className="dashboard-focus-availability">{focus.available} approved {focus.available === 1 ? 'set' : 'sets'} available for this topic.</p>}
      </div>
      <div className="dashboard-focus-action">
        <span className="study-badge">{plan.daily_minutes} minutes planned</span>
        <Link className="button" href={focusAction.href}>{focusAction.label}<span aria-hidden="true">→</span></Link>
      </div>
    </section>
    <section id="practice-progress" className="dashboard-metrics" aria-label="Your practice progress">
      <article className="dashboard-metric">
        <span>Sets completed today</span>
        <strong>{progress.today_attempts}</strong>
        <p>Submitted practice sets</p>
      </article>
      <article className="dashboard-metric">
        <span>Total sets completed</span>
        <strong>{progress.attempts}</strong>
        <p>Across your selected exam</p>
      </article>
      <article className="dashboard-metric">
        <span>Accuracy</span>
        <strong>{accuracy === null ? '—' : `${accuracy}%`}</strong>
        <p>{accuracy === null ? 'Appears after you answer a question in a submitted set' : `${progress.correct} correct of ${progress.answered} answered`}</p>
      </article>
    </section>
    <div className="dashboard-content-grid">
      <div className="today-main">
        <StudyPlan plan={plan} topics={topics} profile={profile} syllabusPath={syllabusPath} saved={planFeedback === 'saved'} />
      </div>
      <div className="today-main">
        {latest && <section className="exam-editor-panel dashboard-latest" aria-labelledby="latest-result-heading">
          <p className="study-kicker">Keep going</p>
          <h2 id="latest-result-heading">Your latest practice</h2>
          <p className="dashboard-latest-title">{latest.title}</p>
          <p className="intro">{latest.correct} correct · {latest.incorrect} incorrect · {latest.skipped} skipped</p>
          <Link className="text-link" href={`/practice/${latest.id}`}>Review this result</Link>
        </section>}
        <section className="exam-editor-panel" aria-labelledby="study-preferences">
          <h2 id="study-preferences">Your study preferences</h2>
          <dl className="workspace-preferences">
            <div><dt>Language</dt><dd>{profile.language === 'mr' ? 'मराठी' : 'English'}</dd></div>
            <div><dt>Target date</dt><dd><time dateTime={profile.target_date}>{longDate.format(new Date(profile.target_date))}</time></dd></div>
            <div><dt>Daily study time</dt><dd>{profile.daily_minutes} minutes</dd></div>
          </dl>
          <Link className="text-link" href="/onboarding">Edit preferences</Link>
        </section>
      </div>
    </div>
  </main>
}
