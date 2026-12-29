export function WorkspaceLoading() {
  return <main className="study-shell workspace-skeleton" aria-busy="true" aria-label="Loading workspace">
    <p className="loading-label" role="status">Loading your workspace…</p>
    <div className="loading-hero" aria-hidden="true"><i /><i /><i /></div>
    <div className="loading-panels" aria-hidden="true">
      <section className="loading-card"><i /><i /><i /><i /><i /></section>
      <section className="loading-card"><i /><i /><i /><i /></section>
    </div>
  </main>
}
