import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Server auth gate: only logged-in users may access app pages. */
export async function requireAuth(callbackPath: string) {
  const session = await auth();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  return session;
}
