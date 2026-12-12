/**
 * ESLint flat-config preset for apps using @avalancheteam1/ui (DESIGN.md rules 1 and 2).
 * Usage: `import t1 from '@avalancheteam1/ui/eslint'` then spread `...t1` into your config.
 */
// A colour is #RRGGBB(AA) or #RGB(A). Prose has the same shape ('Order #123456', 'see #decade', 'issue #12a'), so:
// mixed digit+letter 6/8 forms count anywhere except glued to a word or URL fragment; every other form (all digits,
// all letters, 3 and 4 digits) only at the start of the string or after [ ( : , = _ or a CSS word ('1px solid #000').
// Not caught on purpose: a letters-only or all-digit colour in prose position ('see #fff'), and 'Order: #123' is reported.
const HEX =
  '(?<!\\w)#(?=[0-9a-fA-F]*[0-9])(?=[0-9a-fA-F]*[a-fA-F])(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})\\b' +
  '|(?:^|[\\[(:,=_]\\s*|\\b(?:solid|dashed|dotted|double|px)\\s+)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\\b'
const COLOUR_FN = '\\b(?:rgba?|hsla?)\\('
const PALETTE =
  '\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder|shadow|decoration|accent|caret)-(?:zinc|gray|slate|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\\b'
const DARK = '(?:^|[\\s"\'`{])dark:[\\w[-]'

// Selector on string literals and template chunks; regex is matched against the raw string value.
const str = (re, message) =>
  ['Literal[value=/' + re + '/]', 'TemplateElement[value.raw=/' + re + '/]'].map((selector) => ({ selector, message }))

// Base UI primitive -> the library entry that wraps it.
const wrapped = {
  accordion: 'accordion', 'alert-dialog': 'confirm-dialog', avatar: 'avatar', button: 'button', checkbox: 'checkbox', 'checkbox-group': 'checkbox-list',
  combobox: 'combobox', dialog: 'dialog', drawer: 'drawer', field: 'field', input: 'input', menu: 'menu',
  'number-field': 'number-input', popover: 'popover', progress: 'progress-bar', radio: 'radio-group',
  'radio-group': 'radio-group', select: 'select', separator: 'separator', slider: 'slider', switch: 'switch',
  tabs: 'tabs', toast: 'toast', toggle: 'toggle-chip', 'toggle-group': 'toggle-chip-group', tooltip: 'tooltip',
}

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
          patterns: Object.entries(wrapped).map(([primitive, entry]) => ({
            group: [`@base-ui/react/${primitive}`],
            message: `Use @avalancheteam1/ui/${entry} instead of the raw Base UI primitive.`,
          })),
        },
      ],
    },
  },
]
