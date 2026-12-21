/* Detailed isometric project scenes. Brand 3 + white/gray tints/shades only.
   Daylight -> dusk on card hover/focus/active (CSS in globals.css). */

const INK = "#111827";
const BLUE = "#0B6DE0";
const RED = "#E11D48";

function Cloud({ x, y, s = 1, o = 0.95 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <g className="iso-cloud" transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#ffffff">
      <ellipse cx="0" cy="0" rx="26" ry="11" />
      <ellipse cx="-16" cy="4" rx="17" ry="8" />
      <ellipse cx="17" cy="4" rx="18" ry="8" />
      <ellipse cx="2" cy="-7" rx="16" ry="10" />
    </g>
  );
}

function Tree({ x, y, s = 1, tone = BLUE }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="2" cy="2" rx="17" ry="5" fill={INK} opacity=".16" />
      <polygon points="-3,0 3,0 2,-20 -2,-20" fill={INK} />
      <polygon points="0,0 3,0 2,-20 0,-20" fill="#374151" />
      <circle cx="-11" cy="-26" r="13" fill={tone} opacity=".55" />
      <circle cx="11" cy="-27" r="14" fill={tone} opacity=".75" />
      <circle cx="0" cy="-38" r="17" fill={tone} />
      <circle cx="-6" cy="-43" r="6" fill="#ffffff" opacity=".35" />
      <circle cx="7" cy="-31" r="2.4" fill={RED} />
      <circle cx="-9" cy="-24" r="2.2" fill={RED} />
      <circle cx="1" cy="-47" r="2.2" fill="#ffffff" opacity=".8" />
    </g>
  );
}

function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="1" rx="8" ry="2.6" fill={INK} opacity=".18" />
      <rect x="-1.4" y="-34" width="2.8" height="34" fill={INK} />
      <rect x="-1.4" y="-34" width="1.4" height="34" fill="#4b5563" />
      <circle className="iso-lamp" cx="0" cy="-38" r="10" fill="#ffffff" opacity=".25" />
      <circle cx="0" cy="-38" r="4.6" fill="#ffffff" stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

function Windows({ x, y, dx, dy, cols, rows, w = 11, h = 13, skew = 0 }: {
  x: number; y: number; dx: number; dy: number; cols: number; rows: number; w?: number; h?: number; skew?: number;
}) {
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * dx + r * skew;
      const wy = y + c * dy + r * 22;
      const lit = (r + c) % 2 === 0;
      cells.push(
        <g key={`${r}-${c}`}>
          <polygon points={`${wx},${wy} ${wx + w},${wy - w * 0.32} ${wx + w},${wy - w * 0.32 + h} ${wx},${wy + h}`} fill={INK} opacity=".9" />
          <polygon className="iso-win" points={`${wx + 1.6},${wy + 1.6} ${wx + w - 1.6},${wy - w * 0.32 + 1.6} ${wx + w - 1.6},${wy - w * 0.32 + h - 1.6} ${wx + 1.6},${wy + h - 1.6}`} fill={lit ? "#ffffff" : BLUE} />
          <line x1={wx + w / 2} y1={wy - w * 0.16 + 1.6} x2={wx + w / 2} y2={wy - w * 0.16 + h - 1.6} stroke={INK} strokeWidth="1" opacity=".5" />
        </g>
      );
    }
  }
  return <>{cells}</>;
}

/* Back building, different per project */
function Building({ kind, accent }: { kind: string; accent: string }) {
  if (kind === "profile") {
    /* House / studio with pitched roof */
    return (
      <g>
        <ellipse className="iso-shadow" cx="112" cy="198" rx="74" ry="15" />
        {/* side wall + front wall */}
        <polygon points="58,192 58,128 112,108 112,196" fill="#ffffff" />
        <polygon points="112,108 158,126 158,196 112,196" fill="#e5e7eb" />
        <polygon points="58,192 112,196 112,202 58,198" fill="#d1d5db" />
        {/* roof faces */}
        <polygon points="48,130 108,82 112,108 58,128" fill={RED} />
        <polygon points="108,82 168,108 158,126 112,108" fill="#9f1239" />
        <polygon points="48,130 58,128 112,108 108,82" fill={RED} opacity=".0" />
        <polyline points="48,130 108,82 168,108" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {/* chimney */}
        <polygon points="132,92 132,72 146,78 146,98" fill="#9ca3af" />
        <polygon points="132,72 139,68 153,74 146,78" fill="#6b7280" />
        <circle className="iso-cloud" cx="150" cy="58" r="6" fill="#ffffff" opacity=".8" />
        <circle className="iso-cloud" cx="160" cy="48" r="8" fill="#ffffff" opacity=".6" />
        {/* door + steps + windows */}
        <polygon points="92,196 92,158 108,152 108,196" fill={INK} />
        <polygon points="95,196 95,161 105,157 105,196" fill={BLUE} />
        <circle cx="103" cy="178" r="1.8" fill="#ffffff" />
        <polygon points="86,198 114,198 120,204 80,204" fill="#9ca3af" />
        <Windows x={64} y={140} dx={0} dy={0} cols={1} rows={1} w={14} h={16} />
        <Windows x={120} y={134} dx={18} dy={7} cols={2} rows={1} w={12} h={15} />
        <Windows x={120} y={162} dx={18} dy={7} cols={2} rows={1} w={12} h={15} />
        {/* round attic window */}
        <circle cx="110" cy="104" r="8" fill={INK} />
        <circle className="iso-win" cx="110" cy="104" r="5.6" fill="#ffffff" />
        {/* sign board */}
        <polygon points="62,116 92,106 92,116 62,126" fill={accent} />
        <circle cx="77" cy="114" r="4" fill="#ffffff" />
      </g>
    );
  }
  if (kind === "landing") {
    /* Shop building with awning */
    return (
      <g>
        <ellipse className="iso-shadow" cx="110" cy="200" rx="76" ry="15" />
        <polygon points="54,196 54,104 108,86 108,198" fill="#ffffff" />
        <polygon points="108,86 162,104 162,196 108,198" fill="#e5e7eb" />
        {/* roof slab */}
        <polygon points="46,106 108,80 170,102 108,128" fill={BLUE} />
        <polygon points="46,106 108,128 108,136 46,114" fill="#084e9e" />
        <polygon points="170,102 108,128 108,136 170,110" fill={INK} />
        {/* roof box + sign */}
        <polygon points="84,92 84,70 122,60 122,84" fill={INK} />
        <polygon points="84,70 122,60 132,66 94,76" fill="#374151" />
        <text x="90" y="84" fontSize="11" fontWeight="800" fill="#ffffff" fontFamily="Familjen Grotesk, sans-serif" transform="skewY(-6)">CSS</text>
        <Windows x={62} y={118} dx={20} dy={-6} cols={2} rows={1} w={13} h={16} />
        <Windows x={116} y={112} dx={19} dy={6} cols={2} rows={1} w={12} h={15} />
        {/* striped awning */}
        <g>
          <polygon points="58,152 108,138 118,152 68,168" fill={RED} />
          <polygon points="70,149 80,146 90,160 80,164" fill="#ffffff" />
          <polygon points="92,143 102,140 112,154 102,158" fill="#ffffff" />
          <polygon points="68,168 118,152 118,158 68,174" fill="#9f1239" />
        </g>
        {/* shop glass + door */}
        <polygon points="62,196 62,172 100,162 100,196" fill={INK} />
        <polygon className="iso-win" points="66,193 66,175 82,170 82,193" fill={BLUE} />
        <polygon className="iso-win" points="85,193 85,169 97,166 97,193" fill="#ffffff" />
        <polygon points="118,196 118,158 140,165 140,196" fill={INK} />
        <polygon points="122,196 122,162 136,167 136,196" fill={BLUE} />
        <circle cx="133" cy="180" r="1.8" fill="#ffffff" />
        <Windows x={146} y={140} dx={0} dy={0} cols={1} rows={1} w={11} h={14} />
      </g>
    );
  }
  /* Quiz arcade / lab tower */
  return (
    <g>
      <ellipse className="iso-shadow" cx="110" cy="200" rx="74" ry="15" />
      <polygon points="60,196 60,118 106,102 106,198" fill={INK} />
      <polygon points="106,102 154,118 154,196 106,198" fill="#1f2937" />
      {/* dome roof */}
      <path d="M56 120 Q107 66 158 118 L146 124 Q107 84 68 126 Z" fill={BLUE} />
      <path d="M107 78 Q130 92 146 118 L136 121 Q124 98 107 88 Z" fill="#084e9e" />
      {/* antenna + beacon */}
      <line x1="107" y1="76" x2="107" y2="50" stroke={INK} strokeWidth="3" />
      <circle className="iso-lamp" cx="107" cy="46" r="9" fill={RED} opacity=".3" />
      <circle cx="107" cy="46" r="4.6" fill={RED} />
      {/* big ? sign */}
      <polygon points="76,132 96,126 96,148 76,154" fill="#ffffff" />
      <text x="81" y="148" fontSize="20" fontWeight="800" fill={RED} fontFamily="Familjen Grotesk, sans-serif" transform="skewY(-8)">?</text>
      <Windows x={112} y={126} dx={18} dy={6} cols={2} rows={2} w={12} h={14} />
      <Windows x={66} y={162} dx={0} dy={0} cols={1} rows={1} w={13} h={15} />
      {/* arcade door arch */}
      <polygon points="112,196 112,168 134,174 134,196" fill="#030712" />
      <polygon points="116,196 116,172 130,176 130,196" fill={BLUE} />
      <circle cx="127" cy="185" r="1.8" fill="#ffffff" />
      {/* side annex */}
      <polygon points="154,196 154,156 178,164 178,196" fill="#374151" />
      <polygon points="150,158 166,148 184,156 168,166" fill={RED} />
      <Windows x={160} y={168} dx={0} dy={0} cols={1} rows={1} w={11} h={13} />
    </g>
  );
}

/* Browser panel with depth, front right */
function Browser({ kind, accent }: { kind: string; accent: string }) {
  return (
    <g>
      <ellipse className="iso-shadow" cx="282" cy="224" rx="82" ry="14" />
      {/* depth side + top */}
      <polygon points="330,86 348,98 348,206 330,194" fill={INK} />
      <polygon points="206,74 330,86 348,98 224,86" fill={accent} />
      {/* face */}
      <polygon points="206,74 330,86 330,194 206,182" fill="#ffffff" stroke="#e5e7eb" />
      {/* browser bar */}
      <polygon points="206,74 330,86 330,104 206,92" fill={INK} />
      <circle cx="220" cy="84" r="4" fill={RED} />
      <circle cx="234" cy="85.4" r="4" fill={BLUE} />
      <circle cx="248" cy="86.8" r="4" fill="#ffffff" />
      <polygon points="262,84 318,89.4 318,97 262,91.6" fill="#374151" />
      {kind === "profile" && (
        <g>
          <circle cx="240" cy="128" r="19" fill={accent} />
          <circle cx="240" cy="121" r="8" fill="#ffffff" />
          <path d="M226 143c4-10 24-10 28 0" fill="#ffffff" />
          <polygon points="270,112 318,117 318,127 270,122" fill={INK} />
          <polygon points="270,132 302,135 302,143 270,140" fill="#9ca3af" />
          <polygon points="270,148 310,152 310,160 270,156" fill={BLUE} opacity=".55" />
          <polygon points="220,160 318,169 318,178 220,169" fill="#e5e7eb" />
          <polygon points="220,160 262,164 262,173 220,169" fill={accent} opacity=".6" />
        </g>
      )}
      {kind === "landing" && (
        <g>
          <polygon points="220,112 292,119 292,133 220,126" fill={INK} />
          <polygon points="220,138 272,143 272,151 220,146" fill="#9ca3af" />
          <polygon points="220,158 258,162 258,176 220,172" fill={accent} />
          <polygon points="298,116 320,118 320,172 298,169" fill={accent} opacity=".22" />
          <circle cx="309" cy="138" r="10" fill={accent} />
          <polygon points="302,164 316,166 309,150" fill="#ffffff" opacity=".85" />
        </g>
      )}
      {kind === "quiz" && (
        <g>
          <text x="222" y="140" fontSize="36" fontWeight="800" fill={accent} fontFamily="Familjen Grotesk, sans-serif">?</text>
          <polygon points="254,116 318,122 318,132 254,126" fill={INK} />
          <polygon points="254,138 298,142 298,150 254,146" fill="#9ca3af" />
          <polygon points="220,152 318,161 318,175 220,166" fill="#f3f4f6" />
          <polygon points="220,152 318,161 318,175 220,166" fill="none" stroke="#e5e7eb" />
          <path d="M232 163l7 7 13-14" stroke={RED} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="262,160 306,164 306,171 262,167" fill={BLUE} opacity=".65" />
        </g>
      )}
      {/* floating code chip */}
      <g className="iso-float">
        <polygon points="188,196 238,188 252,198 202,208" fill={INK} />
        <polygon points="188,196 202,208 202,216 188,204" fill="#030712" />
        <polygon points="252,198 202,208 202,216 252,206" fill="#1f2937" />
        <text x="198" y="204" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="'Geist Mono Highlight','JetBrains Mono',monospace" transform="skewY(-4)">&lt;/&gt;</text>
        <circle cx="232" cy="196" r="3" fill={RED} />
      </g>
    </g>
  );
}

export default function IsoScene({ accent, kind }: { accent: string; kind: string }) {
  return (
    <svg className="iso-scene" viewBox="0 0 400 280" role="img" aria-hidden="true">
      <rect className="iso-sky" x="0" y="0" width="400" height="280" />
      {/* distant skyline */}
      <g fill={BLUE} opacity=".16">
        <polygon points="18,150 18,96 44,88 44,150" />
        <polygon points="48,150 48,116 70,110 70,150" />
        <polygon points="330,148 330,92 358,84 358,148" />
        <polygon points="362,148 362,112 384,106 384,148" />
      </g>
      <g fill="#ffffff" opacity=".55">
        <rect x="26" y="106" width="7" height="9" /><rect x="26" y="124" width="7" height="9" />
        <rect x="340" y="102" width="7" height="9" /><rect x="340" y="120" width="7" height="9" />
      </g>
      <circle className="iso-sun" cx="338" cy="46" r="23" fill={RED} />
      <circle className="iso-sun" cx="338" cy="46" r="30" fill={RED} opacity=".18" />
      <g className="iso-moon"><circle cx="338" cy="46" r="19" fill="#ffffff" /><circle className="iso-moon-cut" cx="349" cy="38" r="16" /></g>
      <circle className="iso-star" cx="46" cy="40" r="3" fill="#ffffff" />
      <circle className="iso-star" cx="104" cy="26" r="2.4" fill="#ffffff" />
      <circle className="iso-star" cx="196" cy="38" r="2.6" fill="#ffffff" />
      <circle className="iso-star" cx="262" cy="24" r="2.2" fill="#ffffff" />
      <circle className="iso-star" cx="372" cy="86" r="2.4" fill="#ffffff" />
      <Cloud x={74} y={52} s={1} />
      <Cloud x={238} y={34} s={0.72} o={0.85} />
      <Cloud x={356} y={104} s={0.6} o={0.7} />

      {/* layered ground platform */}
      <polygon points="200,252 372,182 200,112 28,182" fill="#ffffff" />
      <polygon points="28,182 200,252 200,272 28,202" fill="#c7cedb" />
      <polygon points="372,182 200,252 200,272 372,202" fill="#8b95a7" />
      <polygon points="200,240 348,180 200,120 52,180" fill="#eef3fb" />
      <polygon points="52,180 200,240 200,248 52,188" fill="#dbe4f2" />
      <polygon points="348,180 200,240 200,248 348,188" fill="#b9c6da" />
      {/* inner plot + grass patches (brand blue tints) */}
      <polygon points="200,230 326,179 200,128 74,179" fill="#ffffff" />
      <polygon points="96,196 150,174 196,192 142,214" fill={BLUE} opacity=".14" />
      <polygon points="238,206 300,181 326,192 264,218" fill={BLUE} opacity=".12" />
      <polygon points="150,150 196,132 226,144 180,162" fill={RED} opacity=".10" />
      {/* road with dashes */}
      <polygon points="128,238 226,196 258,208 160,252" fill={INK} opacity=".88" />
      <polygon points="128,238 160,252 160,258 128,244" fill="#030712" />
      <g stroke="#ffffff" strokeWidth="3" strokeDasharray="9 8" opacity=".9">
        <line x1="150" y1="240" x2="240" y2="202" />
      </g>
      {/* path to building */}
      <polygon points="104,204 150,188 168,196 122,214" fill="#e5e7eb" />
      <g stroke="#c7cedb" strokeWidth="2">
        <line x1="118" y1="202" x2="132" y2="210" /><line x1="134" y1="196" x2="148" y2="204" />
      </g>
      {/* fence */}
      <g stroke={INK} strokeWidth="2.4" opacity=".55">
        <line x1="56" y1="186" x2="56" y2="172" /><line x1="72" y1="194" x2="72" y2="180" />
        <line x1="88" y1="202" x2="88" y2="188" /><line x1="52" y1="180" x2="92" y2="196" />
      </g>

      <Building kind={kind} accent={accent} />
      <Browser kind={kind} accent={accent} />

      <Tree x={44} y={206} s={0.92} />
      <Tree x={356} y={204} s={1.02} tone={INK} />
      <Tree x={316} y={228} s={0.72} />
      <Tree x={82} y={228} s={0.66} tone={RED} />
      <Lamp x={176} y={226} />
      <Lamp x={286} y={214} />
      {/* bushes + flowers */}
      <g>
        <circle cx="150" cy="216" r="9" fill={BLUE} opacity=".7" /><circle cx="162" cy="212" r="7" fill={BLUE} />
        <circle cx="248" cy="228" r="8" fill={INK} opacity=".75" /><circle cx="259" cy="224" r="6" fill={BLUE} />
        <circle cx="146" cy="212" r="2" fill={RED} /><circle cx="160" cy="208" r="2" fill="#ffffff" />
        <circle cx="252" cy="224" r="2" fill={RED} />
      </g>
    </svg>
  );
}
