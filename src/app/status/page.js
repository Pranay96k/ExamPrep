import { checkApiHealth } from '../../lib/api/health'

export const dynamic = 'force-dynamic'

export default async function StatusPage() {
  const available = await checkApiHealth()
  return (
    <main className="account-card">
      <h1>System status</h1>
      <p className="status-panel" role="status">
        <span className={available ? 'status-dot' : 'status-dot status-down'} aria-hidden="true" />
        {available ? 'API is reachable' : 'API is unavailable'}
      </p>
      <a className="text-link" href="/status">Check again</a>
    </main>
  )
}
