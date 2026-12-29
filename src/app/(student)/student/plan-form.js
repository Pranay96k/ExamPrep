'use client'

import { useActionState } from 'react'
import { adjustPlan } from './plan-actions'

export function PlanForm({ plan, topics, profileMinutes }) {
  const [state, action, pending] = useActionState(adjustPlan, {})
  return <details className="plan-adjust">
    <summary>Adjust today’s plan</summary>
    <form action={action}>
      <input type="hidden" name="study_day" value={plan.study_day} />
      <label>Today’s study time (minutes)
        <input name="daily_minutes" type="number" min="15" max="480" step="1" placeholder={String(profileMinutes)} defaultValue={plan.adjustment.daily_minutes ?? ''} />
      </label>
      <label>Focus topic
        <select name="focus_topic" defaultValue={plan.adjustment.focus_topic ?? ''}>
          <option value="">Choose for me</option>
          {topics.map(topic => <option key={topic.position} value={topic.title}>{topic.title}</option>)}
        </select>
      </label>
      <div className="account-actions">
        <button disabled={pending} name="intent" value="save">{pending ? 'Saving…' : 'Save today’s plan'}</button>
        {(plan.adjustment.daily_minutes !== null || plan.adjustment.focus_topic !== null) &&
          <button disabled={pending} className="button-secondary" name="intent" value="reset" formNoValidate>Restore defaults</button>}
      </div>
      {state.error && <p className="notice" role="alert">{state.error}</p>}
    </form>
  </details>
}
