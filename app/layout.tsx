import "./globals.css";
export const metadata = { title: "RienCode | Learn HTML CSS JavaScript", description: "RienCode is a code learning platform to learn HTML, CSS and JavaScript step by step, practice live on one screen, track progress and earn rewards." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
