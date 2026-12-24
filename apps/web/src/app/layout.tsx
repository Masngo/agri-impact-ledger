import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AFI Global v2.0 — Agriculture For Impact',
  description: 'Tiered offline-first agricultural intelligence and SHA-256 harvest ledger',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#f8fafc', color: '#0f172a' }}>{children}</body>
    </html>
  );
}
