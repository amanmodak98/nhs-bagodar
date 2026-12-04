import type { Metadata, Viewport } from 'next';
import { adminNoIndex } from '@/lib/admin-metadata';

export const metadata: Metadata = {
  ...adminNoIndex,
  title: 'Admin · National High School',
  robots: adminNoIndex.robots,
};

export const viewport: Viewport = {
  themeColor: '#1b4332',
  width: 'device-width',
  initialScale: 1,
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-panel">{children}</div>;
}