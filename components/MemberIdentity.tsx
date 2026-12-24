import Link from "next/link";
import { displayName } from "@/lib/identity";
import LevelPin from "./LevelPin";
import "@/app/account.css";

type Props = {
  name?: string | null;
  username?: string | null;
  level: number;
  profile?: boolean;
  linked?: boolean;
};

// The level always keeps its space. Unusually long names can be read
// in full by scrolling the name itself, without moving the badge.
export default function MemberIdentity({
  name,
  username,
  level,
  profile,
  linked,
}: Props) {
  const display = displayName(name, username);
  const Name = profile ? "h1" : "strong";
  const handle = username && (
    <bdi className="rc-member-handle" title={"@" + username}>
      @{username}
    </bdi>
  );
  return (
    <div className={"rc-member" + (profile ? " rc-member-profile" : "")}>
      <div className="rc-member-line">
        <Name className="rc-member-name" dir="auto" title={display}>
          {display}
        </Name>
        <LevelPin level={level} size={profile ? "md" : "sm"} />
      </div>
      {linked && username ? (
        <Link
          href={"/" + encodeURIComponent(username)}
          prefetch={false}
          className="rc-handle-link"
          title="View public profile"
        >
          {handle}
        </Link>
      ) : (
        handle
      )}
    </div>
  );
}
