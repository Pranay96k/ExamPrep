'use client'

import { useActionState } from 'react'
import { previewImport } from './actions'

export function ImportForm() {
  const [state, action, loading] = useActionState(previewImport, {})
  return <>
    <form action={action}>
      <label>Question file<input name="paper" type="file" accept=".csv,text/csv" required /></label>
      <label className="rights-check">
        <input name="rights" type="checkbox" required />
        <span>I have permission to use this paper and answer key.</span>
      </label>
      <button disabled={loading}>{loading ? 'Checking file…' : 'Check CSV'}</button>
    </form>
    {state.error && <p className="notice" role="alert">{state.error}</p>}
    {state.report && <section className="notice" aria-label="Validation result" aria-live="polite">
      <h2>{state.report.issues.length ? 'Review the CSV issues' : 'CSV structure passed'}</h2>
      <p>{state.report.valid_rows} of {state.report.rows} checked rows passed structural validation.</p>
      {state.report.issues.length > 0 && <ul>
        {state.report.issues.map(issue => <li key={issue.line}>Line {issue.line} · {issue.message}</li>)}
      </ul>}
      <p>Verify the answer key against its source before publication.</p>
    </section>}
  </>
}
