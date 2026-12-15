import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '../globals.css';
import type { Metadata } from 'next';
import { AdminProvider } from '@/components/admin/AdminProvider';

export const metadata: Metadata = { title: 'Boshqaruv paneli — Oromgoh.uz', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="uz"><body className="min-h-screen"><AdminProvider>{children}</AdminProvider></body></html>;
}
