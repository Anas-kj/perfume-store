import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const API = 'http://localhost:5299'
const SITE = 'http://localhost:5199'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: SITE,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'dotnet run --project ../backend/PerfumeStore.Api --no-launch-profile',
      url: `${API}/api/brands`,
      timeout: 120_000,
      env: {
        ASPNETCORE_ENVIRONMENT: 'Development',
        ASPNETCORE_URLS: API,
        Database__Provider: 'Sqlite',
        ConnectionStrings__Sqlite: `Data Source=${join(tmpdir(), `perfume-e2e-${Date.now()}.db`)}`,
        Cors__AllowedOrigins__0: SITE,
      },
    },
    {
      command:
        'npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port 5199 --strictPort',
      url: SITE,
      env: { VITE_API_URL: `${API}/api` },
    },
  ],
})
