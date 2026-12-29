'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitPractice } from './actions'

export function PracticeForm({ paperId, questions }) {
  const [state, submit, pending] = useActionState(submitPractice, {})
  const [answers, setAnswers] = useState({})
  const [reviewing, setReviewing] = useState(false)
  const reviewButton = useRef(null)
  const previouslyReviewing = useRef(false)
  useEffect(() => {
    if (previouslyReviewing.current && !reviewing) reviewButton.current?.focus()
    previouslyReviewing.current = reviewing
  }, [reviewing])
  const answered = Object.values(answers).filter(Boolean).length
  return <form action={submit} onReset={event => event.preventDefault()} aria-busy={pending}>
    <input type="hidden" name="id" value={paperId} />
    <input type="hidden" name="count" value={questions.length} />
    <div className="attempt-summary" role="status"><strong>{answered} of {questions.length} answered</strong><span>{questions.length - answered} unanswered · Review before scoring</span></div>
    <div className="practice-questions">{questions.map((question, index) => <fieldset className="exam-editor-panel" key={index} disabled={pending}>
      <legend>{index + 1}. {question.prompt}</legend>
      {question.options.map((option, i) => <label className="answer-option" key={i}>
        <input name={`answer_${index}`} type="radio" value={'ABCD'[i]} checked={answers[index] === 'ABCD'[i]} onChange={() => { setAnswers(current => ({...current, [index]: 'ABCD'[i]})); setReviewing(false) }} /><span className="option-letter">{'ABCD'[i]}</span><span>{option}</span>
      </label>)}
      <label className="answer-option answer-skip"><input name={`answer_${index}`} type="radio" value="" checked={!answers[index]} onChange={() => { setAnswers(current => ({...current, [index]: ''})); setReviewing(false) }} /><span>Leave unanswered</span></label>
    </fieldset>)}</div>
    {reviewing ? <section className="submission-review" aria-label="Review submission" tabIndex={-1} ref={element => element?.focus()}>
      <h2>Ready to submit?</h2><p>{answered} answered and {questions.length - answered} unanswered. This paper allows one scored submission. You can change your answers before submitting.</p>
      <div className="account-actions"><button disabled={pending}>{pending ? 'Scoring…' : 'Submit for scoring'}</button><button type="button" className="button-secondary" disabled={pending} onClick={() => setReviewing(false)}>Continue editing</button></div>
    </section> : <button type="button" ref={reviewButton} onClick={() => setReviewing(true)}>Review answers</button>}
    {state.error && <p className="notice" role="alert">{state.error}</p>}
  </form>
}
