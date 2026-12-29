'use client'

import { useActionState } from 'react'
import { saveProfile } from './actions'

export function ProfileForm({ profile, exams, selected }) {
  const [state, action, saving] = useActionState(saveProfile, {})
  return <form action={action} className="preferences-form" onReset={event => event.preventDefault()} aria-busy={saving}>
    <div className="form-section-heading"><span className="step-label">01</span><h2>Your exam goal</h2></div>
    <label>Exam<select name="exam" defaultValue={selected} required>
      <option value="" disabled>Choose a published exam</option>
      {exams.map(exam => <option key={exam.slug} value={exam.slug}>{[exam.name, exam.family, exam.stage].filter(Boolean).join(' · ')}</option>)}
    </select></label>
    <label>Study language<select name="language" defaultValue={profile?.language ?? 'en'}>
      <option value="en">English</option><option value="mr">मराठी</option>
    </select></label>
    <div className="form-section-heading"><span className="step-label">02</span><h2>Your study routine</h2></div>
    <div className="form-grid">
      <label>Target date<input name="target_date" type="date" defaultValue={profile?.target_date} aria-describedby="target-help" required /><span id="target-help" className="field-help">Your planned exam date. You can change it later.</span></label>
      <label>Daily study time (minutes)<input name="daily_minutes" type="number" min="15" max="480" step="1" defaultValue={profile?.daily_minutes ?? 60} aria-describedby="time-help" required /><span id="time-help" className="field-help">15–480 minutes. Choose a target you can keep.</span></label>
    </div>
    {state.message && <p className="notice" role="alert">{state.message}</p>}
    <div className="form-footer"><p className="field-help">Your plan uses these preferences to fit your day.</p><button disabled={saving}>{saving ? 'Saving preferences…' : 'Save study preferences'}</button></div>
  </form>
}
