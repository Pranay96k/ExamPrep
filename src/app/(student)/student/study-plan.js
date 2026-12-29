import Link from 'next/link'
import { PlanForm } from './plan-form'

function activityText(activity) {
  switch (activity.kind) {
    case 'read': return 'Review the syllabus topic'
    case 'practice': return activity.paper.title
    case 'review_attempt': return 'Review your latest answers for this topic'
    case 'self_check': return 'Write and check short answers from your notes'
    case 'recall': return 'Recall key points without your notes'
  }
}

export function StudyPlan({ plan, topics, profile, syllabusPath, saved }) {
  const focus = plan.focus
  const topicPath = focus ? `${syllabusPath}#topic-${focus.position}` : syllabusPath
  return <section className="exam-editor-panel today-next" aria-labelledby="study-plan" id="plan">
    <div className="study-section-title">
      <h2 id="study-plan">Today’s study plan</h2>
      <span className="study-badge">{plan.daily_minutes} minutes</span>
    </div>
    {saved && <p className="notice" role="status">Today’s plan saved.</p>}
    {plan.phase === 'past_target' ? <p className="intro">Your target date has passed. <Link href="/onboarding">Update your exam target</Link> to reset your timeline.</p> :
      <p className="intro">{plan.days_to_target === 0 ? 'Target date is today.' : `${plan.days_to_target} ${plan.days_to_target === 1 ? 'day' : 'days'} to your target date.`} {plan.phase === 'final_review' && 'Your plan leaves more time for recall.'}</p>}
    {focus ? <>
      <h3>{focus.title}</h3>
      {plan.focus_reason === 'weak_topic' && <p className="intro">Priority topic based on your attempts: {focus.correct} correct out of {focus.answered} answered.</p>}
      {plan.focus_reason === 'chosen' && <p className="intro">Focus chosen for today.</p>}
      {plan.focus_reason === 'syllabus_rotation' && <p className="intro">Your plan rotates through the syllabus. It needs at least five answered questions on a topic to use accuracy as a signal.</p>}
      <ol className="today-topics plan-activities">
        {plan.activities.map(activity => <li key={activity.kind}>
          {activity.paper ? <Link href={`/practice/${activity.paper.id}`}>{activityText(activity)}</Link> :
            activity.kind === 'read' ? <Link href={topicPath}>{activityText(activity)}</Link> : <span>{activityText(activity)}</span>}
          <span className="study-badge">{activity.minutes} min</span>
        </li>)}
      </ol>
    </> : <p className="intro">Study activities will appear once syllabus topics are published.</p>}
    <PlanForm key={`${plan.study_day}-${plan.adjustment.daily_minutes}-${plan.adjustment.focus_topic}`} plan={plan} topics={topics} profileMinutes={profile.daily_minutes} />
  </section>
}
