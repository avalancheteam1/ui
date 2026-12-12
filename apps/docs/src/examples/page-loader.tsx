import { PageLoader } from '@avalancheteam1/ui/page-loader'

export const meta = { group: 'Feedback', name: 'PageLoader', description: 'Full-area loading state: a large spinner with a status line, sized like the page content.' }

export function BasicExample() {
  return <PageLoader className="w-full" />
}

// Your own text, and a shorter block for a panel.
export function CustomLabelExample() {
  return <PageLoader label="Loading members" className="min-h-60 w-full" />
}
