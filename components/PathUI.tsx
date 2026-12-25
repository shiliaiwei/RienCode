import ProgrammingArt from "./ProgrammingArt";
import Link from "./LearningLink";
import type { Track } from "@/lib/path";
import { Circuit, Processor } from "./lidar/Circuit";
import { ArrowRight, LockSimple } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode, CSSProperties } from "react";

export const pad = (n: number) => String(n).padStart(2, "0");
export function PathHero({
  track,
  title,
  href,
  action,
  locked,
  children,
}: {
  track?: Track;
  title?: string;
  href: string;
  action: string;
  locked?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={track ? "path-hero" : "path-hero path-hero-programming"}
    >
      {track ? (
        <>
          <Circuit />
          <img
            className="path-scan"
            src={"/course-map/" + track.symbol + ".webp"}
            width={156}
            height={156}
            alt=""
          />
        </>
      ) : (
        <ProgrammingArt mode="courses" />
      )}
      <div className="path-hero-copy">
        <h1>{title ?? "The " + (track?.name ?? "Frontend") + " Path"}</h1>
        <p>{children}</p>
        <Link className="rc-primary" href={href} prefetch={false}>
          {locked && <LockSimple size={17} />}
          {action}
          <ArrowRight size={19} />
        </Link>
      </div>
    </section>
  );
}
export function PartCard({
  track,
  title,
  label,
  children,
  compact,
}: {
  track: Track;
  title: string;
  label: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <section
      className={compact ? "part-card compact-part" : "part-card"}
      style={{ "--tone": track.color } as CSSProperties}
    >
      <div className="part-art">
        <Processor language={track.key} />
      </div>
      <div className="part-body">
        <span className="path-label">{label}</span>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}
