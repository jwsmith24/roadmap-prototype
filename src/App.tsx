import { useState } from 'react'

type Source = 'deck' | 'pm answer' | 'agent inference' | 'human edit'
type Horizon = 'Now' | 'Next' | 'Later'
type PrototypeTheme = 'linear' | 'material3' | 'astryx'
type ReviewState = 'Needs decision' | 'Missing input' | 'Agent suggestion'
type Filter = 'All' | ReviewState | 'Edited'
type MetricValues = { baseline: string; current: string; goal: string }
type Field = {
  label: string
  value: string
  source: Source
  status?: ReviewState
  metric?: MetricValues
}

const sourceLabels: Record<Source, string> = {
  deck: 'From deck',
  'pm answer': 'PM answer',
  'agent inference': 'Agent inference',
  'human edit': 'Edited',
}

const horizonDetails: Record<Horizon, { title: string; purpose: string }> = {
  Now: { title: 'Establish trust', purpose: 'Make the current delivery picture reliable.' },
  Next: { title: 'Prove the shared record', purpose: 'Replace slide handoffs with one working plan.' },
  Later: { title: 'Scale the context', purpose: 'Connect decisions across products and quarters.' },
}

const initialFields: Record<Horizon, Field[]> = {
  Now: [
    { label: 'Desired outcome', value: 'Give unit leaders a current, trusted delivery picture.', source: 'deck' },
    { label: 'User problem', value: 'Leaders reconcile updates across status decks and email.', source: 'deck' },
    { label: 'Metric', value: 'Define a measurable signal for roadmap trust.', source: 'agent inference', status: 'Agent suggestion', metric: { baseline: 'Missing input', current: 'Weekly reconciliation', goal: 'One trusted view' } },
  ],
  Next: [
    { label: 'Desired outcome', value: 'Product teams can maintain and publish a shared roadmap without a slide handoff.', source: 'agent inference', status: 'Needs decision' },
    { label: 'Riskiest assumption', value: 'PMs will trade presentation flexibility for a shared versioned record.', source: 'agent inference', status: 'Needs decision' },
    { label: 'Metric', value: 'Define adoption measures for the shared roadmap.', source: 'agent inference', status: 'Missing input', metric: { baseline: 'Missing input', current: 'Missing input', goal: 'Missing input' } },
  ],
  Later: [
    { label: 'Desired outcome', value: 'Roadmap changes are traceable across products and quarters.', source: 'pm answer' },
    { label: 'Dependency', value: 'Ontology record and GitLab sync approach are not yet decided.', source: 'pm answer', status: 'Needs decision' },
    { label: 'Output', value: 'One-slide quarterly strategy view generated from the roadmap record.', source: 'deck' },
  ],
}

const filters: Filter[] = ['All', 'Needs decision', 'Missing input', 'Agent suggestion', 'Edited']

function App() {
  const [prototypeTheme, setPrototypeTheme] = useState<PrototypeTheme>('linear')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [fields, setFields] = useState(initialFields)
  const [filter, setFilter] = useState<Filter>('All')
  const [editing, setEditing] = useState<string | null>(null)
  const [draftValue, setDraftValue] = useState('')
  const [agentPanelOpen, setAgentPanelOpen] = useState(true)
  const [agentCanApply, setAgentCanApply] = useState(false)
  const [challengeResolved, setChallengeResolved] = useState(false)
  const [changeNote, setChangeNote] = useState('')
  const [showStrategy, setShowStrategy] = useState(false)

  const allFields = Object.values(fields).flat()
  const unresolvedCount = allFields.filter((field) => field.status).length
  const missingCount = allFields.filter((field) => field.status === 'Missing input').length
  const decisionCount = allFields.filter((field) => field.status === 'Needs decision').length
  const suggestionCount = allFields.filter((field) => field.status === 'Agent suggestion').length
  const editedCount = allFields.filter((field) => field.source === 'human edit').length
  const canPublish = unresolvedCount === 0 && Boolean(changeNote.trim())

  function matchesFilter(field: Field) {
    if (filter === 'All') return true
    if (filter === 'Edited') return field.source === 'human edit'
    return field.status === filter
  }

  function beginEdit(key: string, value: string) {
    setEditing(key)
    setDraftValue(value)
  }

  function saveField(horizon: Horizon, index: number) {
    setFields((current) => ({
      ...current,
      [horizon]: current[horizon].map((field, fieldIndex) => fieldIndex === index
        ? { ...field, value: draftValue, source: 'human edit', status: undefined }
        : field),
    }))
    setEditing(null)
  }

  function applySuggestion() {
    if (!agentCanApply) return
    setFields((current) => ({
      ...current,
      Next: current.Next.map((field) => field.label === 'Desired outcome'
        ? { ...field, value: 'Product teams publish a trusted, versioned roadmap that aligns delivery decisions to mission outcomes.', source: 'agent inference', status: 'Needs decision' }
        : field),
    }))
  }

  function focusBlockers() {
    if (unresolvedCount === 0) {
      document.querySelector('#change-note')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setFilter(missingCount > 0 ? 'Missing input' : 'Needs decision')
    document.querySelector('.resolution-queue')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return <main className={`app-shell ${prototypeTheme}`} data-astryx-theme={prototypeTheme === 'astryx' ? 'stone' : undefined} data-theme={isDarkMode ? 'dark' : 'light'}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">R</span><span>Roadmaps</span><span className="prototype-label">Prototype</span></div>
      <div className="topbar-context"><span>1st SFC · Team Boardroom</span><span className="live-dot" /> Local session</div>
      <button className="mode-toggle" onClick={() => setIsDarkMode((current) => !current)}>{isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}</button>
    </header>

    <nav className="prototype-switcher" aria-label="Design system prototypes">
      {(['linear', 'material3', 'astryx'] as PrototypeTheme[]).map((theme) => <button key={theme} className={prototypeTheme === theme ? 'active' : ''} aria-current={prototypeTheme === theme ? 'page' : undefined} onClick={() => setPrototypeTheme(theme)}>{theme === 'material3' ? 'Material 3' : theme[0].toUpperCase() + theme.slice(1)}</button>)}
    </nav>

    <section className="workspace-header">
      <div className="workspace-identity">
        <span className="workspace-context">Q1 2027 roadmap</span>
        <h1>Mission Enablement</h1>
        <p><span className="mono">Draft v0.3</span><span>Saved just now</span></p>
      </div>
      <div className="publication-control">
        <div className="publication-copy">
          <strong>{unresolvedCount ? `${unresolvedCount} decisions required before publishing` : changeNote.trim() ? 'Ready to publish' : 'Add a change note to publish'}</strong>
          <span>{unresolvedCount ? 'Resolve required roadmap work, then add a change note.' : !changeNote.trim() ? 'The roadmap is resolved. Document this version before publishing.' : 'All required work is complete.'}</span>
          {!canPublish && <button className="inline-action" onClick={focusBlockers}>{unresolvedCount ? 'View blocking items' : 'Add change note'}</button>}
        </div>
        <div className="header-actions">
          <button className="button secondary" onClick={() => setShowStrategy(!showStrategy)}>Strategy view</button>
          <button className="button publish" disabled={!canPublish}>Publish version</button>
        </div>
      </div>
    </section>

    {showStrategy && <section className="strategy-card"><strong>Next quarter strategy</strong><p>Establish a shared, versioned roadmap record so teams can make delivery decisions from current context.</p><button className="inline-action" onClick={() => setShowStrategy(false)}>Close</button></section>}

    <section className="resolution-queue" aria-labelledby="resolution-title">
      <div className="resolution-summary">
        <div><h2 id="resolution-title">{unresolvedCount} items require resolution</h2></div>
        <dl>
          <div><dt>Missing inputs</dt><dd>{missingCount}</dd></div>
          <div><dt>Product decisions</dt><dd>{decisionCount}</dd></div>
          <div><dt>Agent suggestions</dt><dd>{suggestionCount}</dd></div>
        </dl>
      </div>
      <div className="filter-row" role="group" aria-label="Filter roadmap items">
        {filters.map((item) => {
          const count = item === 'All' ? allFields.length : item === 'Needs decision' ? decisionCount : item === 'Missing input' ? missingCount : item === 'Agent suggestion' ? suggestionCount : editedCount
          return <button key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}<span>{count}</span></button>
        })}
      </div>
    </section>

    <div className={`workbench ${agentPanelOpen ? 'agent-open' : ''}`}>
      <section className="editor-panel" aria-label="Roadmap editor">
        <section className="recommendation">
          <div><h2>Persevere</h2><p>Continue building the shared roadmap record while validating adoption with the pilot cohort.</p></div>
          <span className="status-badge ready">Ready</span>
        </section>

        <section className="mission"><h2>Mission impact</h2><p>Improve how product teams communicate intent, evidence, and delivery tradeoffs across the organization.</p><span className="provenance">From deck</span></section>

        <div className="roadmap-overview" aria-label="Now Next Later roadmap">
          {(Object.keys(fields) as Horizon[]).map((horizon) => {
            const visibleFields = fields[horizon].map((field, index) => ({ field, index })).filter(({ field }) => matchesFilter(field))
            const horizonUnresolved = fields[horizon].filter((field) => field.status).length
            return <section className="horizon-column" key={horizon}>
              <div className="horizon-column-head">
                <div><div className="horizon-title"><h2>{horizon}</h2>{horizonUnresolved > 0 && <span>{horizonUnresolved} unresolved</span>}</div><h3>{horizonDetails[horizon].title}</h3><p>{horizonDetails[horizon].purpose}</p></div>
              </div>
              <div className="field-list">
                {visibleFields.map(({ field, index }) => {
                  const key = `${horizon}-${index}`
                  const isEditing = editing === key
                  return <article className={`roadmap-field ${field.status ? 'flagged' : ''} ${field.label === 'Desired outcome' ? 'outcome' : ''}`} key={field.label} data-status={field.status}>
                    <div className="field-heading"><h4>{field.label}</h4><button className="edit-button" aria-label={`Edit ${horizon} ${field.label}`} onClick={() => beginEdit(key, field.value)}>Edit</button></div>
                    {isEditing ? <div className="edit-area"><textarea autoFocus aria-label={`Editing ${horizon} ${field.label}`} value={draftValue} onChange={(event) => setDraftValue(event.target.value)} rows={field.label === 'Desired outcome' ? 4 : 3} /><div><button className="button small" onClick={() => saveField(horizon, index)}>Save</button><button className="inline-action" onClick={() => setEditing(null)}>Cancel</button></div></div>
                      : field.metric ? <div className="metric-grid">{Object.entries(field.metric).map(([label, value]) => <div key={label}><span>{label[0].toUpperCase() + label.slice(1)}</span><strong className={value === 'Missing input' ? 'missing-value' : ''}>{value}</strong></div>)}</div>
                        : <p className="field-value">{field.value}</p>}
                    <div className="field-meta"><span className="provenance">{sourceLabels[field.source]}</span><span className={`status-badge ${field.status ? field.status.toLowerCase().replace(' ', '-') : 'ready'}`}>{field.status ?? 'Ready'}</span></div>
                    {field.status === 'Agent suggestion' && <p className="inline-recommendation"><span>Agent recommendation</span> Measure how often leaders use this roadmap without reconciling a slide deck.</p>}
                  </article>
                })}
                {visibleFields.length === 0 && <div className="empty-filter">No {filter.toLowerCase()} items in {horizon}.</div>}
              </div>
            </section>
          })}
        </div>

        <section className="publish-note" id="change-note"><div><h2>Change note</h2><p>Summarize what changed and why.</p></div><textarea aria-label="Change note" value={changeNote} onChange={(event) => setChangeNote(event.target.value)} placeholder="Describe this roadmap version..." rows={3} /></section>
      </section>

      {agentPanelOpen ? <aside className="agent-panel" aria-label="Agent review panel">
        <div className="panel-heading"><div><h2>Roadmap review</h2></div><button className="icon-button" aria-label="Close agent review" onClick={() => setAgentPanelOpen(false)}>×</button></div>
        <div className="agent-priority"><span className="status-badge needs-decision">Highest priority</span><strong>Define a measurable end state for the Next outcome.</strong></div>
        <div className="conversation">
          <article className="message"><div className="message-meta"><span className="agent-icon">D</span><strong>Director</strong><time>Now</time></div><p>The <strong>Next</strong> outcome needs a measurable end state, not a list of features.</p></article>
          <article className="message"><div className="message-meta"><span className="agent-icon">P</span><strong>Product</strong></div><p>What behavior will tell us this roadmap replaced the slide handoff?</p><button className="inline-action" onClick={() => setChallengeResolved(true)}>Decision made</button></article>
          {challengeResolved && <div className="decision-record"><strong>Decision recorded</strong><p>PM will define a measure before publishing.</p></div>}
          <article className="suggestion"><strong>Suggested revision</strong><p>Product teams publish a trusted, versioned roadmap that aligns delivery decisions to mission outcomes.</p><div><button className="button small" onClick={applySuggestion} disabled={!agentCanApply}>Apply to draft</button><button className="inline-action">Dismiss</button></div></article>
        </div>
        <label className="agent-permission"><input type="checkbox" checked={agentCanApply} onChange={(event) => setAgentCanApply(event.target.checked)} /><span><strong>Allow agent changes</strong><small>Agents can apply suggestions to fields you have not edited.</small></span></label>
        <div className="composer"><input aria-label="Message agent team" placeholder="Reply to the team..." /><button aria-label="Send message">↑</button></div>
      </aside> : <aside className="agent-summary" aria-label="Agent review summary">
        <div><h2>Agent review · {suggestionCount + decisionCount} open</h2><strong>Define a measurable end state for the Next outcome.</strong></div>
        <button className="button secondary" onClick={() => setAgentPanelOpen(true)}>Open review</button>
      </aside>}
    </div>

    <footer><span><b>{unresolvedCount}</b> unresolved roadmap items</span><span>Agents draft. Humans decide.</span></footer>
  </main>
}

export default App
