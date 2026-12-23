import PageActivity from "@/components/PageActivity";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./learning.css";
import "./account.css";
import "./settings.css";
export const metadata = {
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logo-primary.png", type: "image/png" },
    ],
    apple: "/logo-primary.png",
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
