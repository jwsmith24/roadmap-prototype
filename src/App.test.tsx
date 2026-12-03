import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

function edit(label: string, value: string) {
  fireEvent.click(screen.getByRole('button', { name: `Edit ${label}` }))
  fireEvent.change(screen.getByRole('textbox', { name: `Editing ${label}` }), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: `Save ${label}` }))
}

describe('App', () => {
  it('renders the approved roadmap hierarchy and exact supplied seed', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Tactical Airspace Visibility', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Current roadmap')).toBeInTheDocument()
    expect(screen.getByText(/A shared tactical air picture where pilots/)).toBeInTheDocument()
    expect(screen.getByText(/Increase airframe visibility for pilots/)).toBeInTheDocument()
    expect(screen.getByText('≥80% of airborne UAS assets visible in Maven')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(15)
    expect(screen.getByText('33/43 ready')).toBeInTheDocument()
    expect(screen.getByText('10 items to resolve before publishing')).toBeInTheDocument()
  })

  it('edits and accepts inferred identity, context, and horizon values', () => {
    render(<App />)

    edit('Roadmap title', 'Tactical Airspace Coordination')
    expect(screen.getByRole('heading', { name: 'Tactical Airspace Coordination' })).toBeInTheDocument()
    expect(screen.getByText('Edited')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Accept Roadmap Product vision' }))
    fireEvent.click(screen.getByRole('button', { name: 'Accept Now Subtitle' }))
    expect(screen.getByText('2 inferred values accepted')).toBeInTheDocument()
    expect(screen.getByText('36/43 ready')).toBeInTheDocument()
  })

  it('edits metric rows independently', () => {
    render(<App />)

    edit('Next Metric Current', '75% of reports entered manually')

    expect(screen.getByText('75% of reports entered manually')).toBeInTheDocument()
    expect(screen.getByText('No centralized view of UAS reports or broadcast aircraft positions')).toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Next Metrics' })).getByText('Edited')).toBeInTheDocument()
  })

  it('adds, edits, and removes list items without changing existing item identity', () => {
    render(<App />)

    const list = screen.getByRole('article', { name: 'Now Outputs' })
    fireEvent.click(within(list).getByRole('button', { name: 'Add Now Output' }))
    expect(screen.getByRole('button', { name: /^Missing input 1$/ })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'Editing Now Output 5' }), { target: { value: 'Airspace coordination dashboard' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save Now Output 5' }))
    expect(screen.getByText('Airspace coordination dashboard')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Remove Now Output 5' }))
    expect(screen.queryByText('Airspace coordination dashboard')).not.toBeInTheDocument()
    expect(screen.getByText('Standardized Launch Reports')).toBeInTheDocument()
  })

  it('keeps blank values and empty lists visible as missing blockers', () => {
    render(<App />)

    edit('Mission impact', '   ')
    expect(within(screen.getByRole('article', { name: 'Mission impact' })).getAllByText('Missing input')).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: 'Remove Now Assumption 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove Now Assumption 1' }))
    const assumptions = screen.getByRole('article', { name: 'Now Riskiest assumptions' })
    expect(within(assumptions).getByText('No assumptions yet.')).toBeInTheDocument()
    expect(within(assumptions).getByRole('button', { name: 'Add Now Assumption' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Missing input 2$/ })).toBeInTheDocument()
  })

  it('clears the empty-list blocker when a completed item is added back', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Remove Now Assumption 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove Now Assumption 1' }))
    expect(screen.getByText('31/42 ready')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add Now Assumption' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Editing Now Assumption 1' }), { target: { value: 'Operators use the automated report.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save Now Assumption 1' }))
    expect(screen.getByText('32/42 ready')).toBeInTheDocument()
    expect(screen.queryByText('No assumptions yet.')).not.toBeInTheDocument()
  })

  it('filters nested values and identifies blockers precisely', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /^Agent suggestion/ }))
    expect(screen.getByText('Showing 10 of 43 · others dimmed')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Now Desired outcome' })).toHaveAttribute('data-dimmed')
    expect(screen.getByRole('article', { name: 'Roadmap Product vision' })).not.toHaveAttribute('data-dimmed')

    const checklist = screen.getByRole('tabpanel', { name: 'Publish checklist' })
    fireEvent.click(within(checklist).getByRole('button', { name: /Next · Purpose/ }))
    expect(screen.getByRole('button', { name: /^Agent suggestion/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('tab', { name: /Agent review/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Next · Purpose', { selector: '.selected-location' })).toBeInTheDocument()
  })

  it('drives agent review from the selected field and offers relevant actions', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Review Roadmap Problem statement' }))
    const panel = screen.getByRole('tabpanel', { name: /Agent review/ })
    expect(within(panel).getByText('Roadmap · Problem statement')).toBeInTheDocument()
    expect(within(panel).getByText(/UAS launch reports, positions/)).toBeInTheDocument()
    fireEvent.click(within(panel).getByRole('button', { name: 'Accept Problem statement' }))
    expect(screen.getByText('34/43 ready')).toBeInTheDocument()
  })

  it('keeps publishing gated by blockers and a change note', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Publish version' })).toBeDisabled()
    expect(screen.getByText('Resolve 10 items and add a change note to publish.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/Change note/), { target: { value: 'Accepted source roadmap.' } })
    expect(screen.getByText('Resolve 10 items to publish.')).toBeInTheDocument()
  })

  it('enables publishing after every blocker is accepted and a change note is supplied', () => {
    render(<App />)

    for (let index = 0; index < 10; index += 1) {
      fireEvent.click(screen.getAllByRole('button', { name: /^Accept / })[0])
    }
    expect(screen.getByText('43/43 ready')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publish version' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText(/Change note/), { target: { value: 'Accepted inferred roadmap context.' } })
    expect(screen.getByRole('button', { name: 'Publish version' })).toBeEnabled()
    expect(screen.getByText('All required work is complete.')).toBeInTheDocument()
  })

  it('restores the seed when the app remounts', () => {
    const view = render(<App />)
    edit('Roadmap title', 'Temporary title')
    expect(screen.getByRole('heading', { name: 'Temporary title' })).toBeInTheDocument()

    view.unmount()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Tactical Airspace Visibility' })).toBeInTheDocument()
    expect(screen.getByText('33/43 ready')).toBeInTheDocument()
  })

  it('preserves comparison themes and light/dark modes', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Material 3' }))
    expect(screen.getByRole('button', { name: 'Material 3' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Astryx' }))
    expect(screen.getByRole('button', { name: 'Astryx' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })
})
