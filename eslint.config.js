import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import t1Preset from './packages/ui/eslint.js'

// The shipped preset, every rule downgraded to warn (demo apps have known hand-rolled buttons).
const warnLevel = (rules) => Object.fromEntries(Object.entries(rules).map(([k, v]) => [k, Array.isArray(v) ? ['warn', ...v.slice(1)] : 'warn']))

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '.local/**',
      '**/coverage/**',
      '**/test-results/**',
      '**/playwright-report/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Covers packages/ui (src, test, scripts, configs) and apps/docs (src, e2e, configs).
    files: ['**/*.{ts,tsx,js,mjs}'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['**/*.tsx'],
    languageOptions: { ...jsxA11y.flatConfigs.recommended.languageOptions, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // False positive: content arrives via Base UI `render={<a href />}` or spread children props, which the rule cannot see.
      'jsx-a11y/anchor-has-content': 'off',
    },
  },
  // Scoped a11y overrides, each with its reason.
  {
    files: ['packages/ui/src/accordion.tsx'],
    // False positive: the heading content is the Base UI Accordion.Trigger child, passed through `render`.
    rules: { 'jsx-a11y/heading-has-content': 'off' },
  },
  {
    files: ['packages/ui/src/tooltip.tsx', 'packages/ui/test/tooltip-badge.test.tsx'],
    // Tooltip wraps a trigger that cannot take focus itself (a disabled control, a Badge, a plain span) in a focusable span:
    // the wrapper is the tooltip's trigger, so keyboard users reach the tooltip.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off' },
  },
  {
    files: ['packages/ui/src/code-block.tsx'],
    // A code block scrolls sideways: a scrollable region must be focusable so a keyboard user can scroll it (WCAG 2.1.1, axe scrollable-region-focusable).
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off' },
  },
  {
    files: ['packages/ui/src/scroll-row.tsx'],
    // A keyboard-focusable scroll region (role="region" with a label) is correct: arrow keys scroll it.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off' },
  },
  {
    files: ['packages/ui/src/lightbox.tsx'],
    // The zoomed image area scrolls to pan, so it is a focusable group while zoomed: arrow keys scroll it.
    // Clicking the image toggles zoom as a mouse shortcut; the keyboard has the Zoom button, so the image needs no key handler.
    rules: {
      'jsx-a11y/no-noninteractive-tabindex': 'off',
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
    },
  },
  {
    files: ['packages/ui/src/kanban-board.tsx'],
    // Draggable card wrapper: a group (its content stays accessible) that is focusable for the keyboard move alternative.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off', 'jsx-a11y/no-noninteractive-element-interactions': 'off' },
  },
  {
    files: ['packages/ui/src/sortable-list.tsx'],
    // Same pattern as KanbanBoard: each list item is focusable for the keyboard move alternative, and the list is the drop target.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off', 'jsx-a11y/no-noninteractive-element-interactions': 'off' },
  },
  {
    files: ['packages/ui/src/split-view.tsx'],
    // The preview pane scrolls on its own beside the editor, so it is a focusable labelled region: arrow keys scroll it.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off' },
  },
  {
    files: ['packages/ui/src/data-table.tsx'],
    // The column resize handle is a focusable `role="separator"` (WAI-ARIA window splitter), which the rule does not know as interactive.
    rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off', 'jsx-a11y/no-noninteractive-element-interactions': 'off' },
  },
  {
    files: ['packages/ui/src/combobox.tsx'],
    // The span only stops key events from reaching Base UI's chip handler; it is not an interactive control.
    rules: { 'jsx-a11y/no-static-element-interactions': 'off' },
  },
  {
    files: ['packages/ui/src/command-palette.tsx'],
    rules: {
      // The palette search input must take focus when the dialog opens (intended).
      'jsx-a11y/no-autofocus': 'off',
      // Options are never focused: focus stays in the search input (aria-activedescendant), keys are handled there.
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/interactive-supports-focus': 'off',
    },
  },
  {
    files: ['**/test/**/*.tsx'],
    // Test fixtures render bare elements on purpose.
    rules: { 'jsx-a11y/click-events-have-key-events': 'off', 'jsx-a11y/no-static-element-interactions': 'off' },
  },
  ...t1Preset.map((c) => ({ ...c, files: ['apps/docs/src/**/*.{ts,tsx}'], rules: warnLevel(c.rules) })),
)
