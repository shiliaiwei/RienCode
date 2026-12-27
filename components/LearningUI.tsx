import { FloatingHeader } from "./HomeMotion";
import Link from "@/components/LearningLink";
import { User, UserCircle } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { type Track } from "@/lib/path";
export function Brand() {
  return (
    <Link href="/" className="rc-brand">
      <img src="/logo-primary.png" alt="" />
      RienCode
    </Link>
  );
}
export function Avatar({
  photo,
  profile = false,
}: {
  photo?: string | null;
  profile?: boolean;
}) {
  return (
    <Link
      href="/profile"
      prefetch={false}
      className={profile && photo ? "rc-avatar profile-frame" : "rc-avatar"}
      aria-label="Profile"
      title="Profile"
    >
      {photo ? (
        <img src={photo} alt="" referrerPolicy="no-referrer" />
      ) : (
        <UserCircle size={30} />
      )}
    </Link>
  );
}
export function TrackLogo({
  track,
  size = 22,
}: {
  track: Track;
  size?: number;
}) {
  return (
    <img
      alt=""
      className="rc-language"
      width={size}
      height={size}
      src={"/logos/" + track.symbol + ".svg"}
    />
  );
}
export function CourseHeader({
  track,
  profile,
  returnTo,
}: {
  track?: Track;
  returnTo?: string;
  profile?: { image?: string | null };
}) {
  return (
    <>
      <FloatingHeader>
        <Brand />
        <nav aria-label="Main">
          <Link href="/courses">Courses</Link>
          <Link href="/leaderboard">Leaderboard</Link>
          {profile ? (
            <Avatar photo={profile.image} />
          ) : (
            <Link
              aria-label="Sign in"
              className="path-login"
              href={
                "/login?callbackUrl=" +
                encodeURIComponent(
                  returnTo ?? (track ? "/courses/" + track.key : "/courses"),
                )
              }
            >
              <User size={21} />
            </Link>
          )}
        </nav>
      </FloatingHeader>
    </>
  );
}
export function ProgressLine({
  value,
  total,
  label,
  hue,
}: {
  value: number;
  total: number;
  label: string;
  hue?: string;
}) {
  const pct = total ? Math.max(0, Math.min(100, (value / total) * 100)) : 0;
  return (
    <div
      className="rc-meter"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      style={{ "--fill": hue, "--pct": pct + "%" } as CSSProperties}
    >
      <i />
    </div>
  );
}
export function LoadingLine({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="rc-loading" role="status">
      <span>{label}</span>
      <div />
    </div>
  );
}
