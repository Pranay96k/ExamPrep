import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'
import { PracticeForm } from './form'

export default async function PracticePaperPage({ params }) {
  const { id } = await params
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound()
  const response = await accountRequest(`/api/v1/practice/papers/${id}`)
  if (response.status === 401) redirect('/sign-in')
  if (response.status === 409) redirect('/onboarding')
  if (response.status === 404 || response.status === 422) notFound()
  if (response.status !== 200) return <main><h1>Practice paper unavailable</h1><Link href="/practice">Back to practice</Link></main>
  const paper = response.data
  const { result } = paper
  return <main className="study-shell">
    <Link className="study-back" href="/practice">← Prelims practice</Link>
    <header className="study-hero">
      <p className="study-kicker">{result ? 'Practice result' : 'Prelims practice'}</p>
      <h1>{paper.title}</h1>
      <p>{paper.source_reference}</p>
    </header>
    <section className="study-section">
      {result ? <>
        <h2>Score {result.score} / {paper.question_count}</h2>
        <p>{result.correct} correct · {result.incorrect} incorrect · {result.skipped} unanswered</p>
        <Link className="text-link" href="/student">View Today and practice progress</Link>
        <ol className="practice-questions">{paper.questions.map((question, index) => {
          const answer = result.breakdown[index]
          return <li className="exam-editor-panel" key={index}>
            <h3>{question.prompt}</h3>
            <p>Your answer: {answer.selected ? question.options['ABCD'.indexOf(answer.selected)] : 'Unanswered'}</p>
            <p>Correct answer: {question.options['ABCD'.indexOf(answer.correct_answer)]}</p>
          </li>
        })}</ol>
      </> : <>
        <h2>{paper.question_count} questions</h2>
        <p className="intro">One point for a correct answer, minus 0.25 for an incorrect answer, and zero for an unanswered question. This paper allows one scored submission.</p>
        <PracticeForm paperId={id} questions={paper.questions} />
      </>}
    </section>
  </main>
}
