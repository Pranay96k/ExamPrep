'use client'

import { useRef, useState } from 'react'

function DraftEntries({ initial, limit, field, label, onEdit, children }) {
  const nextId = useRef(initial.length)
  const [entries, setEntries] = useState(() => initial.map((data, id) => ({ id, data })))

  function addEntry() {
    onEdit()
    const id = nextId.current++
    setEntries(current => [...current, { id, data: {} }])
  }

  return <div className="preparation-fields">
    {entries.map(({ id, data }, index) => <fieldset key={id}>
      <legend>{label} {index + 1}</legend>
      <input type="hidden" name={field} value={id} />
      {children(data, name => `${field}_${id}_${name}`)}
      <button type="button" className="button-secondary" onClick={() => {
        onEdit()
        setEntries(current => current.filter(entry => entry.id !== id))
      }}>
        Remove {label.toLowerCase()} {index + 1}
      </button>
    </fieldset>)}
    <button type="button" className="button-secondary" disabled={entries.length >= limit} onClick={addEntry}>Add {label.toLowerCase()}</button>
  </div>
}

function LanguageField({ name, value }) {
  return <label>Language<select name={name} defaultValue={value || 'en'}>
    <option value="en">English</option><option value="mr">मराठी</option>
  </select></label>
}

export function PreparationFields({ draft, topics, onEdit }) {
  return <>
    <details className="plan-adjust">
      <summary>Mentor study excerpts</summary>
      <p className="field-help">Use a reviewed excerpt or original summary you have permission to publish. Match its topic to a syllabus topic in this draft.</p>
      <DraftEntries initial={draft?.study_sources ?? []} limit={20} field="source" label="Source" onEdit={onEdit}>
        {(source, name) => <>
          <label>Topic title<input name={name('topic')} list="draft-topic-titles" required maxLength={160} defaultValue={source.topic} /></label>
          <label>Source title<input name={name('title')} required maxLength={160} defaultValue={source.title} /></label>
          <label>Source URL<input name={name('url')} type="url" pattern="https://.*" required maxLength={1000} defaultValue={source.url} /></label>
          <div className="form-grid">
            <label>Source date<input name={name('source_date')} type="date" required defaultValue={source.source_date} /></label>
            <LanguageField name={name('language')} value={source.language} />
          </div>
          <label>Page or section<input name={name('locator')} maxLength={120} defaultValue={source.locator} /></label>
          <label>Reuse basis<input name={name('reuse_basis')} required maxLength={300} defaultValue={source.reuse_basis} /></label>
          <label>Reviewed excerpt<textarea name={name('excerpt')} required maxLength={1200} rows={4} defaultValue={source.excerpt} /></label>
        </>}
      </DraftEntries>
      <datalist id="draft-topic-titles">{topics.map(topic => <option key={topic.id} value={topic.title} />)}</datalist>
    </details>
    <details className="plan-adjust">
      <summary>Stage preparation exercises</summary>
      <p className="field-help">Use the official scheme for this pathway to review the exercise format. Add one checklist item per line. These items guide self-review.</p>
      <DraftEntries initial={draft?.stage_exercises ?? []} limit={12} field="exercise" label="Exercise" onEdit={onEdit}>
        {(exercise, name) => <>
          <div className="form-grid">
            <label>Exercise type<select name={name('kind')} defaultValue={exercise.kind || 'mains'}>
              <option value="mains">Mains answer writing</option>
              <option value="interview">Interview rehearsal</option>
              <option value="specialized">Specialized recruitment</option>
            </select></label>
            <LanguageField name={name('language')} value={exercise.language} />
          </div>
          <label>Title<input name={name('title')} required maxLength={160} defaultValue={exercise.title} /></label>
          <label>Practice prompt<textarea name={name('prompt')} required maxLength={1200} rows={3} defaultValue={exercise.prompt} /></label>
          <label>Review checklist<textarea name={name('checklist')} required maxLength={2407} rows={4} defaultValue={exercise.checklist?.join('\n')} /></label>
        </>}
      </DraftEntries>
    </details>
  </>
}
