import './globals.css'
import './motion.css'
import './visual-system.css'
import Shell from '@/components/Shell'
import Footer from '@/components/Footer'
import { getDirectory } from '@/lib/data'

export const metadata = {
  metadataBase: new URL('https://smartoai.apis'),
  title: {
    default: 'smartoai.apis — Search public APIs & external providers',
    template: '%s · smartoai.apis',
  },
  description:
    'Search the complete public API and MCP directory, discover reviewed external providers, and create a unique smartoai.apis key for your account. External provider keys stay with their providers. Filter by auth, ownership, HTTPS and CORS.',
  keywords: ['public APIs', 'API directory', 'external providers', 'own-key APIs', 'API keys', 'API search', 'MCP servers', 'smartoai', 'open source', 'MIT license'],
  openGraph: {
    title: 'smartoai.apis — Search public APIs & external providers',
    description: 'Search the full directory, browse external providers, and create a unique smartoai.apis key for your own account.',
    url: 'https://smartoai.apis',
    siteName: 'smartoai.apis',
    type: 'website',
  },
  robots: { index: true, follow: true },
  icons: { icon: '/icon.svg' },
}

export const viewport = {
  themeColor: '#0a0a0b',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }) {
  const { stats } = getDirectory()
  return (
    <html lang="en">
      <body>
        <script src="/hide-header.js" />
        <Shell stats={{ total: stats.apis + stats.mcp, apis: stats.apis }} footer={<Footer />}>
          {children}
        </Shell>
      </body>
    </html>
  )
}
