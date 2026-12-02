import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

function card(name: string) {
  return screen.getByRole('article', { name })
}

describe('App', () => {
  it('renders the workspace identity and planning period in the correct hierarchy', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Mission Enablement', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Q1 2027 roadmap')).toBeInTheDocument()
  })

  it('uses an unambiguous theme action', () => {
    render(<App />)

    const toggle = screen.getByRole('button', { name: 'Switch to dark mode' })
    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })

  it('protects agent changes until a PM grants permission', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: /Agent review/ }))
    expect(screen.getByRole('button', { name: 'Apply to draft' })).toBeDisabled()
    fireEvent.click(screen.getByRole('checkbox', { name: /allow agent changes/i }))
    expect(screen.getByRole('button', { name: 'Apply to draft' })).toBeEnabled()
  })

  it('enters edit mode, saves content, and marks the field Edited', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit Now Desired outcome' }))
    const editor = screen.getByRole('textbox', { name: 'Editing Now Desired outcome' })
    fireEvent.change(editor, { target: { value: 'Leaders make decisions from one current delivery view.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByText('Leaders make decisions from one current delivery view.')).toBeInTheDocument()
    expect(within(card('Now Desired outcome')).getByText('Edited')).toBeInTheDocument()
  })

  it('cancels an edit without changing the field', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit Later Output' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Editing Later Output' }), { target: { value: 'Discarded' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByText('Discarded')).not.toBeInTheDocument()
    expect(within(card('Later Output')).getByText('From deck')).toBeInTheDocument()
  })

  it('filters the roadmap by dimming non-matching items', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /^Missing input/ }))
    expect(screen.getByText('Showing 1 of 9 · others dimmed')).toBeInTheDocument()
    expect(card('Next Metric')).not.toHaveAttribute('data-dimmed')
    expect(card('Now Desired outcome')).toHaveAttribute('data-dimmed')
    expect(within(card('Next Metric')).getAllByText('Missing input')).toHaveLength(4)
  })

  it('lists blockers in the publish checklist and jumps to them', () => {
    render(<App />)

    const checklist = screen.getByRole('tabpanel', { name: 'Publish checklist' })
    expect(within(checklist).getByRole('heading', { name: '5 items block publishing' })).toBeInTheDocument()
    fireEvent.click(within(checklist).getByRole('button', { name: /Later · Dependency/ }))
    expect(screen.getByRole('button', { name: /^Needs decision/ })).toHaveAttribute('aria-pressed', 'true')
    expect(card('Later Dependency')).not.toHaveAttribute('data-dimmed')
  })

  it('keeps publishing disabled and continuously explains why', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Publish version' })).toBeDisabled()
    expect(screen.getByText('5 items to resolve before publishing')).toBeInTheDocument()
    expect(screen.getByText('Resolve 5 items and add a change note to publish.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View blocking items' })).toBeInTheDocument()
  })

  it('collapses and reopens the review panel', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Collapse review panel' }))
    expect(screen.queryByRole('button', { name: 'Publish version' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Open review panel/ }))
    expect(screen.getByRole('button', { name: 'Publish version' })).toBeInTheDocument()
  })

  it('switches between comparison prototypes', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Material 3' }))
    expect(screen.getByRole('button', { name: 'Material 3' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Astryx' }))
    expect(screen.getByRole('button', { name: 'Astryx' })).toHaveAttribute('aria-current', 'page')
  })
})
