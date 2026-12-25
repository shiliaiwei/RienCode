"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

export function FloatingHeader({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="rc-home-head" data-compact={compact}>
      {children}
    </header>
  );
}

export function CourseLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="trail-step"
      href={href}
      prefetch={false}
      onPointerMove={({
        currentTarget: card,
        clientX,
        clientY,
        pointerType,
      }) => {
        if (
          pointerType === "touch" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--x", clientX - rect.left + "px");
        card.style.setProperty("--y", clientY - rect.top + "px");
      }}
      onPointerLeave={({ currentTarget: card }) => {
        card.style.removeProperty("--x");
        card.style.removeProperty("--y");
      }}
    >
      {children}
    </Link>
  );
}
