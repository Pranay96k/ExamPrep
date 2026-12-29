'use client'

import { useState } from 'react'

const labels = {
  mains: 'Mains answer writing',
  interview: 'Interview rehearsal',
  specialized: 'Specialized recruitment',
}

function SelfReview({ exercise }) {
  const [answer, setAnswer] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const [checked, setChecked] = useState([])

  function checkItem(index) {
    setChecked(current => current.includes(index)
      ? current.filter(item => item !== index)
      : [...current, index])
  }

  return <>
    <h3 lang={exercise.language}>{exercise.title}</h3>
    <p className="topic-description" lang={exercise.language}>{exercise.prompt}</p>
    <label>
      {exercise.kind === 'interview' ? 'Notes after rehearsing aloud' : 'Your response or notes'}
      <textarea value={answer} onChange={event => setAnswer(event.target.value)} rows={6} maxLength={10000} aria-describedby="exercise-privacy" />
    </label>
    <p className="field-help" id="exercise-privacy">Your writing stays on this page and is cleared when you change exercises or leave. Review it using the checklist.</p>
    <button type="button" className="button-secondary" aria-expanded={reviewing} aria-controls="exercise-review" onClick={() => setReviewing(!reviewing)}>
      {reviewing ? 'Hide review checklist' : 'Open review checklist'}
    </button>
    <fieldset id="exercise-review" hidden={!reviewing}>
      <legend>Review your response</legend>
      {exercise.checklist.map((item, index) => <label className="rights-check" key={index}>
        <input type="checkbox" checked={checked.includes(index)} onChange={() => checkItem(index)} />
        <span lang={exercise.language}>{item}</span>
      </label>)}
      <p role="status" className="field-help">{checked.length} of {exercise.checklist.length} criteria checked</p>
    </fieldset>
  </>
}

export function StagePreparation({ exercises, language }) {
  const preferred = exercises.findIndex(exercise => exercise.language === language)
  const [selected, setSelected] = useState(Math.max(0, preferred))
  const exercise = exercises[selected]
  return <section className="study-section exam-editor-panel stage-preparation" id="stage-preparation" aria-labelledby="stage-preparation-title">
    <h2 id="stage-preparation-title">Stage preparation</h2>
    <label>Exercise<select value={selected} onChange={event => setSelected(Number(event.target.value))}>
      {exercises.map((item, index) => <option key={index} value={index} lang={item.language}>
        {labels[item.kind]} · {item.title}
      </option>)}
    </select></label>
    <SelfReview key={selected} exercise={exercise} />
  </section>
}
