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

// Native element (or `input` type) -> the library entry that replaces it.
const nativeElements = { select: 'select', textarea: 'textarea', dialog: 'dialog', progress: 'progress-bar' }
const inputTypes = {
  checkbox: 'checkbox', radio: 'radio-group', range: 'slider', number: 'number-input', date: 'date-picker',
  'datetime-local': 'date-time-input', time: 'time-input', color: 'color-picker', file: 'file-upload',
  password: 'password-input', search: 'search-input',
}
const typeOf = (node) => {
  const attr = node.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'type')
  return attr?.value?.type === 'Literal' ? attr.value.value : undefined
}

// Other UI and picker packages -> the library entry that replaces them.
const otherPackages = {
  'react-select': 'combobox', 'react-datepicker': 'date-picker', 'react-day-picker': 'date-picker',
  'react-colorful': 'color-picker', 'react-color': 'color-picker', 'react-hot-toast': 'toast', 'react-toastify': 'toast',
  sonner: 'toast', 'react-dropzone': 'file-upload', 'react-qr-code': 'qr-code-dialog', 'qrcode.react': 'qr-code-dialog',
}
// Whole component kits: no single replacement, the message points at the index.
const otherKits = ['@radix-ui/*', '@headlessui/*', '@ariakit/*', '@mui/*', '@chakra-ui/*', '@mantine/*', 'antd', 'react-aria-components']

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
          'no-native-control': {
            meta: { type: 'suggestion', schema: [], messages: { native: 'Use @avalancheteam1/ui/{{entry}} instead of a native {{what}}.' } },
            create: (ctx) => ({
              JSXOpeningElement(node) {
                if (node.name.type !== 'JSXIdentifier') return
                const tag = node.name.name
                const type = tag === 'input' ? typeOf(node) : undefined
                const entry = tag === 'input' ? inputTypes[type] : Object.hasOwn(nativeElements, tag) && nativeElements[tag]
                if (entry) ctx.report({ node, messageId: 'native', data: { entry, what: type ? `<input type="${type}">` : `<${tag}>` } })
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
      't1/no-native-control': 'warn',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...Object.entries(wrapped).map(([primitive, entry]) => ({
              group: [`@base-ui/react/${primitive}`],
              message: `Use @avalancheteam1/ui/${entry} instead of the raw Base UI primitive.`,
            })),
            { group: otherKits, message: 'Use the matching component from @avalancheteam1/ui; the index is node_modules/@avalancheteam1/ui/COMPONENTS.md.' },
          ],
          paths: Object.entries(otherPackages).map(([name, entry]) => ({
            name,
            message: `Use @avalancheteam1/ui/${entry} instead of ${name}.`,
          })),
        },
      ],
    },
  },
]
