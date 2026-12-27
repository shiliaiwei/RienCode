import { FloatingHeader } from "./HomeMotion";
import Image from "next/image";
import type { ReactNode } from "react";
import { Contours } from "./HomeScenes";
import DailyPreview from "./DailyPreview";
import TerminalHero from "./TerminalHero";
import { homeScene } from "@/lib/home-scene";

export { Terrain } from "./HomeScenes";

function Brand() {
  return (
    <a className="rc-brand" href="#top" aria-label="RienCode home">
      <Image
        src="/logo-primary.png"
        alt=""
        width={1219}
        height={689}
        sizes="42px"
      />
      RienCode
    </a>
  );
}
export default function ValleyHome({
  children,
  account,
}: {
  children: ReactNode;
  account?: ReactNode;
}) {
  return (
    <div className="rc-home" id="top">
      <FloatingHeader>
        <Brand />
        <nav className="rc-main-menu" aria-label="Main">
          <a data-cli="nav" href="/courses">Courses</a>
          <a data-cli="nav" href="/leaderboard">Leaderboard</a>
          {account}
        </nav>
      </FloatingHeader>
      <main>
        <TerminalHero />
        {children}
      </main>
      <footer className="rc-end">
        <DailyPreview network={homeScene(Date.now()).network} />
        <Contours />
        <div className="rc-width">
          <Brand />
          <nav aria-label="Footer">
            <a href="/courses">All courses</a>
            <a href="/leaderboard">Leaderboard</a>
            <a href="/legal/privacy">Privacy Policy</a>
            <a href="/legal/terms">Terms of Service</a>
          </nav>
          <a data-cli="nav" className="rc-return" href="#top">
            Back to top
          </a>
        </div>
        <p className="rc-width">© {new Date().getFullYear()} RienCode</p>
      </footer>
    </div>
  );
}
