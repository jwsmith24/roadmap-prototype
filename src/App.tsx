import { useState } from 'react'

type Source = 'agent inference' | 'source roadmap' | 'human edit'
type HorizonName = 'Now' | 'Next' | 'Later'
type PrototypeTheme = 'linear' | 'material3' | 'astryx'
type ReviewState = 'Needs decision' | 'Missing input' | 'Agent suggestion'
type Filter = 'All' | ReviewState | 'Edited'
type RailTab = 'publish' | 'agent'
type MetricKey = 'baseline' | 'current' | 'goal'

type AuthoredValue = {
  id: string
  value: string
  source: Source
  status?: ReviewState
}

type Horizon = {
  name: HorizonName
  subtitle: AuthoredValue
  purpose: AuthoredValue
  outcome: AuthoredValue
  assumptions: AuthoredValue[]
  metrics: Record<MetricKey, AuthoredValue>
  outputs: AuthoredValue[]
  outputsNote?: AuthoredValue
}

type Roadmap = {
  title: AuthoredValue
  period: AuthoredValue
  vision: AuthoredValue
  problem: AuthoredValue
  mission: AuthoredValue
  horizons: Horizon[]
}

type FieldRef = {
  id: string
  label: string
  editLabel: string
  location: string
  value: string
  source: Source
  status?: ReviewState
  emptyList?: { horizon: HorizonName; kind: 'assumptions' | 'outputs' }
}

const inferred = (id: string, value: string): AuthoredValue => ({ id, value, source: 'agent inference', status: 'Agent suggestion' })
const supplied = (id: string, value: string): AuthoredValue => ({ id, value, source: 'source roadmap' })

const initialRoadmap: Roadmap = {
  title: inferred('roadmap-title', 'Tactical Airspace Visibility'),
  period: inferred('roadmap-period', 'Current roadmap'),
  vision: inferred('context-vision', 'A shared tactical air picture where pilots, sUAS operators, planners, and other airspace effectors can see and coordinate active assets from trusted, timely data.'),
  problem: inferred('context-problem', 'UAS launch reports, positions, and operational context are fragmented across manual workflows and disconnected tools, forcing teams to rely on voice, chat, and reconciliation for airspace awareness.'),
  mission: supplied('context-mission', 'Increase airframe visibility for pilots, sUAS operators, and planners to enable dynamic airspace management at the tactical level.'),
  horizons: [
    {
      name: 'Now',
      subtitle: inferred('now-subtitle', 'Standardize TAK reporting'),
      purpose: inferred('now-purpose', 'Make sUAS launches and operating areas visible across TAK without voice or chat dependency.'),
      outcome: supplied('now-outcome', 'sUAS operations are visible across the TAK network via standardized launch reports, SAI geofencing, and CoT-based position data — enabling airspace coordination without voice/chat dependency.'),
      assumptions: [
        supplied('now-assumption-1', 'Operators will consistently use the automated report feature.'),
        supplied('now-assumption-2', 'Recipients will read the reports via Geochat.'),
      ],
      metrics: {
        baseline: supplied('now-metric-baseline', 'Less than 5% UAS launch visibility'),
        current: supplied('now-metric-current', 'Less than 5% UAS launch visibility'),
        goal: supplied('now-metric-goal', '90% of UAS launches are visible through the ATAK chat feature'),
      },
      outputs: [
        supplied('now-output-1', 'Standardized Launch Reports'),
        supplied('now-output-2', 'SAI Location Broadcasting (std CoT)'),
        supplied('now-output-3', 'Operator AO Visualization'),
        supplied('now-output-4', 'Role-agnostic Home Screen'),
      ],
    },
    {
      name: 'Next',
      subtitle: inferred('next-subtitle', 'Automate the MSS air picture'),
      purpose: inferred('next-purpose', 'Move TALON launch reports into the MSS COP without manual entry.'),
      outcome: supplied('next-outcome', 'Brigade air planners have visibility of UAS operator launch points, area of interest (AOI), and active aircraft within MSS to support airspace awareness and planning.'),
      assumptions: [
        supplied('next-assumption-1', 'MSS can ingest and display UAS data and reports.'),
        supplied('next-assumption-2', 'MSS dashboards are used to augment, not replace, existing air COP tools.'),
      ],
      metrics: {
        baseline: supplied('next-metric-baseline', 'No centralized view of UAS reports or broadcast aircraft positions'),
        current: supplied('next-metric-current', '100% of UAS Launch reports in MSS were manually inputted from TAK'),
        goal: supplied('next-metric-goal', '100% of TALON-reported UAS launches are automatically reflected in the MSS COP with no manual entry required.'),
      },
      outputs: [
        supplied('next-output-1', 'TAK-to-MSS Data Ingestion'),
        supplied('next-output-2', 'UAS Operations Table View'),
        supplied('next-output-3', 'UAS Operations Map View'),
        supplied('next-output-4', 'Time-filtered TALON View'),
      ],
    },
    {
      name: 'Later',
      subtitle: inferred('later-subtitle', 'Expose real-time UAS tracks'),
      purpose: inferred('later-purpose', 'Give pilots and staff planners timely UAS location and flight data.'),
      outcome: supplied('later-outcome', 'Pilots and Staff Officers have real-time visibility of UAS asset locations and flight data. Other airspace effector personas served by existing data.'),
      assumptions: [
        supplied('later-assumption-1', 'DIV TAK Server will be set up and functional'),
        supplied('later-assumption-2', 'Technical/Legal feasibility of ingesting UAS PLI data into TAK'),
        supplied('later-assumption-3', 'Connectivity methods support a low enough latency to depict an accurate picture of airborne sUAS tracks'),
      ],
      metrics: {
        baseline: supplied('later-metric-baseline', 'No UAS PLI data viewable by Pilots/Staff Planners'),
        current: supplied('later-metric-current', 'No UAS PLI data viewable by Pilots/Staff Planners'),
        goal: supplied('later-metric-goal', '≥80% of airborne UAS assets visible in Maven'),
      },
      outputs: [
        supplied('later-output-1', 'UAS PLI to TAK translation'),
        supplied('later-output-2', 'UAS PLI TALON Track'),
        supplied('later-output-3', 'UAS Adaptive Geofence'),
        supplied('later-output-4', 'Layered visualization capability'),
      ],
      outputsNote: supplied('later-outputs-note', '(To be defined, designed, and validated)'),
    },
  ],
}

const filters: Filter[] = ['All', 'Needs decision', 'Missing input', 'Agent suggestion', 'Edited']
const metricKeys: MetricKey[] = ['baseline', 'current', 'goal']
const sourceLabels: Record<Source, string> = { 'agent inference': 'Agent inference', 'source roadmap': 'Source roadmap', 'human edit': 'Edited' }
const statusKeys: Record<ReviewState, string> = { 'Needs decision': 'needs-decision', 'Missing input': 'missing-input', 'Agent suggestion': 'agent-suggestion' }
const iconProps = { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

function titleCase(value: string) {
  return value[0].toUpperCase() + value.slice(1)
}

function flattenRoadmap(roadmap: Roadmap): FieldRef[] {
  const refs: FieldRef[] = [
    { ...roadmap.title, label: 'Title', editLabel: 'Roadmap title', location: 'Roadmap · Title' },
    { ...roadmap.period, label: 'Period', editLabel: 'Roadmap period', location: 'Roadmap · Period' },
    { ...roadmap.vision, label: 'Product vision', editLabel: 'Roadmap Product vision', location: 'Roadmap · Product vision' },
    { ...roadmap.problem, label: 'Problem statement', editLabel: 'Roadmap Problem statement', location: 'Roadmap · Problem statement' },
    { ...roadmap.mission, label: 'Mission impact', editLabel: 'Mission impact', location: 'Roadmap · Mission impact' },
  ]

  roadmap.horizons.forEach((horizon) => {
    refs.push(
      { ...horizon.subtitle, label: 'Subtitle', editLabel: `${horizon.name} Subtitle`, location: `${horizon.name} · Subtitle` },
      { ...horizon.purpose, label: 'Purpose', editLabel: `${horizon.name} Purpose`, location: `${horizon.name} · Purpose` },
      { ...horizon.outcome, label: 'Desired outcome', editLabel: `${horizon.name} Desired outcome`, location: `${horizon.name} · Desired outcome` },
    )
    if (horizon.assumptions.length) {
      horizon.assumptions.forEach((item, index) => refs.push({ ...item, label: `Assumption ${index + 1}`, editLabel: `${horizon.name} Assumption ${index + 1}`, location: `${horizon.name} · Riskiest assumptions · ${index + 1}` }))
    } else {
      refs.push({ id: `${horizon.name.toLowerCase()}-assumptions-empty`, value: '', source: 'human edit', status: 'Missing input', label: 'Riskiest assumptions', editLabel: `${horizon.name} Riskiest assumptions`, location: `${horizon.name} · Riskiest assumptions`, emptyList: { horizon: horizon.name, kind: 'assumptions' } })
    }
    metricKeys.forEach((key) => refs.push({ ...horizon.metrics[key], label: titleCase(key), editLabel: `${horizon.name} Metric ${titleCase(key)}`, location: `${horizon.name} · Metric · ${titleCase(key)}` }))
    if (horizon.outputs.length) {
      horizon.outputs.forEach((item, index) => refs.push({ ...item, label: `Output ${index + 1}`, editLabel: `${horizon.name} Output ${index + 1}`, location: `${horizon.name} · Outputs · ${index + 1}` }))
    } else {
      refs.push({ id: `${horizon.name.toLowerCase()}-outputs-empty`, value: '', source: 'human edit', status: 'Missing input', label: 'Outputs', editLabel: `${horizon.name} Outputs`, location: `${horizon.name} · Outputs`, emptyList: { horizon: horizon.name, kind: 'outputs' } })
    }
    if (horizon.outputsNote) refs.push({ ...horizon.outputsNote, label: 'Outputs note', editLabel: `${horizon.name} Outputs note`, location: `${horizon.name} · Outputs · Note` })
  })
  return refs
}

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

function FieldEditor({ field, draftValue, onSave, onCancel, rows = 3 }: {
  field: FieldRef
  draftValue: string
  onSave: (value: string) => void
  onCancel: () => void
  rows?: number
}) {
  const [value, setValue] = useState(draftValue)

  return <div className="edit-area">
    <textarea autoFocus aria-label={`Editing ${field.editLabel}`} value={value} onChange={(event) => setValue(event.target.value)} rows={rows} />
    <div><button className="button small" onClick={() => onSave(value)} aria-label={`Save ${field.editLabel}`}>Save</button><button className="inline-action" onClick={onCancel}>Cancel</button></div>
  </div>
}

function App() {
  const [prototypeTheme, setPrototypeTheme] = useState<PrototypeTheme>('linear')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [roadmap, setRoadmap] = useState(initialRoadmap)
  const [filter, setFilter] = useState<Filter>('All')
  const [editing, setEditing] = useState<string | null>(null)
  const [draftValue, setDraftValue] = useState('')
  const [railOpen, setRailOpen] = useState(true)
  const [railTab, setRailTab] = useState<RailTab>('publish')
  const [selectedId, setSelectedId] = useState('roadmap-title')
  const [changeNote, setChangeNote] = useState('')
  const [acceptedCount, setAcceptedCount] = useState(0)
  const [nextId, setNextId] = useState(1)

  const allFields = flattenRoadmap(roadmap)
  const unresolved = allFields.filter((field) => field.status)
  const selected = allFields.find((field) => field.id === selectedId) ?? unresolved[0] ?? allFields[0]
  const unresolvedCount = unresolved.length
  const readyCount = allFields.length - unresolvedCount
  const hasNote = Boolean(changeNote.trim())
  const canPublish = unresolvedCount === 0 && hasNote

  function matchesFilter(field: FieldRef) {
    if (filter === 'All') return true
    if (filter === 'Edited') return field.source === 'human edit'
    return field.status === filter
  }

  const counts: Record<Filter, number> = {
    All: allFields.length,
    'Needs decision': allFields.filter((field) => field.status === 'Needs decision').length,
    'Missing input': allFields.filter((field) => field.status === 'Missing input').length,
    'Agent suggestion': allFields.filter((field) => field.status === 'Agent suggestion').length,
    Edited: allFields.filter((field) => field.source === 'human edit').length,
  }
  const matchingCount = allFields.filter(matchesFilter).length
  const headline = unresolvedCount ? `${unresolvedCount} ${unresolvedCount === 1 ? 'item' : 'items'} to resolve before publishing` : hasNote ? 'Ready to publish' : 'Add a change note to publish'
  const publishReason = unresolvedCount
    ? `Resolve ${unresolvedCount} ${unresolvedCount === 1 ? 'item' : 'items'}${hasNote ? '' : ' and add a change note'} to publish.`
    : hasNote ? 'All required work is complete.' : 'The roadmap is resolved. Add a change note to publish.'

  function updateValue(id: string, updater: (value: AuthoredValue) => AuthoredValue) {
    const update = (value: AuthoredValue) => value.id === id ? updater(value) : value
    setRoadmap((current) => ({
      ...current,
      title: update(current.title),
      period: update(current.period),
      vision: update(current.vision),
      problem: update(current.problem),
      mission: update(current.mission),
      horizons: current.horizons.map((horizon) => ({
        ...horizon,
        subtitle: update(horizon.subtitle),
        purpose: update(horizon.purpose),
        outcome: update(horizon.outcome),
        assumptions: horizon.assumptions.map(update),
        metrics: { baseline: update(horizon.metrics.baseline), current: update(horizon.metrics.current), goal: update(horizon.metrics.goal) },
        outputs: horizon.outputs.map(update),
        outputsNote: horizon.outputsNote ? update(horizon.outputsNote) : undefined,
      })),
    }))
  }

  function beginEdit(field: FieldRef) {
    setEditing(field.id)
    setDraftValue(field.value)
  }

  function saveField(field: FieldRef, value: string) {
    updateValue(field.id, (current) => ({ ...current, value, source: 'human edit', status: value.trim() ? undefined : 'Missing input' }))
    setEditing(null)
  }

  function acceptField(field: FieldRef) {
    updateValue(field.id, (current) => ({ ...current, status: undefined }))
    setAcceptedCount((count) => count + 1)
  }

  function addItem(horizonName: HorizonName, kind: 'assumptions' | 'outputs') {
    const singular = kind === 'assumptions' ? 'assumption' : 'output'
    const id = `${horizonName.toLowerCase()}-${singular}-new-${nextId}`
    setNextId((value) => value + 1)
    setRoadmap((current) => ({ ...current, horizons: current.horizons.map((horizon) => horizon.name === horizonName ? { ...horizon, [kind]: [...horizon[kind], { id, value: '', source: 'human edit', status: 'Missing input' }] } : horizon) }))
    setEditing(id)
    setDraftValue('')
  }

  function removeItem(horizonName: HorizonName, kind: 'assumptions' | 'outputs', id: string) {
    setRoadmap((current) => ({ ...current, horizons: current.horizons.map((horizon) => horizon.name === horizonName ? { ...horizon, [kind]: horizon[kind].filter((item) => item.id !== id) } : horizon) }))
    if (editing === id) setEditing(null)
  }

  function openReview(field: FieldRef) {
    setSelectedId(field.id)
    setRailOpen(true)
    setRailTab('agent')
  }

  function goToField(field: FieldRef) {
    setFilter(field.status ?? 'All')
    openReview(field)
    requestAnimationFrame(() => {
      const target = document.getElementById(`field-${field.id}`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      target?.querySelector<HTMLElement>('.field-focus')?.focus({ preventScroll: true })
    })
  }

  function focusBlockers() {
    setRailOpen(true)
    setRailTab('publish')
    requestAnimationFrame(() => document.querySelector<HTMLElement>(unresolvedCount ? '.blocker-list button' : '#change-note')?.focus())
  }

  function ValueActions({ field, compact = false }: { field: FieldRef; compact?: boolean }) {
    return <div className={`value-actions ${compact ? 'compact' : ''}`}>
      {field.status === 'Agent suggestion' && <button className="inline-action accept-action" onClick={() => acceptField(field)} aria-label={`Accept ${field.editLabel}`}>Accept</button>}
      {field.status && <button className="inline-action review-action" onClick={() => openReview(field)} aria-label={`Review ${field.editLabel}`}>Review</button>}
      <button className="edit-button field-focus" aria-label={`Edit ${field.editLabel}`} title="Edit" onClick={() => beginEdit(field)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
      </button>
    </div>
  }

  function Meta({ field }: { field: FieldRef }) {
    return <div className="field-meta"><span className="provenance">{sourceLabels[field.source]}</span>{field.status ? <StatusBadge status={field.status} /> : <span className="ready-state"><StatusIcon />Ready</span>}</div>
  }

  function ScalarCard({ field, className = '' }: { field: FieldRef; className?: string }) {
    const dimmed = !matchesFilter(field)
    return <article id={`field-${field.id}`} className={`roadmap-field ${className} ${editing === field.id ? 'editing' : ''}`} data-status={field.status ? statusKeys[field.status] : 'ready'} data-dimmed={dimmed || undefined} aria-label={field.editLabel}>
      <div className="field-heading"><h3>{field.label}</h3><ValueActions field={field} /></div>
      {editing === field.id ? <FieldEditor field={field} draftValue={draftValue} onSave={(value) => saveField(field, value)} onCancel={() => setEditing(null)} /> : <p className={`field-value ${field.value.trim() ? '' : 'missing-value'}`}>{field.value.trim() || 'Missing input'}</p>}
      {editing !== field.id && <Meta field={field} />}
    </article>
  }

  function ListCard({ horizon, kind }: { horizon: Horizon; kind: 'assumptions' | 'outputs' }) {
    const items = horizon[kind]
    const label = kind === 'assumptions' ? 'Riskiest assumptions' : 'Outputs'
    const singular = kind === 'assumptions' ? 'Assumption' : 'Output'
    const refs = allFields.filter((field) => items.some((item) => item.id === field.id))
    const emptyRef = allFields.find((field) => field.emptyList?.horizon === horizon.name && field.emptyList.kind === kind)
    const relevant = items.length ? refs : emptyRef ? [emptyRef] : []
    const dimmed = !relevant.some(matchesFilter)
    return <article id={emptyRef ? `field-${emptyRef.id}` : undefined} className={`roadmap-field list-card ${horizon.name === 'Later' && kind === 'outputs' ? 'later-output-card' : ''}`} data-dimmed={dimmed || undefined} aria-label={`${horizon.name} ${label}`}>
      <div className="field-heading"><h3>{label}</h3><button className="inline-action add-action field-focus" onClick={() => addItem(horizon.name, kind)} aria-label={`Add ${horizon.name} ${singular}`}>Add item</button></div>
      {items.length ? <ol className="authored-list">{items.map((item, index) => {
        const field = refs.find((candidate) => candidate.id === item.id)!
        return <li id={`field-${field.id}`} key={field.id} data-status={field.status ? statusKeys[field.status] : 'ready'} data-dimmed={!matchesFilter(field) || undefined}>
          {editing === field.id ? <FieldEditor field={field} draftValue={draftValue} onSave={(value) => saveField(field, value)} onCancel={() => setEditing(null)} rows={2} /> : <><span className={field.value.trim() ? '' : 'missing-value'}>{field.value.trim() || 'Missing input'}</span><div className="list-actions"><ValueActions field={field} compact /><button className="edit-button remove-action" onClick={() => removeItem(horizon.name, kind, field.id)} aria-label={`Remove ${horizon.name} ${singular} ${index + 1}`}>×</button></div></>}
          {editing !== field.id && <Meta field={field} />}
        </li>
      })}</ol> : <div className="empty-list"><p>No {kind} yet.</p>{emptyRef && <><StatusBadge status="Missing input" /><button className="inline-action review-action" onClick={() => openReview(emptyRef)}>Review</button></>}</div>}
      {horizon.outputsNote && kind === 'outputs' && (() => {
        const note = allFields.find((field) => field.id === horizon.outputsNote!.id)!
        return <div id={`field-${note.id}`} className="outputs-note" data-dimmed={!matchesFilter(note) || undefined}>
          <div className="note-heading"><span>Note</span><ValueActions field={note} compact /></div>
          {editing === note.id ? <FieldEditor field={note} draftValue={draftValue} onSave={(value) => saveField(note, value)} onCancel={() => setEditing(null)} rows={2} /> : <p className={note.value.trim() ? '' : 'missing-value'}>{note.value.trim() || 'Missing input'}</p>}
          {editing !== note.id && <Meta field={note} />}
        </div>
      })()}
    </article>
  }

  function MetricCard({ horizon }: { horizon: Horizon }) {
    const refs = metricKeys.map((key) => allFields.find((field) => field.id === horizon.metrics[key].id)!)
    const dimmed = !refs.some(matchesFilter)
    return <article className="roadmap-field metric-card" data-dimmed={dimmed || undefined} aria-label={`${horizon.name} Metrics`} role="article">
      <div className="field-heading"><h3>Metrics</h3></div>
      <div className="metric-grid" role="group" aria-label={`${horizon.name} Metrics`}>
        {refs.map((field) => <div id={`field-${field.id}`} className="metric-row" key={field.id} data-status={field.status ? statusKeys[field.status] : 'ready'} data-dimmed={!matchesFilter(field) || undefined}>
          <div className="metric-heading"><span>{field.label}</span><ValueActions field={field} compact /></div>
          {editing === field.id ? <FieldEditor field={field} draftValue={draftValue} onSave={(value) => saveField(field, value)} onCancel={() => setEditing(null)} rows={2} /> : <p className={field.value.trim() ? '' : 'missing-value'}>{field.value.trim() || 'Missing input'}</p>}
          {editing !== field.id && <Meta field={field} />}
        </div>)}
      </div>
    </article>
  }

  const identityRefs = allFields.slice(0, 2)
  const contextRefs = allFields.slice(2, 5)

  return <main className={`app-shell ${prototypeTheme}`} data-astryx-theme={prototypeTheme === 'astryx' ? 'stone' : undefined} data-theme={isDarkMode ? 'dark' : 'light'}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">R</span><span>Roadmaps</span><span className="brand-divider" aria-hidden="true">/</span><span className="topbar-context">1st SFC · Team Boardroom</span><span className="live-dot" aria-hidden="true" /><span className="topbar-context">Local session</span></div>
      <div className="topbar-actions">
        <nav className="prototype-switcher" aria-label="Design system prototypes">{(['linear', 'material3', 'astryx'] as PrototypeTheme[]).map((theme) => <button key={theme} className={prototypeTheme === theme ? 'active' : ''} aria-current={prototypeTheme === theme ? 'page' : undefined} onClick={() => setPrototypeTheme(theme)}>{theme === 'material3' ? 'Material 3' : titleCase(theme)}</button>)}</nav>
        <button className="mode-toggle" onClick={() => setIsDarkMode((current) => !current)}>{isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}</button>
      </div>
    </header>

    <div className={`workbench ${railOpen ? 'rail-open' : 'rail-closed'}`}>
      <div className="workspace">
        <section className="workspace-header">
          <div className="workspace-identity">
            <div id={`field-${identityRefs[1].id}`} className="identity-period" data-dimmed={!matchesFilter(identityRefs[1]) || undefined}>
              {editing === identityRefs[1].id ? <FieldEditor field={identityRefs[1]} draftValue={draftValue} onSave={(value) => saveField(identityRefs[1], value)} onCancel={() => setEditing(null)} rows={1} /> : <><span className={identityRefs[1].value.trim() ? 'workspace-context' : 'workspace-context missing-value'}>{identityRefs[1].value.trim() || 'Missing input'}</span><ValueActions field={identityRefs[1]} compact /></>}
            </div>
            <div id={`field-${identityRefs[0].id}`} className="identity-title" data-dimmed={!matchesFilter(identityRefs[0]) || undefined}>
              {editing === identityRefs[0].id ? <FieldEditor field={identityRefs[0]} draftValue={draftValue} onSave={(value) => saveField(identityRefs[0], value)} onCancel={() => setEditing(null)} rows={1} /> : <><h1>{identityRefs[0].value.trim() || 'Missing input'}</h1><ValueActions field={identityRefs[0]} compact /></>}
            </div>
            <p className="mono">Draft v0.1 · Saved in this session</p>
          </div>
          <div className="publication-status">
            <div className="publication-copy"><strong>{headline}</strong><div className="readiness-meter"><span className="meter-track" aria-hidden="true"><span className="meter-fill" style={{ width: `${Math.round((readyCount / allFields.length) * 100)}%` }} /></span><span className="mono">{readyCount}/{allFields.length} ready</span></div>{acceptedCount > 0 && <span className="accepted-count">{acceptedCount} inferred {acceptedCount === 1 ? 'value' : 'values'} accepted</span>}</div>
            {!canPublish && <button className="button secondary" onClick={focusBlockers}>{unresolvedCount ? 'View blocking items' : 'Add change note'}</button>}
          </div>
        </section>

        <section className="resolution-queue" aria-label="Filter roadmap items"><div className="filter-row" role="group" aria-label="Filter roadmap items">{filters.map((item) => <button key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}<span>{counts[item]}</span></button>)}</div>{filter !== 'All' && <p className="filter-hint" role="status">Showing {matchingCount} of {allFields.length} · others dimmed</p>}</section>

        <section className="editor-panel" aria-label="Roadmap editor">
          <div className="context-grid">
            <ScalarCard field={contextRefs[0]} className="vision-card" />
            <ScalarCard field={contextRefs[1]} />
            <ScalarCard field={contextRefs[2]} />
          </div>
          <div className="roadmap-board" aria-label="Now Next Later roadmap" role="group">
            {roadmap.horizons.map((horizon) => {
              const subtitle = allFields.find((field) => field.id === horizon.subtitle.id)!
              const purpose = allFields.find((field) => field.id === horizon.purpose.id)!
              const outcome = allFields.find((field) => field.id === horizon.outcome.id)!
              const open = allFields.filter((field) => field.location.startsWith(`${horizon.name} ·`) && field.status).length
              return <section className="horizon-column" key={horizon.name} aria-labelledby={`horizon-${horizon.name}`}>
                <header className="horizon-head">
                  <div className="horizon-title"><h2 id={`horizon-${horizon.name}`}>{horizon.name}</h2>{open > 0 && <span className="horizon-count">{open} open</span>}</div>
                  <div id={`field-${subtitle.id}`} className="horizon-authored" data-dimmed={!matchesFilter(subtitle) || undefined}>{editing === subtitle.id ? <FieldEditor field={subtitle} draftValue={draftValue} onSave={(value) => saveField(subtitle, value)} onCancel={() => setEditing(null)} rows={1} /> : <><strong>{subtitle.value.trim() || 'Missing input'}</strong><ValueActions field={subtitle} compact /></>}</div>
                  <div id={`field-${purpose.id}`} className="horizon-authored purpose" data-dimmed={!matchesFilter(purpose) || undefined}>{editing === purpose.id ? <FieldEditor field={purpose} draftValue={draftValue} onSave={(value) => saveField(purpose, value)} onCancel={() => setEditing(null)} rows={2} /> : <><p>{purpose.value.trim() || 'Missing input'}</p><ValueActions field={purpose} compact /></>}</div>
                </header>
                <ScalarCard field={outcome} className="outcome" />
                <ListCard horizon={horizon} kind="assumptions" />
                <MetricCard horizon={horizon} />
                <ListCard horizon={horizon} kind="outputs" />
              </section>
            })}
          </div>
        </section>
      </div>

      {railOpen ? <aside className="review-rail" aria-label="Review and publish">
        <div className="rail-tabs"><div role="tablist" aria-label="Review panel"><button role="tab" id="tab-publish" aria-controls="panel-publish" aria-selected={railTab === 'publish'} onClick={() => setRailTab('publish')}>Publish checklist</button><button role="tab" id="tab-agent" aria-controls="panel-agent" aria-selected={railTab === 'agent'} onClick={() => setRailTab('agent')}>Agent review <span className="tab-count">{unresolvedCount}</span></button></div><button className="icon-button" aria-label="Collapse review panel" onClick={() => setRailOpen(false)}><PanelIcon direction="close" /></button></div>
        {railTab === 'publish' ? <div className="rail-body" role="tabpanel" id="panel-publish" aria-labelledby="tab-publish">
          <div className="rail-heading"><h2>{unresolvedCount ? `${unresolvedCount} ${unresolvedCount === 1 ? 'item blocks' : 'items block'} publishing` : 'No blocking items'}</h2><p>{unresolvedCount ? 'Select an item to review it and jump to its field.' : 'Every authored roadmap value is resolved.'}</p></div>
          {unresolvedCount > 0 && <ul className="blocker-list">{unresolved.map((field) => <li key={field.id}><button onClick={() => goToField(field)}><span className={`status-icon ${statusKeys[field.status!]}`}><StatusIcon status={field.status} /></span><span><strong>{field.location}</strong><span>{field.status}</span></span></button></li>)}</ul>}
          <div className="publish-note"><label htmlFor="change-note"><span>Change note</span><span className="required">Required</span></label><textarea id="change-note" value={changeNote} onChange={(event) => setChangeNote(event.target.value)} placeholder="What changed in this version, and why?" rows={4} /></div>
          <div className="publish-footer"><button className="button publish" disabled={!canPublish} aria-describedby="publish-reason">Publish version</button><p id="publish-reason">{publishReason}</p></div>
        </div> : <div className="rail-body agent-review" role="tabpanel" id="panel-agent" aria-labelledby="tab-agent">
          {selected ? <><div className="rail-heading"><span className="selected-location">{selected.location}</span><h2>{selected.label}</h2></div><div className="selected-field"><p className={selected.value.trim() ? '' : 'missing-value'}>{selected.value.trim() || (selected.emptyList ? `No ${selected.emptyList.kind} yet.` : 'Missing input')}</p><dl><div><dt>Provenance</dt><dd>{sourceLabels[selected.source]}</dd></div><div><dt>Status</dt><dd>{selected.status ?? 'Ready'}</dd></div></dl></div><div className="agent-review-actions">{selected.status === 'Agent suggestion' && <button className="button" onClick={() => acceptField(selected)} aria-label={`Accept ${selected.label}`}>Accept suggestion</button>}{!selected.emptyList && <button className="button secondary" onClick={() => beginEdit(selected)}>Edit field</button>}{selected.emptyList && <button className="button secondary" onClick={() => addItem(selected.emptyList!.horizon, selected.emptyList!.kind)}>Add item</button>}</div></> : <div className="rail-heading"><h2>No field selected</h2><p>Select Review on an unresolved field.</p></div>}
        </div>}
      </aside> : <aside className="review-rail collapsed" aria-label="Review and publish (collapsed)"><button className="icon-button" aria-label={`Open review panel, ${unresolvedCount} items block publishing`} onClick={() => setRailOpen(true)}><PanelIcon direction="open" /></button>{unresolvedCount > 0 && <span className="rail-count">{unresolvedCount}</span>}</aside>}
    </div>
  </main>
}

export default App
