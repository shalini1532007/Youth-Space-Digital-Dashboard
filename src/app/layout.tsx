import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getCurrentUser } from '@/lib/auth';
import { getCentreSettings } from '@/lib/data';
import { AppShell } from '@/components/AppShell';
import { PwaRegister } from '@/components/PwaRegister';

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  themeColor: '#18786b',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Youth Space Digital Dashboard | Youth Ownership of the Center',
  description:
    'Dream a Dream Planning Center — Youth Leadership, Participation, Idea-to-Action Tracking, Space Management, and Digital Noticeboard.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Youth Space',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getCentreSettings(),
  ]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <AppShell
          user={user}
          centreName={settings?.centreName ?? 'Dream a Dream Youth Planning Center'}
          organizationName={
            settings?.organizationName ?? 'Dream a Dream Planning Center'
          }
        >
          {children}
        </AppShell>
        <PwaRegister />
      </body>
    </html>
  );
}
