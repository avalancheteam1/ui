import { defineConfig } from '@playwright/test'

const port = 4173

// Serves the built site (`pnpm --filter docs build` first), so the run tests what ships.
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/test-results',
  reporter: 'list',
  fullyParallel: true,
  timeout: 120_000,
  use: { baseURL: `http://localhost:${port}`, viewport: { width: 1280, height: 900 } },
  webServer: {
    command: `pnpm exec vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})
