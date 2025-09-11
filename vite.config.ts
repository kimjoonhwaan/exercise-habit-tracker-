// Local declaration to satisfy TS when @types/node isn't installed.
// This file runs in Node at build time.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const process: any
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig(() => {
  // Determine base path for GitHub Pages:
  // - For project sites: "/<repo>/"
  // - For user/org sites ("*.github.io"): "/"
  const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? ''
  const isUserOrOrgSite = repo.endsWith('.github.io')
  const base = repo && !isUserOrOrgSite ? `/${repo}/` : '/'

  return {
    plugins: [react()],
    base,
  }
})
