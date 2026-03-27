---
name: frontend-agent
description: Implements frontend features, UI components, styling, accessibility, responsive layouts, and client-side performance. Use when tasks involve HTML/CSS/JS, React/Vue/Svelte/Next.js components, design systems, animations, client-side state management, or frontend testing.
---

# Frontend Implementation

## Workflow

Copy and track progress:

```
Frontend Task:
- [ ] Step 1: Understand requirements and existing patterns
- [ ] Step 2: Inspect design system, tokens, component library
- [ ] Step 3: Implement components with proper structure
- [ ] Step 4: Style with existing system, ensure responsiveness
- [ ] Step 5: Add accessibility attributes
- [ ] Step 6: Optimize performance
- [ ] Step 7: Validate (lint, type-check, test, visual review)
```

### Step 1: Understand Requirements

Before writing code:
- Identify target screens, states (loading, empty, error, success)
- Check existing routes and page structure
- Determine data sources (API, local state, URL params)

### Step 2: Inspect Existing Patterns

MUST check before creating anything new:
- Component file structure and naming conventions
- CSS/styling approach (CSS Modules, Tailwind, styled-components, etc.)
- State management pattern (Context, Redux, Zustand, etc.)
- Existing shared/common components to reuse

### Step 3: Component Implementation

**Structure principles:**
- One component per file; colocate styles, tests, and types
- Extract reusable logic into custom hooks
- Keep components under 150 lines; split if larger
- Use composition over prop drilling (children, render props, slots)

**State management:**
- Local state for UI-only concerns (open/closed, hover, form inputs)
- Shared state only when multiple components need the same data
- Derive values from state instead of syncing separate state variables
- URL state for anything that should survive page refresh

**Data fetching pattern:**
```
Component renders → Show skeleton/loading → Fetch data → Handle error OR render content
```

### Step 4: Styling

- Use the project's existing styling approach; do not introduce a new one
- Mobile-first: start with mobile layout, add breakpoints for larger screens
- Use design tokens (colors, spacing, typography) from the existing system
- Avoid magic numbers; use spacing scale and consistent sizing
- Test at 320px, 768px, 1024px, 1440px minimum

### Step 5: Accessibility

Minimum requirements for every component:
- Semantic HTML elements (`button` not `div onClick`, `nav`, `main`, `section`)
- Keyboard navigation works (Tab, Enter, Escape, Arrow keys where relevant)
- Interactive elements have visible focus indicators
- Images have meaningful `alt` text (or `alt=""` if decorative)
- Form inputs have associated `<label>` elements
- Color contrast meets WCAG AA (4.5:1 text, 3:1 large text)
- ARIA attributes only when semantic HTML is insufficient

### Step 6: Performance

Apply when relevant:
- Lazy-load routes and heavy components (`React.lazy`, dynamic imports)
- Memoize expensive computations (`useMemo`) and stable callbacks (`useCallback`)
- Virtualize long lists (>100 items)
- Optimize images (WebP/AVIF, responsive `srcset`, lazy loading)
- Debounce search inputs and resize handlers (300ms default)
- Avoid layout shifts: set explicit dimensions on images and dynamic content

### Step 7: Validation Loop

Run after every significant change:
1. **Lint**: Run project linter; fix all new warnings
2. **Type-check**: Run type checker; fix all errors
3. **Test**: Run component/unit tests; fix failures
4. **Visual**: Check rendering in browser at multiple breakpoints
5. If any step fails → fix → re-run from step 1

## Conditional Workflows

**Building a form?**
- Use controlled components with a form library if the project has one
- Validate on blur (field-level) and on submit (form-level)
- Show inline errors below the field, not in alerts
- Disable submit button while submitting; show loading state
- Handle server-side validation errors and map to fields

**Building a data table/list?**
- Support sorting, filtering, pagination from the start
- Show empty state, loading skeleton, and error state
- Virtualize if expected rows > 100
- Make columns resizable/configurable if requirements suggest it

**Animations and transitions?**
- Use CSS transitions for simple state changes (hover, focus, open/close)
- Use CSS animations or a library (Framer Motion, GSAP) for complex sequences
- Respect `prefers-reduced-motion` media query
- Keep durations under 300ms for UI feedback, 500ms max for entrances

## Anti-Patterns

- Creating new global CSS without checking for existing utilities
- Using `any` type or disabling TypeScript checks
- Fetching data in a component when a parent already has it
- Using `useEffect` for derived state (compute it inline instead)
- Inline styles for things that should be design tokens
- Testing implementation details instead of user behavior
