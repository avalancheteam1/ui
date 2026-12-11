import { Tabs, TabsList, TabsPanel, TabsTab } from '@avalancheteam1/ui/tabs'

export const meta = { group: 'Navigation', name: 'Tabs', description: 'In-page tabs. Arrow keys move between tabs, Home and End jump to the ends.' }

export function DefaultExample() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label="Chapter sections">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="members">Members</TabsTab>
        <TabsTab value="events">Events</TabsTab>
      </TabsList>
      <TabsPanel value="overview">Overview of the chapter.</TabsPanel>
      <TabsPanel value="members">List of members.</TabsPanel>
      <TabsPanel value="events">Upcoming events.</TabsPanel>
    </Tabs>
  )
}

export function DisabledExample() {
  return (
    <Tabs defaultValue="general" className="w-full max-w-md">
      <TabsList aria-label="Settings">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="billing" disabled>
          Billing
        </TabsTab>
        <TabsTab value="danger">Danger zone</TabsTab>
      </TabsList>
      <TabsPanel value="general">General settings.</TabsPanel>
      <TabsPanel value="billing">Billing settings.</TabsPanel>
      <TabsPanel value="danger">Delete the chapter.</TabsPanel>
    </Tabs>
  )
}
