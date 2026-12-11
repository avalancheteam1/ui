/**
 * ESLint flat-config preset for apps using @avalancheteam1/ui (DESIGN.md rules 1 and 2).
 * Usage: `import t1 from '@avalancheteam1/ui/eslint'` then spread `...t1` into your config.
 */
const HEX = '#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\\b'
const COLOUR_FN = '\\b(?:rgba?|hsla?)\\('
const PALETTE =
  '\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder|shadow|decoration|accent|caret)-(?:zinc|gray|slate|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\\b'
const DARK = '(?:^|[\\s"\'`{])dark:[\\w[-]'

// Selector on string literals and template chunks; regex is matched against the raw string value.
const str = (re, message) =>
  ['Literal[value=/' + re + '/]', 'TemplateElement[value.raw=/' + re + '/]'].map((selector) => ({ selector, message }))

const wrapped = [
  'accordion', 'alert-dialog', 'avatar', 'button', 'checkbox', 'combobox', 'dialog', 'drawer', 'field',
  'input', 'menu', 'popover', 'progress', 'radio', 'radio-group', 'select', 'separator', 'slider',
  'switch', 'tabs', 'toast', 'toggle', 'toggle-group', 'tooltip',
]

export default [
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    // ponytail: no-restricted-syntax has one severity per config, so the warn-level button rule is a tiny inline rule.
    plugins: {
      t1: {
        rules: {
          'no-raw-button': {
            meta: { type: 'suggestion', schema: [], messages: { raw: 'Use Button or IconButton from @avalancheteam1/ui.' } },
            create: (ctx) => ({
              JSXOpeningElement(node) {
                if (node.name.type === 'JSXIdentifier' && node.name.name === 'button') ctx.report({ node, messageId: 'raw' })
              },
            }),
          },
        },
      },
    },
    rules: {
      'no-restricted-syntax': [
        'error',
        ...str(HEX, 'Hard-coded hex colour: use a --t1-* theme token (text-fg, bg-surface, ...).'),
        ...str(COLOUR_FN, 'Hard-coded rgb()/hsl() colour: use a --t1-* theme token.'),
        ...str(PALETTE, 'Tailwind palette class: use a theme utility (bg-surface, text-fg-muted, text-tone-danger, ...).'),
        ...str(DARK, 'No dark: variant: the theme switches via data-theme, use the semantic token.'),
      ],
      't1/no-raw-button': 'warn',
      'no-restricted-imports': [
        'error',
        {
          patterns: wrapped.map((name) => ({
            group: [`@base-ui/react/${name}`],
            message: `Use @avalancheteam1/ui/${name === 'radio-group' ? 'radio' : name === 'toggle-group' ? 'toggle-chip-group' : name} instead of the raw Base UI primitive.`,
          })),
        },
      ],
    },
  },
]
