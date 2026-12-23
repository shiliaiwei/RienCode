import Link from "@/components/LearningLink";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { catalog, tracks } from "@/lib/path";
import { ProgressLine, TrackLogo } from "./LearningUI";
export default function TrackProgress({
  done,
  kh = false,
}: {
  kh?: boolean;
  done: Record<string, number>;
}) {
  return (
    <div className="rc-paths">
      {tracks.map((t) => {
        const count = done[t.key] || 0,
          total = catalog(t.key).length;
        return (
          <Link
            href={"/courses/" + t.key}
            key={t.key}
            className="rc-panel rc-path"
          >
            <div className="rc-row">
              <TrackLogo track={t} size={28} />
              <strong>{t.name}</strong>
              <ArrowUpRight size={18} />
            </div>
            <ProgressLine
              label={t.name + " lessons"}
              value={count}
              total={total}
              hue={t.color}
            />
            <div className="rc-titlebar">
              <span>
                {count} / {total} {kh ? "មេរៀន" : "lessons"}
              </span>
              <b>{Math.round((count / total) * 100)}%</b>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
