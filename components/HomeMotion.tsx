"use client";

import { useEffect, useState, type ReactNode } from "react";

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
