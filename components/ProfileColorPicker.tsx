import { brandBlue, brandCyan, profileColor } from "@/lib/profile-color";
import ProfileArtwork from "./ProfileArtwork";
import "./profile-card.css";

const presets = [
  ["Brand blue", brandBlue],
  ["Brand cyan", brandCyan],
] as const;

export default function ProfileColorPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (color: string) => void;
}) {
  const color = profileColor(value);
  return (
    <div role="group" aria-label="Profile color" className="profile-picker">
      <div
        className="profile-sample"
        style={{ "--pc-accent": color } as React.CSSProperties}
      >
        <ProfileArtwork />
        <h3>Profile color</h3>
        <output>{color.toUpperCase()}</output>
      </div>
      <div className="profile-swatches">
        {presets.map(([name, hex]) => (
          <button
            data-cli="tab"
            key={hex}
            type="button"
            aria-pressed={color === hex}
            onClick={() => onChange(hex)}
          >
            <span style={{ backgroundColor: hex }} />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
