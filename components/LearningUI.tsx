import Link from "@/components/LearningLink";
import { CaretRight, UserCircle } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, ReactNode } from "react";
import { tracks, type Track } from "@/lib/path";
export function Brand() {
  return (
    <Link href="/" className="rc-brand">
      <img src="/logo-primary.png" alt="" />
      RienCode
    </Link>
  );
}
export function Avatar({ photo }: { photo?: string | null }) {
  return (
    <Link
      href="/profile"
      prefetch={false}
      className="rc-avatar"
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
  children,
  returnTo,
}: {
  track?: Track;
  returnTo?: string;
  profile?: { image?: string | null };
  children?: ReactNode;
}) {
  return (
    <header className="path-header">
      <Brand />
      <nav aria-label="Breadcrumb">
        <Link href="/courses" aria-current={!track ? "page" : undefined}>
          Courses
        </Link>
        {track && (
          <>
            <CaretRight size={14} />
            {children ?? <strong>{track.name}</strong>}
          </>
        )}
      </nav>
      <nav className="path-switch" aria-label="Switch course">
        {tracks.map((t) => (
          <Link
            key={t.key}
            href={"/courses/" + t.key}
            aria-current={t.key === track?.key ? "page" : undefined}
            aria-label={t.name}
          >
            <TrackLogo track={t} size={18} />
            <span>{t.name}</span>
          </Link>
        ))}
      </nav>
      {profile ? (
        <Avatar photo={profile.image} />
      ) : (
        <Link
          className="path-login"
          href={
            "/login?callbackUrl=" +
            encodeURIComponent(
              returnTo ?? (track ? "/courses/" + track.key : "/courses"),
            )
          }
        >
          Sign in
        </Link>
      )}
    </header>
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
