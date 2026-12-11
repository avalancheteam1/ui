/* eslint-disable no-restricted-syntax -- sample event colour data */
import { Check, MessageSquare, Package } from 'lucide-react'
import { Timeline } from '@avalancheteam1/ui/timeline'

export const meta = {
  group: 'Display',
  name: 'Timeline',
  description: 'Vertical feed of dated items with tinted icon tiles and a connecting line.',
}

const items = [
  { id: '1', icon: <Check />, tone: 'success' as const, title: 'Invoice paid', at: '2026-03-02T09:30:00Z', body: 'Northwind Ltd paid invoice #1042.', meta: 'by Jane Cooper' },
  { id: '2', icon: <Package />, tone: 'info' as const, title: 'Order shipped', at: '2026-03-01T14:10:00Z', body: 'Parcel handed to the carrier.' },
  { id: '3', icon: <MessageSquare />, title: 'Comment added', at: '2026-02-28T08:00:00Z', body: 'Can we move delivery to Friday?' },
]

export function TimelineExample() {
  return <Timeline items={items} className="w-full max-w-lg" />
}

export function CompactExample() {
  return <Timeline items={items} compact className="w-full max-w-lg" />
}
