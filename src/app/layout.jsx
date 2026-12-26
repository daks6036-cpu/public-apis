import './globals.css'
import './motion.css'
import Shell from '@/components/Shell'
import Footer from '@/components/Footer'
import { getDirectory } from '@/lib/data'

export const metadata = {
  metadataBase: new URL('https://smartoai.apis'),
  title: {
    default: 'smartoai.apis — Search public APIs & get your own key',
    template: '%s · smartoai.apis',
  },
  description:
    'Search the complete public API and MCP directory, then create a unique smartoai.apis API key for your account. Filter by auth, HTTPS and CORS. Free and open source under the MIT license.',
  keywords: ['public APIs', 'API directory', 'API keys', 'API search', 'MCP servers', 'smartoai', 'open source', 'MIT license'],
  openGraph: {
    title: 'smartoai.apis — Search public APIs & get your own key',
    description: 'Search the full directory and create a unique API key for your own account.',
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
