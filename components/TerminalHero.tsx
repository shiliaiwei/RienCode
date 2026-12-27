import { randomInt } from "node:crypto";
import { hardware, headlines, parts } from "@/lib/hardware";

export default function TerminalHero() {
  const part = parts[randomInt(parts.length)];
  const [first, second, last] = headlines[randomInt(headlines.length)].split(" ");

  return (
    <section className="rc-intro rc-width" aria-labelledby="rc-title">
      <h1 id="rc-title">
        {first} {second} <span>{last}.</span>
      </h1>
      <div className="rc-spec">
        <img
          className={part === "board" ? "rc-motherboard" : undefined}
          src={part === "board" ? "/terminal-board-mobile.webp" : `/hardware/${part}.webp`}
          alt={hardware[part]}
          width={512}
          height={341}
          fetchPriority="high"
          draggable={false}
        />
      </div>
    </section>
  );
}
