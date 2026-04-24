import type { Metadata } from 'next';
import { getOrganization } from '@/lib/actions/settings';
import RealTimeProvider from '@/components/providers/RealTimeProvider';
import { Toaster } from 'sonner';

/**
 * Vercel Production Lockdown: SEO & Metadata
 * 
 * Provides professional-grade metadata for social sharing and search engines.
 * Metadata is dynamically generated but falls back to enterprise defaults.
 */
export async function generateMetadata(): Promise<Metadata> {
  const org = await getOrganization();
  const name = org?.name || 'Nexus Support';
  
  return {
    title: {
      default: `${name} | AI-Augmented Platform`,
      template: `%s | ${name}`,
    },
    description: 'Enterprise-grade whitelabel support ecosystem featuring Semantic RAG triage, intelligent HITL escalation, and real-time performance analytics.',
    keywords: ['SaaS', 'Support', 'AI', 'Customer Success', 'Next.js', 'Ticketing'],
    authors: [{ name: 'Nexus Engineering' }],
    viewport: 'width=device-width, initial-scale=1',
    robots: 'index, follow',
    icons: {
      icon: '/favicon.ico', // Standard favicon path
    },
    openGraph: {
      type: 'website',
      siteName: name,
      title: `${name} | AI Support Infrastructure`,
      description: 'Streamline customer success with AI-powered triage and intelligent escalation.',
    }
  };
}

import './globals.css';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const org = await getOrganization();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {org && (
          <style dangerouslySetInnerHTML={{
            __html: `
              :root {
                --primary: ${org.primaryColor};
                --accent: ${org.accentColor};
              }
            `
          }} />
        )}
      </head>
      <body className="antialiased selection:bg-primary/30">
        <RealTimeProvider>
          {children}
        </RealTimeProvider>
        <Toaster richColors position="top-right" theme="dark" />
      </body>
    </html>
  );
}
