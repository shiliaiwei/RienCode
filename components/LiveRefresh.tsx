"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden && document.hasFocus()) router.refresh(); }, 15000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
