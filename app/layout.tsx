import PageActivity from "@/components/PageActivity";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./learning.css";
import "./terminal.css";
export const metadata = {
  icons: {
    icon: [{ url: "/favicon.ico" }],
    apple: "/apple-icon.png",
  },
  title: "RienCode | Learn HTML CSS JavaScript",
  description:
    "RienCode is a code learning platform to learn HTML, CSS and JavaScript step by step, practice live on one screen, track progress and earn rewards.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-mode="dark" suppressHydrationWarning>
      <body>
        <link
          rel="preload"
          href="/fonts/funnel-display.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.mode=localStorage.getItem('riencode:mode')||'dark'}catch(e){document.documentElement.dataset.mode='dark'}",
          }}
        />
        {children}
        <PageActivity />
      </body>
    </html>
  );
}
