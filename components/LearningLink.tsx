"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { createPortal } from "react-dom";

// Keep the previous screen visible during navigation. A root loading boundary
// would start the response before notFound() and auth redirects can set status.
function Pending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return createPortal(
    <div
      className="rc-page-load rc-loading"
      role="progressbar"
      aria-label="Loading page"
    >
      <div />
    </div>,
    document.body,
  );
}

export default function LearningLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <Pending />
    </Link>
  );
}
