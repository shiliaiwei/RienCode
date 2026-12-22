import PageActivity from "@/components/PageActivity";
import { Inter } from "next/font/google";
import "./globals.css";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const metadata = { icons: { icon: [{ url: "/favicon.ico" }, { url: "/logo-primary.png", type: "image/png" }], apple: "/logo-primary.png" }, title: "RienCode | Learn HTML CSS JavaScript", description: "RienCode is a code learning platform to learn HTML, CSS and JavaScript step by step, practice live on one screen, track progress and earn rewards." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400..800&family=Google+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className={inter.variable}><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.mode=localStorage.getItem('riencode:mode')||'dark'}catch(e){document.documentElement.dataset.mode='dark'}"}} />{children}<PageActivity/></body>
    </html>
  );
}
