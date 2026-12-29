'use client'

import { useActionState, useState } from 'react'
import { askMentor } from './actions'

export function MentorForm({ topics, language }) {
  const [state, action, pending] = useActionState(askMentor, {})
  const [selectedTopic, setTopic] = useState(topics[0]?.title || '')
  const [selectedLanguage, setLanguage] = useState(language)
  const [question, setQuestion] = useState('')
  return <div className="mentor-layout">
    <div className="mentor-conversation">
    <form action={action} onReset={event => event.preventDefault()} aria-busy={pending}>
      <div className="form-grid">
      <label>Topic<select name="topic" required value={selectedTopic} onChange={event => setTopic(event.target.value)}>{topics.map(topic => <option key={topic.title} value={topic.title}>{topic.title}</option>)}</select></label>
      <label>Answer language<select name="language" value={selectedLanguage} onChange={event => setLanguage(event.target.value)}><option value="mr">मराठी</option><option value="en">English</option></select></label>
      </div>
      <label>Your question<textarea name="question" rows={5} minLength={3} maxLength={1000} required value={question} onChange={event => setQuestion(event.target.value)} placeholder={selectedLanguage === 'mr' ? 'या विषयाच्या अभ्यासक्रमात काय समाविष्ट आहे?' : 'What does my syllabus include for this topic?'} aria-describedby="question-help" /></label>
      <div className="question-help-row"><span className="field-help" id="question-help">Ask one focused question about the selected topic.</span><span className="field-help">{question.length}/1,000</span></div>
      <button disabled={pending || !topics.length}>{pending ? 'Checking approved sources…' : 'Ask mentor'}</button>
      {pending && <p className="field-help" role="status">Looking for support in your published syllabus. This may take a moment.</p>}
    </form>
    {state.error && <p role="alert" className="notice">{state.error}</p>}
    {!pending && state.response && <section className="mentor-answer" aria-label="Mentor answer" aria-live="polite">
      <h2>{state.response.supported ? 'Source-backed answer' : 'More approved material needed'}</h2>
      <p className="topic-description" lang={state.response.language}>{state.response.answer}</p>
      {state.response.sources.length > 0 && <><h3>Sources</h3><ul>{state.response.sources.map(source => <li key={source.id}>
        <a href={state.response.syllabus_url}>[{source.id}] {source.title} · {source.reference}</a>
        <p className="intro">{source.text}</p>
      </li>)}</ul></>}
    </section>}
    </div>
    <aside className="mentor-guidance" aria-label="Mentor guidance"><p className="eyebrow">Start with a question</p><h2>Understand your syllabus</h2><p className="intro">Choose a topic, then ask what to cover. The mentor currently has approved syllabus outlines, not a full study-material library.</p>
      <button type="button" className="prompt-suggestion" disabled={pending} onClick={() => setQuestion(selectedLanguage === 'mr' ? 'या विषयाच्या अभ्यासक्रमात काय समाविष्ट आहे?' : 'What does my syllabus include for this topic?')}>What should I cover?<span aria-hidden="true">↗</span></button>
      <button type="button" className="prompt-suggestion" disabled={pending} onClick={() => setQuestion(selectedLanguage === 'mr' ? 'या विषयाबद्दल कोणती माहिती मंजूर स्रोतांमध्ये उपलब्ध आहे?' : 'What information is available about this topic in the approved sources?')}>What do the sources say?<span aria-hidden="true">↗</span></button>
      <p className="field-help">Check the linked sources. If the source does not answer your question, the mentor should say so.</p>
    </aside>
  </div>
}
