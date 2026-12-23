import {
  Code,
  TreeStructure,
  Layout,
  Textbox,
  FilmStrip,
  Browser,
  FileHtml,
  Palette,
  TextT,
  BoundingBox,
  SquaresFour,
  Rows,
  GridFour,
  Devices,
  WaveSine,
  Terminal,
  BracketsAngle,
  Function as FunctionIcon,
  BracketsCurly,
  BracketsSquare,
  TreeView,
  CursorClick,
  Timer,
  Cpu,
} from "@phosphor-icons/react/dist/ssr";
import type { Track } from "@/lib/path";
import type { CSSProperties } from "react";
const icons = {
  html: [Code, TreeStructure, Layout, Textbox, FilmStrip, Browser, FileHtml],
  css: [
    Palette,
    TextT,
    BoundingBox,
    SquaresFour,
    Rows,
    GridFour,
    Devices,
    WaveSine,
  ],
  javascript: [
    Terminal,
    BracketsAngle,
    FunctionIcon,
    BracketsCurly,
    BracketsSquare,
    TreeView,
    CursorClick,
    Timer,
    Cpu,
  ],
};
const tones = [
  "#61ede4",
  "#ad9bff",
  "#ffab67",
  "#7ebdff",
  "#f28faf",
  "#bbef70",
  "#ffd56a",
];
export default function PartIcon({
  track,
  number,
}: {
  track: Track;
  number: number;
}) {
  const Icon = icons[track.key][number - 1];
  return (
    <span
      className="part-icon"
      aria-hidden
      style={{ "--tone": tones[(number - 1) % tones.length] } as CSSProperties}
    >
      <Icon size={29} weight="duotone" />
    </span>
  );
}
