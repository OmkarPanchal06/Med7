import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Med7 – Explainable AI-Based Diabetes Prediction',
  description:
    'An intelligent clinical decision support system that combines machine learning predictions with transparent and understandable AI explanations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
