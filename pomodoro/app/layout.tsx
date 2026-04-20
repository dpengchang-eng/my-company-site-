import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '番茄钟 · 星河科技',
  description: '基于 Next.js 的极简番茄钟，帮助你保持专注。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
