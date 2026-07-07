// app/layout.tsx
import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Annotation Console | Predusk AI',
  description: 'Task annotation and management console for AI training data',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`font-sans h-full bg-gray-50/50`}>
        <div className="min-h-full">
          <Providers>
            {children}
          </Providers>
        </div>
      </body>
    </html>
  );
}