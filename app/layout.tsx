import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Outreach & Compliance Simulator',
  description: 'AI enterprise outreach simulator with compliance guardrails and audit logs.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
