import type { Metadata } from 'next';
import { Geist, Geist_Mono, DM_Serif_Display } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const dmSerif = DM_Serif_Display({ variable: '--font-dm-serif', subsets: ['latin'], weight: '400' });

export const metadata: Metadata = { title: 'After Five Bakersfield | Upcoming events', description: 'Find your next good plan in Bakersfield after the workday wraps.', openGraph: { title: 'After Five Bakersfield', description: 'Good people. Better plans. Find what is happening around Bakersfield after five.' } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable} ${dmSerif.variable} antialiased`}>{children}</body></html>; }
