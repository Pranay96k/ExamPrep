'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { publishExam, saveExam } from './actions'
import { PreparationFields } from './preparation-fields'

export function ExamForm({ exam }) {
  const initialTopics = exam?.draft.topics ?? []
  const nextTopic = useRef(initialTopics.length)
  const [topics, setTopics] = useState(() => initialTopics.map((topic, id) => ({ ...topic, id })))
  const [state, action, saving] = useActionState(saveExam, {})
  const [dirty, setDirty] = useState(false)
  const formElement = useRef(null)

  useEffect(() => {
    if (!dirty || saving) return
    function confirmUnload(event) {
      event.preventDefault()
      event.returnValue = true
    }
    function confirmLink(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
      const destination = new URL(link.href)
      const here = window.location
      if (destination.origin !== here.origin) return
      if (destination.pathname === here.pathname && destination.search === here.search) return
      if (!window.confirm('Leave this draft and discard unsaved changes?')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', confirmUnload)
    document.addEventListener('click', confirmLink, true)
    return () => {
      window.removeEventListener('beforeunload', confirmUnload)
      document.removeEventListener('click', confirmLink, true)
    }
  }, [dirty, saving])

  useEffect(() => {
    const form = formElement.current
    if (!state.fields?.length || !form) return
    const marked = []
    for (const { input } of state.fields) {
      if (!input) continue
      const [name, index] = input.split(':')
      const control = Array.from(form.elements).filter(field => field.name === name)[Number(index ?? 0)]
      if (!control) continue
      control.setAttribute('aria-invalid', 'true')
      control.setAttribute('aria-describedby', 'draft-errors')
      marked.push(control)
    }
    const first = marked[0]
    if (first) {
      for (let parent = first.parentElement; parent && parent !== form; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true
      }
      first.focus()
    }
    return () => marked.forEach(control => {
      control.removeAttribute('aria-invalid')
      control.removeAttribute('aria-describedby')
    })
  }, [state])

  function addTopic() {
    setDirty(true)
    const id = nextTopic.current++
    setTopics(current => [...current, { id, title: '', description: '' }])
  }

  function updateTopic(id, field, value) {
    setTopics(current => current.map(topic => topic.id === id ? { ...topic, [field]: value } : topic))
  }

  return <form ref={formElement} action={action} onChange={() => setDirty(true)} onReset={event => event.preventDefault()} aria-busy={saving}>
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
      <label>Topic title<input name="topic_title" value={topic.title} onChange={event => updateTopic(topic.id, 'title', event.target.value)} maxLength={160} required />
        <span className="field-help">Keep this title stable once it is used by practice papers.</span>
      </label>
      <label>Description<textarea name="topic_description" value={topic.description} onChange={event => updateTopic(topic.id, 'description', event.target.value)} maxLength={1500} rows={2} /></label>
      <details>
        <summary>Reviewed Marathi and English text</summary>
        <div className="form-grid">
          <label>English title<input name="topic_title_en" maxLength={120} defaultValue={topic.title_en} /></label>
          <label>Marathi title<input name="topic_title_mr" lang="mr" maxLength={120} defaultValue={topic.title_mr} /></label>
          <label>English description<textarea name="topic_description_en" maxLength={1500} rows={2} defaultValue={topic.description_en} /></label>
          <label>Marathi description<textarea name="topic_description_mr" lang="mr" maxLength={1500} rows={2} defaultValue={topic.description_mr} /></label>
        </div>
      </details>
      <button type="button" className="button-secondary" aria-label={`Remove topic ${index + 1}`} onClick={() => {
        setDirty(true)
        setTopics(current => current.filter(item => item.id !== topic.id))
      }}>Remove topic</button>
    </fieldset>)}
    <button type="button" className="button-secondary" disabled={topics.length >= 100} onClick={addTopic}>Add topic</button>
    <fieldset>
      <legend>Source and coverage review</legend>
      <div className="form-grid">
        <label>Effective exam cycle<input name="effective_cycle" maxLength={120} defaultValue={exam?.draft.effective_cycle} /></label>
        <label>Official source date<input name="source_date" type="date" defaultValue={exam?.draft.source_date ?? ''} /></label>
      </div>
      <label>Syllabus reuse basis<input name="reuse_basis" maxLength={300} defaultValue={exam?.draft.reuse_basis} /></label>
    </fieldset>
    <PreparationFields draft={exam?.draft} topics={topics} onEdit={() => setDirty(true)} />
    <button disabled={saving}>{saving ? 'Saving draft…' : exam ? 'Save draft' : 'Create exam draft'}</button>
    {state.message && <div id="draft-errors" className="notice" role="alert">
      <p>{state.message}</p>
      {!!state.fields?.length && <ul>{state.fields.map(({ label, message }, index) =>
        <li key={index}><strong>{label}</strong> · {message}</li>
      )}</ul>}
    </div>}
  </form>
}

export function PublishForm({ exam }) {
  const [state, action, publishing] = useActionState(publishExam, {})
  return <form action={action}>
    <input type="hidden" name="slug" value={exam.slug} />
    <input type="hidden" name="revision" value={exam.draft_revision} />
    <p className="field-help">Publishing makes the saved draft visible to students. Save your edits first.</p>
    <label className="rights-check"><input type="checkbox" name="review_confirmed" />I verified the official scheme, source rights and any translations, excerpts or stage exercises in this draft.</label>
    <button disabled={publishing || exam.draft.topics.length === 0}>{publishing ? 'Publishing…' : 'Publish saved draft'}</button>
    {exam.draft.topics.length === 0 && <p className="intro">Save at least one topic to enable publishing.</p>}
    <p role="status">{state.message}</p>
  </form>
}
