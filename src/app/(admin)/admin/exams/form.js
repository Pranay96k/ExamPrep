'use client'

import { useActionState, useRef, useState } from 'react'
import { publishExam, saveExam } from './actions'

export function ExamForm({ exam }) {
  const initialTopics = exam?.draft.topics ?? []
  const nextTopic = useRef(initialTopics.length)
  const [topics, setTopics] = useState(() => initialTopics.map((topic, id) => ({ ...topic, id })))
  const [state, action, saving] = useActionState(saveExam, {})
  function addTopic() {
    const id = nextTopic.current++
    setTopics(current => [...current, { id, title: '', description: '' }])
  }

  function updateTopic(id, field, value) {
    setTopics(current => current.map(topic => topic.id === id ? { ...topic, [field]: value } : topic))
  }

  return <form action={action} onReset={event => event.preventDefault()} aria-busy={saving}>
    {exam ? <>
      <input type="hidden" name="slug" value={exam.slug} />
      <input type="hidden" name="revision" value={exam.draft_revision} />
    </> : <label>Exam ID<input name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} placeholder="mpsc-group-b-prelims" required /></label>}
    <label>Exam name<input name="name" defaultValue={exam?.draft.name} maxLength={160} required /></label>
    <div className="form-grid">
      <label>Official exam family<input name="family" defaultValue={exam?.draft.family ?? ''} maxLength={120} placeholder="Use the name from the MPSC notice" /></label>
      <label>Stage or paper<input name="stage" defaultValue={exam?.draft.stage ?? ''} maxLength={120} placeholder="For example, Preliminary or Main" /></label>
    </div>
    <label>Description<textarea name="description" defaultValue={exam?.draft.description} maxLength={2000} rows={3} /></label>
    <div className="form-grid">
      <label>Official syllabus source<input name="source_title" defaultValue={exam?.draft.source_title ?? ''} maxLength={160} placeholder="Official notification or syllabus" /></label>
      <label>HTTPS source URL<input name="source_url" type="url" pattern="https://.*" defaultValue={exam?.draft.source_url ?? ''} maxLength={1000} placeholder="https://mpsc.gov.in/..." /><span className="field-help">Add the official page used to verify this exam’s syllabus.</span></label>
    </div>
    {topics.map((topic, index) => <fieldset key={topic.id}>
      <legend>Topic {index + 1}</legend>
      <label>Title<input name="topic_title" value={topic.title} onChange={event => updateTopic(topic.id, 'title', event.target.value)} maxLength={160} required /></label>
      <label>Description<textarea name="topic_description" value={topic.description} onChange={event => updateTopic(topic.id, 'description', event.target.value)} maxLength={1500} rows={2} /></label>
      <button type="button" className="button-secondary" aria-label={`Remove topic ${index + 1}`} onClick={() => setTopics(current => current.filter(item => item.id !== topic.id))}>Remove topic</button>
    </fieldset>)}
    <button type="button" className="button-secondary" disabled={topics.length >= 100} onClick={addTopic}>Add topic</button>
    <button disabled={saving}>{saving ? 'Saving draft…' : exam ? 'Save draft' : 'Create exam draft'}</button>
    <p role="status">{state.message}</p>
  </form>
}

export function PublishForm({ exam }) {
  const [state, action, publishing] = useActionState(publishExam, {})
  return <form action={action}>
    <input type="hidden" name="slug" value={exam.slug} />
    <input type="hidden" name="revision" value={exam.draft_revision} />
    <p className="field-help">Publishing makes the saved draft visible to students. Save your edits first.</p>
    <button disabled={publishing || exam.draft.topics.length === 0}>{publishing ? 'Publishing…' : 'Publish saved draft'}</button>
    {exam.draft.topics.length === 0 && <p className="intro">Save at least one topic to enable publishing.</p>}
    <p role="status">{state.message}</p>
  </form>
}
