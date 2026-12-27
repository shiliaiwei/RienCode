import { useId } from "react";

// LiDAR programming aesthetic. The crest and all scan lines inherit one hue.
export default function ProfileArtwork() {
  const id = useId();
  return (
    <div className="profile-art" aria-hidden="true">
      <svg
        className="profile-scan"
        viewBox="0 0 720 180"
        preserveAspectRatio="none"
        fill="none"
      >
        {Array.from({ length: 38 }, (_, i) => (
          <path
            key={i}
            d={`M0 125 C130 ${162 + i} 170 ${-48 + i * 5} 298 ${61 + i * 2}
                S450 ${165 - i * 3} 520 ${112 - i}
                S644 ${-18 + i * 4} 720 ${50 + i * 2}`}
            stroke="var(--pc-accent)"
            strokeWidth={i % 6 ? 1.45 : 0.65}
            strokeDasharray={i % 6 ? "0.1 5" : undefined}
            strokeLinecap="round"
            opacity={i % 6 ? 0.65 : 0.35}
          />
        ))}
      </svg>
      <svg className="profile-crest" viewBox="0 0 220 190" fill="none">
        <defs>
          <path id={id + "-hex"} d="M110 9 176 47V123L110 161 44 123V47Z" />
          <g id={id + "-sprig"} fill="var(--pc-accent)">
            <path
              d="M100 171Q21 159 22 79"
              stroke="var(--pc-light)"
              strokeWidth="1.4"
              fill="none"
            />
            <path d="M22 92Q11 72 28 54Q31 75 22 92ZM24 108Q5 97 5 78Q20 88 24 108ZM30 123Q9 117 4 100Q24 109 30 123ZM41 139Q18 137 11 121Q31 126 41 139ZM56 154Q34 155 22 142Q45 143 56 154ZM78 165Q55 172 39 160Q60 156 78 165ZM99 171Q78 184 60 174Q81 165 99 171Z" />
            <path d="M25 107Q22 93 37 80Q35 98 25 107ZM31 124Q28 110 39 99Q40 115 31 124ZM43 140Q36 127 44 115Q49 129 43 140ZM59 154Q47 145 51 132Q62 141 59 154ZM79 165Q62 161 63 146Q76 153 79 165Z" />
          </g>
        </defs>
        <use href={"#" + id + "-sprig"} />
        <use
          href={"#" + id + "-sprig"}
          transform="translate(220) scale(-1 1)"
        />
        <use
          href={"#" + id + "-hex"}
          fill="var(--pc-night)"
          stroke="var(--pc-accent)"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <use
          href={"#" + id + "-hex"}
          stroke="var(--pc-light)"
          strokeWidth="1.4"
        />
        <path
          d="M110 17 169 51V119L110 153 51 119V51Z"
          fill="var(--pc-deep)"
          stroke="var(--pc-bright)"
        />
        <path
          d="m51 51 59-34 59 34-59 34Z"
          fill="var(--pc-accent)"
          opacity=".45"
        />
        <path d="M51 119V51l59 34v68Z" fill="var(--pc-night)" opacity=".55" />
        <path
          d="M51 51 169 119M51 119 169 51M110 17V153M110 25 162 55V115L110 145 58 115V55Z"
          stroke="var(--pc-light)"
          strokeDasharray="1 3"
          opacity=".7"
        />
        <g transform="translate(110 85)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <g
              key={angle}
              transform={`rotate(${angle})`}
              stroke="var(--pc-light)"
              strokeWidth=".65"
            >
              <path d="M0 0 -14-19 0-53Z" fill="var(--pc-light)" />
              <path d="M0 0 14-19 0-53Z" fill="var(--pc-accent)" />
            </g>
          ))}
        </g>
        <path d="m110 164 6 7-6 7-6-7Z" fill="var(--pc-light)" />
      </svg>
    </div>
  );
}
