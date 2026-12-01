import { useState } from 'react'

type Source = 'deck' | 'pm answer' | 'agent inference' | 'human edit'
type Horizon = 'Now' | 'Next' | 'Later'
type PrototypeTheme = 'linear' | 'material3' | 'astryx'
type ReviewState = 'Needs decision' | 'Missing input' | 'Agent suggestion'
type Filter = 'All' | ReviewState | 'Edited'
type RailTab = 'publish' | 'agent'
type MetricValues = { baseline: string; current: string; goal: string }
type Field = {
  label: string
  value: string
  source: Source
  status?: ReviewState
  metric?: MetricValues
  recommendation?: string
}

const sourceLabels: Record<Source, string> = {
  deck: 'From deck',
  'pm answer': 'PM answer',
  'agent inference': 'Agent inference',
  'human edit': 'Edited',
}

const statusKeys: Record<ReviewState, string> = {
  'Needs decision': 'needs-decision',
  'Missing input': 'missing-input',
  'Agent suggestion': 'agent-suggestion',
}

const horizons: Horizon[] = ['Now', 'Next', 'Later']

const horizonDetails: Record<Horizon, { title: string; purpose: string }> = {
  Now: { title: 'Establish trust', purpose: 'Make the current delivery picture reliable.' },
  Next: { title: 'Prove the shared record', purpose: 'Replace slide handoffs with one working plan.' },
  Later: { title: 'Scale the context', purpose: 'Connect decisions across products and quarters.' },
}

const initialFields: Record<Horizon, Field[]> = {
  Now: [
    { label: 'Desired outcome', value: 'Give unit leaders a current, trusted delivery picture.', source: 'deck' },
    { label: 'User problem', value: 'Leaders reconcile updates across status decks and email.', source: 'deck' },
    { label: 'Metric', value: 'Define a measurable signal for roadmap trust.', source: 'agent inference', status: 'Agent suggestion', metric: { baseline: 'Missing input', current: 'Weekly reconciliation', goal: 'One trusted view' }, recommendation: 'Measure how often leaders use this roadmap without reconciling a slide deck.' },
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

const iconProps = { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

function StatusIcon({ status }: { status?: ReviewState }) {
  if (status === 'Needs decision') return <svg {...iconProps}><path d="M12 3l9 9-9 9-9-9z" /></svg>
  if (status === 'Missing input') return <svg {...iconProps}><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></svg>
  if (status === 'Agent suggestion') return <svg {...iconProps}><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><circle cx="12" cy="12" r="2" /></svg>
  return <svg {...iconProps} strokeWidth={2.4}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
}

function StatusBadge({ status }: { status: ReviewState }) {
  return <span className={`status-badge ${statusKeys[status]}`}><StatusIcon status={status} />{status}</span>
}

function PanelIcon({ direction }: { direction: 'open' | 'close' }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d={direction === 'close' ? 'M15 4v16M9 10l2 2-2 2' : 'M15 4v16M11 10l-2 2 2 2'} /></svg>
}

function App() {
  const [prototypeTheme, setPrototypeTheme] = useState<PrototypeTheme>('linear')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [fields, setFields] = useState(initialFields)
  const [filter, setFilter] = useState<Filter>('All')
  const [editing, setEditing] = useState<string | null>(null)
  const [draftValue, setDraftValue] = useState('')
  const [railOpen, setRailOpen] = useState(true)
  const [railTab, setRailTab] = useState<RailTab>('publish')
  const [agentCanApply, setAgentCanApply] = useState(false)
  const [challengeResolved, setChallengeResolved] = useState(false)
  const [suggestionDismissed, setSuggestionDismissed] = useState(false)
  const [changeNote, setChangeNote] = useState('')
  const [showStrategy, setShowStrategy] = useState(false)

  const allFields = horizons.flatMap((horizon) => fields[horizon].map((field, index) => ({ horizon, index, field })))
  const unresolved = allFields.filter(({ field }) => field.status)
  const unresolvedCount = unresolved.length
  const missingCount = allFields.filter(({ field }) => field.status === 'Missing input').length
  const decisionCount = allFields.filter(({ field }) => field.status === 'Needs decision').length
  const suggestionCount = allFields.filter(({ field }) => field.status === 'Agent suggestion').length
  const editedCount = allFields.filter(({ field }) => field.source === 'human edit').length
  const readyCount = allFields.length - unresolvedCount
  const hasNote = Boolean(changeNote.trim())
  const canPublish = unresolvedCount === 0 && hasNote
  const filterCounts: Record<Filter, number> = { All: allFields.length, 'Needs decision': decisionCount, 'Missing input': missingCount, 'Agent suggestion': suggestionCount, Edited: editedCount }
  const matchingCount = allFields.filter(({ field }) => matchesFilter(field)).length

  const headline = unresolvedCount
    ? `${unresolvedCount} ${unresolvedCount === 1 ? 'item' : 'items'} to resolve before publishing`
    : hasNote ? 'Ready to publish' : 'Add a change note to publish'
  const publishReason = unresolvedCount
    ? `Resolve ${unresolvedCount} ${unresolvedCount === 1 ? 'item' : 'items'}${hasNote ? '' : ' and add a change note'} to publish.`
    : hasNote ? 'All required work is complete.' : 'The roadmap is resolved. Add a change note to publish.'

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
        ? { ...field, value: draftValue, source: 'human edit', status: undefined, recommendation: undefined }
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

  function openRail(tab: RailTab) {
    setRailOpen(true)
    setRailTab(tab)
  }

  function focusBlockers() {
    openRail('publish')
    requestAnimationFrame(() => {
      const target = unresolvedCount ? document.querySelector<HTMLElement>('.blocker-list button') : document.querySelector<HTMLElement>('#change-note')
      target?.focus()
    })
  }

  function goToField(horizon: Horizon, index: number, status: ReviewState) {
    setFilter(status)
    requestAnimationFrame(() => {
      const card = document.getElementById(`field-${horizon}-${index}`)
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      card?.querySelector<HTMLElement>('.edit-button')?.focus({ preventScroll: true })
    })
  }

  // Cards are laid out row-major so every row of the board shares one height across Now, Next and Later.
  const rowCount = Math.max(...horizons.map((horizon) => fields[horizon].length))
  const boardCards = Array.from({ length: rowCount }, (_, row) => horizons.map((horizon) => ({ horizon, row }))).flat()

  return <main className={`app-shell ${prototypeTheme}`} data-astryx-theme={prototypeTheme === 'astryx' ? 'stone' : undefined} data-theme={isDarkMode ? 'dark' : 'light'}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">R</span><span>Roadmaps</span><span className="brand-divider" aria-hidden="true">/</span><span className="topbar-context">1st SFC · Team Boardroom</span><span className="live-dot" aria-hidden="true" /><span className="topbar-context">Local session</span></div>
      <div className="topbar-actions">
        <nav className="prototype-switcher" aria-label="Design system prototypes">
          {(['linear', 'material3', 'astryx'] as PrototypeTheme[]).map((theme) => <button key={theme} className={prototypeTheme === theme ? 'active' : ''} aria-current={prototypeTheme === theme ? 'page' : undefined} onClick={() => setPrototypeTheme(theme)}>{theme === 'material3' ? 'Material 3' : theme[0].toUpperCase() + theme.slice(1)}</button>)}
        </nav>
        <button className="mode-toggle" onClick={() => setIsDarkMode((current) => !current)}>{isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}</button>
      </div>
    </header>

    <div className={`workbench ${railOpen ? 'rail-open' : 'rail-closed'}`}>
      <div className="workspace">
        <section className="workspace-header">
          <div className="workspace-identity">
            <span className="workspace-context">Q1 2027 roadmap</span>
            <h1>Mission Enablement</h1>
            <p className="mono">Draft v0.3 · Saved just now</p>
          </div>
          <div className="publication-status">
            <div className="publication-copy">
              <strong>{headline}</strong>
              <div className="readiness-meter">
                <span className="meter-track" aria-hidden="true"><span className="meter-fill" style={{ width: `${Math.round((readyCount / allFields.length) * 100)}%` }} /></span>
                <span className="mono">{readyCount}/{allFields.length} ready</span>
              </div>
            </div>
            <div className="header-actions">
              <button className="button secondary" aria-expanded={showStrategy} onClick={() => setShowStrategy(!showStrategy)}>Strategy view</button>
              {!canPublish && <button className="button secondary" onClick={focusBlockers}>{unresolvedCount ? 'View blocking items' : 'Add change note'}</button>}
            </div>
            {showStrategy && <section className="strategy-card" aria-label="Strategy view"><strong>Next quarter strategy</strong><p>Establish a shared, versioned roadmap record so teams can make delivery decisions from current context.</p><button className="inline-action" onClick={() => setShowStrategy(false)}>Close</button></section>}
          </div>
        </section>

        <section className="resolution-queue" aria-label="Filter roadmap items">
          <div className="filter-row" role="group" aria-label="Filter roadmap items">
            {filters.map((item) => <button key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}<span>{filterCounts[item]}</span></button>)}
          </div>
          {filter !== 'All' && <p className="filter-hint" role="status">Showing {matchingCount} of {allFields.length} · others dimmed</p>}
        </section>

        <section className="editor-panel" aria-label="Roadmap editor">
          <div className="context-strip">
            <section className="recommendation" aria-labelledby="recommendation-title">
              <span className="context-label">PM recommendation</span>
              <h2 id="recommendation-title">Persevere</h2>
              <p>Continue building the shared roadmap record while validating adoption with the pilot cohort.</p>
            </section>
            <section className="mission" aria-labelledby="mission-title">
              <div className="context-label-row"><h2 id="mission-title" className="context-label">Mission impact</h2><span className="provenance">From deck</span></div>
              <p>Improve how product teams communicate intent, evidence, and delivery tradeoffs across the organization.</p>
            </section>
          </div>

          <div className="roadmap-board" aria-label="Now Next Later roadmap" role="group">
            {horizons.map((horizon) => {
              const open = fields[horizon].filter((field) => field.status).length
              return <div className="horizon-head" key={horizon} data-horizon={horizon}>
                <div className="horizon-title"><h2>{horizon}</h2><span className="horizon-name">{horizonDetails[horizon].title}</span>{open > 0 && <span className="horizon-count">{open} open</span>}</div>
                <p>{horizonDetails[horizon].purpose}</p>
              </div>
            })}

            {boardCards.map(({ horizon, row }) => {
              const field = fields[horizon][row]
              if (!field) return <div key={`${horizon}-${row}`} className="board-gap" aria-hidden="true" />
              const key = `${horizon}-${row}`
              const isEditing = editing === key
              const dimmed = !matchesFilter(field)
              return <article
                id={`field-${key}`}
                className={`roadmap-field ${field.label === 'Desired outcome' ? 'outcome' : ''} ${isEditing ? 'editing' : ''}`}
                key={key}
                data-horizon={horizon}
                data-status={field.status ? statusKeys[field.status] : 'ready'}
                data-dimmed={dimmed || undefined}
                aria-label={`${horizon} ${field.label}`}
              >
                <div className="field-heading">
                  <h3>{field.label}</h3>
                  <button className="edit-button" aria-label={`Edit ${horizon} ${field.label}`} title="Edit" onClick={() => beginEdit(key, field.value)}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
                  </button>
                </div>
                {isEditing ? <div className="edit-area">
                  <textarea autoFocus aria-label={`Editing ${horizon} ${field.label}`} value={draftValue} onChange={(event) => setDraftValue(event.target.value)} rows={3} />
                  <div><button className="button small" onClick={() => saveField(horizon, row)}>Save</button><button className="inline-action" onClick={() => setEditing(null)}>Cancel</button></div>
                </div>
                  : field.metric ? <dl className="metric-grid">
                    {Object.entries(field.metric).map(([label, value]) => <div key={label}><dt>{label[0].toUpperCase() + label.slice(1)}</dt><dd className={value === 'Missing input' ? 'missing-value' : ''} title={value}>{value}</dd></div>)}
                    {field.recommendation && <div className="inline-recommendation">
                      <p title={field.recommendation}><span>Agent:</span> {field.recommendation}</p>
                      <button onClick={() => openRail('agent')}>Review</button>
                    </div>}
                  </dl>
                    : <p className="field-value" title={field.value}>{field.value}</p>}
                {!isEditing && <div className="field-meta">
                  <span className="provenance">{sourceLabels[field.source]}</span>
                  {field.status ? <StatusBadge status={field.status} /> : <span className="ready-state"><StatusIcon />Ready</span>}
                </div>}
              </article>
            })}
          </div>
        </section>
      </div>

      {railOpen ? <aside className="review-rail" aria-label="Review and publish">
        <div className="rail-tabs">
          <div role="tablist" aria-label="Review panel">
            <button role="tab" id="tab-publish" aria-controls="panel-publish" aria-selected={railTab === 'publish'} onClick={() => setRailTab('publish')}>Publish checklist</button>
            <button role="tab" id="tab-agent" aria-controls="panel-agent" aria-selected={railTab === 'agent'} onClick={() => setRailTab('agent')}>Agent review <span className="tab-count">{suggestionCount + decisionCount}</span></button>
          </div>
          <button className="icon-button" aria-label="Collapse review panel" onClick={() => setRailOpen(false)}><PanelIcon direction="close" /></button>
        </div>

        {railTab === 'publish' ? <div className="rail-body" role="tabpanel" id="panel-publish" aria-labelledby="tab-publish">
          <div className="rail-heading">
            <h2>{unresolvedCount ? `${unresolvedCount} ${unresolvedCount === 1 ? 'item blocks' : 'items block'} publishing` : 'No blocking items'}</h2>
            <p>{unresolvedCount ? 'Select an item to jump to it on the board.' : 'Every roadmap item is resolved.'}</p>
          </div>
          {unresolvedCount > 0 && <ul className="blocker-list">
            {unresolved.map(({ horizon, index, field }) => <li key={`${horizon}-${index}`}>
              <button onClick={() => goToField(horizon, index, field.status!)}>
                <span className={`status-icon ${statusKeys[field.status!]}`}><StatusIcon status={field.status} /></span>
                <span><strong>{horizon} · {field.label}</strong><span>{field.status}</span></span>
              </button>
            </li>)}
          </ul>}
          <div className="publish-note">
            <label htmlFor="change-note"><span>Change note</span><span className="required">Required</span></label>
            <textarea id="change-note" value={changeNote} onChange={(event) => setChangeNote(event.target.value)} placeholder="What changed in this version, and why?" rows={4} />
          </div>
          <div className="publish-footer">
            <button className="button publish" disabled={!canPublish} aria-describedby="publish-reason">Publish version</button>
            <p id="publish-reason">{publishReason}</p>
          </div>
        </div>
          : <div className="rail-body" role="tabpanel" id="panel-agent" aria-labelledby="tab-agent">
            <div className="agent-priority"><span>Highest priority · Next</span><strong>Define a measurable end state for the Next outcome.</strong></div>
            <div className="conversation">
              <article className="message"><div className="message-meta"><span className="agent-icon" aria-hidden="true">D</span><strong>Director</strong><time>Now</time></div><p>The <strong>Next</strong> outcome needs a measurable end state, not a list of features.</p></article>
              <article className="message"><div className="message-meta"><span className="agent-icon" aria-hidden="true">P</span><strong>Product</strong></div><p>What behavior will tell us this roadmap replaced the slide handoff?</p>{!challengeResolved && <button className="button small" onClick={() => setChallengeResolved(true)}>Decision made</button>}</article>
              {challengeResolved && <div className="decision-record"><strong>Decision recorded</strong><p>PM will define a measure before publishing.</p></div>}
              {!suggestionDismissed && <article className="suggestion"><strong>Suggested revision · Next outcome</strong><p>Product teams publish a trusted, versioned roadmap that aligns delivery decisions to mission outcomes.</p><div><button className="button small" onClick={applySuggestion} disabled={!agentCanApply} aria-describedby={agentCanApply ? undefined : 'apply-reason'}>Apply to draft</button><button className="inline-action" onClick={() => setSuggestionDismissed(true)}>Dismiss</button></div>{!agentCanApply && <small id="apply-reason">Turn on agent changes below to apply.</small>}</article>}
            </div>
            <label className="agent-permission"><input type="checkbox" checked={agentCanApply} onChange={(event) => setAgentCanApply(event.target.checked)} /><span><strong>Allow agent changes</strong><small>Agents can apply suggestions to fields you have not edited.</small></span></label>
            <div className="composer"><input aria-label="Message agent team" placeholder="Reply to the team…" /><button aria-label="Send message"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button></div>
          </div>}
      </aside> : <aside className="review-rail collapsed" aria-label="Review and publish (collapsed)">
        <button className="icon-button" aria-label={`Open review panel, ${unresolvedCount} items block publishing`} onClick={() => setRailOpen(true)}><PanelIcon direction="open" /></button>
        {unresolvedCount > 0 && <span className="rail-count">{unresolvedCount}</span>}
      </aside>}
    </div>
  </main>
}

export default App
