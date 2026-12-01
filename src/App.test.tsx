import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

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
    const nowColumn = screen.getByRole('heading', { name: 'Now' }).closest('.horizon-column')!
    expect(within(nowColumn as HTMLElement).getByText('Edited')).toBeInTheDocument()
  })

  it('filters the roadmap to actionable matching items', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Missing input/ }))
    expect(screen.getByText('No missing input items in Now.')).toBeInTheDocument()
    expect(screen.getByText('No missing input items in Later.')).toBeInTheDocument()
    const metricCard = screen.getByRole('button', { name: 'Edit Next Metric' }).closest('.roadmap-field')!
    expect(metricCard).toBeInTheDocument()
    expect(within(metricCard as HTMLElement).getAllByText('Missing input')).toHaveLength(4)
    expect(screen.queryByText('Give unit leaders a current, trusted delivery picture.')).not.toBeInTheDocument()
  })

  it('keeps publishing disabled and continuously explains why', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Publish version' })).toBeDisabled()
    expect(screen.getByText('5 decisions required before publishing')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View blocking items' })).toBeInTheDocument()
  })

  it('switches between comparison prototypes', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Material 3' }))
    expect(screen.getByRole('button', { name: 'Material 3' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Astryx' }))
    expect(screen.getByRole('button', { name: 'Astryx' })).toHaveAttribute('aria-current', 'page')
  })
})
