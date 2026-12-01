# Roadmap Workspace Redesign Specification

## Purpose

Redesign the Linear prototype into a legible, decision-oriented roadmap working surface for product teams.

The workspace must help users quickly understand:

- What roadmap they are viewing.
- Which planning period is active.
- What decisions or inputs block publication.
- Which roadmap items require action.
- What agent recommendation or rationale supports an item.
- How to review and edit roadmap content without agent discussion dominating the page.

This specification applies only to the Linear prototype and its light/dark modes.

## Product Decisions

The following decisions are fixed:

- The product is a computer-first working surface for product teams.
- Mobile layouts are out of scope and must not be supported or tested.
- Target viewport sizes are laptop and desktop:
  - `1280x800` minimum supported working viewport.
  - `1440x900` standard laptop/desktop viewport.
  - `1920x1080` wide desktop viewport.
- The roadmap content, not the agent conversation, is the primary interface.
- Agent contributions remain available but are secondary, contextual, and action-oriented.
- The Linear visual direction remains: compact precision, Inter typography, dark/light support, hairline borders, and restrained accent use.
- The roadmap must remain editable.
- Publishing must remain blocked while unresolved required work exists or the change note is empty.

## Information Architecture

### Workspace hierarchy

The primary hierarchy must be:

1. Workspace identity: `Mission Enablement`
2. Planning period: `Q1 2027`
3. Publication readiness: unresolved-item count and publish requirements
4. Roadmap content organized by `Now`, `Next`, and `Later`
5. Actionable review queue and filtered issues
6. Agent rationale and conversation detail
7. Supporting context: mission impact, full agent roster, local-session status

The existing header title must be restructured so workspace and planning period do not compete.

Required presentation:

- Primary title: `Mission Enablement`
- Secondary context: `Q1 2027 roadmap`
- Supporting metadata: draft version and save state
- Publication status visible within the header, using a direct message such as:
  - `5 decisions required before publishing`
  - `Ready to publish`
- A disabled Publish button must explain its unavailable state in adjacent persistent text, not only through its disabled appearance.

### Resolution queue

The workspace must expose an explicit review queue before users scan individual fields.

Required summary content:

- Total unresolved item count.
- Count of missing required inputs.
- Count of items needing product decision or review.
- Count of pending agent suggestions, when applicable.

Required controls:

- `All`
- `Needs decision`
- `Missing input`
- `Agent suggestion`
- `Edited`

The active filter must visibly alter the roadmap content or focus users on matching entries. It must not be decorative.

The application must normalize visible review language to these labels:

- `Needs decision`
- `Missing input`
- `Agent suggestion`
- `Ready`
- `Edited`

Do not display overlapping alternatives such as `needs review`, `to resolve`, `missing`, and generic visual flags for the same semantic state.

### Agent context

The agent area must become a secondary review queue, rather than a permanent first-class conversation pane.

Desktop behavior:

- The roadmap editor occupies the primary workspace area.
- Agent review appears in a collapsible side panel or on-demand right-side panel.
- The closed panel exposes:
  - Unresolved agent-review count.
  - Highest-priority suggestion or decision.
  - Control to open the full review detail.
- The open panel may show messages, rationale, permission controls, and the message composer.
- Agent detail must not reduce the usable roadmap area below a practical three-horizon working layout at `1440px` viewport width.

The primary view must retain inline actionable information. For a field with agent input, show the concise recommendation or review state adjacent to that field. Full conversation history belongs in the secondary panel.

The “Allow agent changes” control remains available only in the expanded agent panel or a clearly labeled agent settings section. It must not compete with roadmap review content.

### Roadmap structure

Each horizon remains `Now`, `Next`, and `Later`.

Each horizon must present:

- Horizon title.
- Plain-language horizon purpose.
- Resolution count, if non-zero.
- Structured roadmap entries.

Fields must render as readable content by default and enter edit mode only when users choose to edit them.

Required interaction behavior:

- A user can activate a field’s edit control to reveal a textarea or structured input.
- A user can save or cancel an in-progress field edit.
- Editing a field marks its provenance as `Edited`.
- Editing a field clears its unresolved review state only if the current product behavior already does so. Do not introduce additional workflow automation without a separate decision.
- Users must be able to identify field provenance and review state without entering edit mode.

Use structured presentation for metric data:

- `Baseline`
- `Current`
- `Goal`

Do not render all metric values as a single prose sentence. Missing values must be visibly identified as `Missing input`.

Use a concise field layout:

- Field type or label.
- Primary content/value.
- Provenance.
- Review state.
- Edit action.

Short attributes such as dependencies and output should not consume the same visual area as a long-form outcome statement.

## Visual And Typography Requirements

### Linear system alignment

The implementation must follow the supplied Linear system where applicable:

- Preserve Inter Variable as the primary UI typeface.
- Preserve Berkeley Mono only for limited technical metadata such as provenance, compact status metadata, keyboard shortcuts, or record identifiers.
- Preserve dark surfaces, hairline borders, restrained shadows, and the overall precision-instrument character.
- Restore documented corner-radius roles:
  - Cards: `12px`
  - Buttons and inputs: `6px`
  - Badges: `4px`
  - Pills only where semantically appropriate
- Remove global overrides that force Linear controls, avatars, metadata, and action elements to square corners.
- Do not use a pill-free rule that overrides the documented Linear component language.

### Type scale

Minimum operational sizes:

| Role | Minimum size | Target line height | Notes |
|---|---:|---:|---|
| Workspace title | 32px | 1.13 | Primary workspace identity |
| Planning-period context | 14px | 1.4 | Secondary to workspace title |
| Horizon title | 16px | 1.35 | Use medium/semibold visual emphasis within allowed Linear weight range |
| Recommendation decision | 20px | 1.33 | Compact decision banner, not hero content |
| Editable roadmap content | 15px | 1.5 | Must be comfortable for sustained review/editing |
| Long-form supporting copy | 14px | 1.5 | Mission and agent rationale |
| Field labels | 13px | 1.4 | Sentence case |
| Provenance and status | 12px | 1.35 | Must remain readable and contrast-compliant |
| Nonessential diagnostics only | 10px | 1.4 | Do not use for decisions, provenance, or required status |

Typography requirements:

- Do not use 10px type for field status, field provenance, review count, or user-actionable metadata.
- Use sentence case for routine metadata. Reserve uppercase mono labels for sparse section overlines only.
- Reduce the number of eyebrow labels. Keep only labels that disambiguate semantic categories.
- Use visual hierarchy through grouping, type size, spacing, and contrast, not repeated uppercase metadata.
- Keep heading weights within the defined Linear range. Do not introduce 700+ weight.

### Density And Spacing

The workspace should be compact but must favor comprehension over fitting every detail above the fold.

Required rules:

- Roadmap field cards use at least `16px` padding.
- Use at least `12px` gap between cards and `16px` or more between horizon groups.
- Give outcome fields proportionally more space than dependency and output fields.
- Do not give every field identical visual weight or fixed textarea height.
- The decision/recommendation area must be visually smaller than the total unresolved roadmap work.
- Use surface and border changes to communicate selection and grouping. Do not rely only on dense black borders in light mode.

## Light And Dark Theme Requirements

Both modes must use complete, intentional semantic palettes.

### Semantic tokens

Define and use mode-specific tokens for:

- Canvas
- Primary surface
- Secondary surface
- Raised/selected surface
- Primary text
- Secondary text
- Muted text
- Hairline border
- Focus ring
- Primary action
- Selected navigation
- Needs decision
- Missing input/error
- Success/ready
- Disabled content

Do not reuse the primary action accent as the sole signal for selected navigation, review-needed state, and missing/error state.

### Accent rules

- The primary Linear accent is reserved for the single highest-priority action in a given view.
- Use a neutral selected-tab treatment or separate selection token for the active prototype/tab.
- Use distinct semantic review and error colors:
  - `Needs decision` is not equivalent to error.
  - `Missing input` must use an error token.
  - `Ready` may use a success token.
- All semantic states must include text, iconography, or another non-color cue. Color alone must not convey the state.

### Contrast requirements

- Normal text, including 12px status and provenance text, must meet at least `4.5:1` contrast.
- Large text may not be used to avoid the normal-text requirement for key status information.
- Disabled text should remain visibly disabled without being mistaken for unavailable content that must be read.
- Light mode must reduce excessive black-outline density. Use differentiated white/off-white surfaces, restrained borders, and clear hover/focus states.
- Dark mode muted metadata must use a contrast-compliant secondary text color. The existing dark `--color-ash` treatment is not sufficient for required metadata.
- Missing/error red must meet contrast requirements against both mode backgrounds.

## Interaction And Accessibility Requirements

### Focus

All interactive elements require visible keyboard focus:

- Buttons
- Prototype selector controls
- Theme control
- Filter controls
- Field edit controls
- Text inputs
- Textareas
- Checkbox controls
- Agent panel controls

Use `:focus-visible`, with a high-contrast outline and offset that remains visible in both modes.

Do not remove browser focus outlines without replacing them.

### Theme toggle

The theme control must communicate unambiguous state.

Choose one implementation:

- A switch with persistent `Dark mode` label and checked/unchecked state.
- An action button labeled `Switch to dark mode` or `Switch to light mode`.

Do not use a destination label with `aria-pressed` in a way that can be interpreted as current state.

### Publication workflow

- The publish action remains disabled while required items are unresolved or the change note is empty.
- The UI must state why publishing is blocked.
- The summary must link or filter directly to blocking items.
- Once all blockers are resolved and a change note exists, publish becomes available.
- The change note remains required before publish.

## Responsive Scope

Mobile is explicitly out of scope.

Required layout behavior:

- Support a minimum viewport width of `1280px`.
- Optimize the standard view for `1440x900`.
- Preserve usability at `1920x1080` without excessive empty space or unbounded content widths.
- Do not include mobile-only stacking rules or phone-specific visual assertions.
- Desktop layout may adapt between laptop and wide-desktop widths while preserving:
  - A primary roadmap working surface.
  - Three visible horizons when practical.
  - A secondary, collapsible agent review panel.
  - Persistent publication/readiness status.

The implementation may keep minimal browser-safe behavior below `1280px`, but it is not a product requirement and must not drive the layout design.

## Implementation Constraints

- Continue using the existing React state model unless the implementation requires a minimal local state extension for filters, panel visibility, and edit modes.
- Preserve current product behaviors:
  - Agent changes remain permission-gated.
  - Fields remain editable.
  - Editing currently marks fields as human edited and resolves their status.
  - Publish is blocked by unresolved fields and missing change note.
- Do not add server persistence, authentication, collaboration, backend APIs, or new data sources.
- Do not implement Material 3 or Astryx redesign work as part of this change.
- Do not alter the design-system comparison concept beyond shared component behavior that would otherwise affect Linear.

## Test Requirements

### Unit Tests

Update or add unit tests for observable user behavior:

- Theme control exposes unambiguous accessible state/action.
- Agent changes remain disabled until permission is enabled.
- Field edit mode can be entered and saved.
- Edited field content receives `Edited` provenance.
- Filter controls expose and narrow actionable roadmap items.
- Publish remains disabled with unresolved items or empty change note.
- Publication status states why the action is unavailable.

### Playwright Tests

Update Playwright configuration and tests to target desktop only.

Required projects or viewport coverage:

- `laptop`: `1280x800`
- `desktop`: `1440x900`
- `wide-desktop`: `1920x1080`

Required screenshot coverage:

- Linear light mode at laptop and desktop viewport.
- Linear dark mode at laptop and desktop viewport.
- Open agent review panel state at desktop viewport.
- Resolution-queue filtered state at desktop viewport.
- Keyboard-focused editable field in both light and dark mode.

Required assertions:

- The roadmap editor is visible within the initial viewport at laptop and desktop sizes.
- The editor receives more horizontal working space than agent context.
- The agent panel can be collapsed and expanded.
- The resolution summary is visible without scanning individual field cards.
- All actionable controls expose a visible focus indicator.
- Computed styles for required status metadata meet the selected minimum font size.
- Light and dark critical text/status combinations meet the selected contrast-token contract.
- No mobile device profile or mobile screenshot test remains in the Playwright suite.

Use Playwright screenshot assertions with committed snapshots for regression protection. Review snapshot changes manually when intentional visual changes occur.

## Acceptance Criteria

1. At `1280x800`, `1440x900`, and `1920x1080`, the roadmap editor is the primary visible workspace and supports practical review/editing.
2. The full agent conversation is not the first or dominant visual region of the working surface.
3. The interface exposes a resolution summary and filterable review queue.
4. Every unresolved roadmap item has one normalized, readable status.
5. A user can identify blockers and navigate to them without manually inspecting every roadmap field.
6. Roadmap fields read as structured planning content by default and become editable on demand.
7. Editable roadmap text is at least 15px; actionable labels, provenance, and statuses are at least 12px.
8. Both light and dark mode preserve contrast-compliant required text, statuses, and error states.
9. The Linear variant follows its documented 6px, 4px, 12px, and semantic-pill radius rules instead of globally square controls.
10. All interactive controls show an explicit `:focus-visible` state.
11. The theme control is semantically unambiguous.
12. The publish-blocking reason is continuously visible and points users toward required resolution work.
13. The implementation contains no mobile-specific product layout requirement or Playwright mobile snapshot coverage.
14. Unit and Playwright tests pass, including desktop visual regression coverage.

## Out Of Scope

- Mobile and tablet optimization.
- Backend persistence.
- Multi-user collaboration.
- New agent capabilities, agent data sources, or autonomous publication.
- Material 3 or Astryx visual redesigns.
- Changes to roadmap domain content beyond demonstrating the redesigned state model and interactions.
