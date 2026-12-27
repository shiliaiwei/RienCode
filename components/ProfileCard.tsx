import { LayerCard } from "@cloudflare/kumo";
import {
  BookOpen,
  Fire,
  Globe,
  Lightning,
  LockSimple,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { displayName } from "@/lib/identity";
import { levelTier } from "@/lib/league";
import { brandBlue, profileColor } from "@/lib/profile-color";
import LevelBadge from "./LevelBadge";
import ProfileArtwork from "./ProfileArtwork";
import "@/app/kumo.css";
import "./profile-card.css";
import "./profile-avatars.css";

type Props = {
  name: string;
  username: string;
  image?: string | null;
  location?: string;
  isPublic: boolean;
  level: number;
  claimedLevel: number;
  xp: number;
  lessonsDone?: number;
  streak: number;
  controls?: ReactNode;
};

export function profileStyle(color?: string | null) {
  const accent = profileColor(color);
  return {
    "--pc-accent": accent,
    // The brighter logo blue keeps the small wordmark legible on black.
    "--pc-wordmark": accent === brandBlue ? "#0080f0" : accent,
  } as CSSProperties;
}

export default function ProfileCard({
  name,
  username,
  image,
  location,
  isPublic,
  level,
  claimedLevel,
  xp,
  lessonsDone,
  streak,
  controls,
}: Props) {
  const display = displayName(name, username);
  const progress = xp % 100;
  const handle = <bdi dir="ltr">@{username}</bdi>;
  const Visibility = isPublic ? Globe : LockSimple;
  const stats = [
    [Lightning, "Total XP", xp],
    [BookOpen, "Lessons", lessonsDone],
    [Fire, "Day streak", streak],
  ] as const;
  return (
    <LayerCard className="profile-pass kumo-double">
      <header className="profile-cover">
        <ProfileArtwork />
        <div className="profile-visibility">
          <Visibility size={16} />
          {isPublic ? "Public" : "Private"}
          {controls}
        </div>
        <div className="profile-person">
          <div className="lb-avatar">
            <div className="profile-photo profile-frame" aria-hidden="true">
              {image ? (
                <img src={image} alt="" referrerPolicy="no-referrer" />
              ) : (
                Array.from(display)[0]?.toUpperCase()
              )}
            </div>
            {claimedLevel > 0 && (
              <span className="lb-equipped" title={"Claimed level " + claimedLevel}>
                <LevelBadge level={claimedLevel} />
              </span>
            )}
          </div>
          <div className="profile-name">
            <h1 dir="auto" title={display}>
              {display}
            </h1>
            {username &&
              (controls && isPublic ? (
                <Link
                  href={"/" + encodeURIComponent(username)}
                  prefetch={false}
                  title="View public profile"
                >
                  {handle}
                </Link>
              ) : (
                handle
              ))}
            {location && (
              <span>
                <MapPin size={16} />
                {location}
              </span>
            )}
          </div>
        </div>
        <div className="profile-level">
          <div>
            <strong>Level {level}</strong>
            <span>{levelTier(level).name}</span>
          </div>
          <progress aria-label="Level progress" value={progress} max={100} />
          <small>
            {100 - progress} XP to level {level + 1}
          </small>
        </div>
      </header>
      <dl className="profile-summary">
        {stats.map(([Icon, label, value]) => (
          <div key={label}>
            <dt>
              <Icon size={20} />
              {label}
            </dt>
            <dd>{value?.toLocaleString("en-US") ?? "—"}</dd>
          </div>
        ))}
      </dl>
      <footer className="profile-signature">
        <Link href="/">RienCode</Link>
      </footer>
    </LayerCard>
  );
}
