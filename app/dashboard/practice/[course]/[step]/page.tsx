import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import { catalog, trackFor, practiceAddress, lessonId } from "@/lib/path";
import Practice from "@/components/Practice";
import "../../../../workspace.css";
export default async function Lesson({
  params,
}: {
  params: Promise<{ course: string; step: string }>;
}) {
  const { course, step } = await params,
    t = trackFor(course),
    i = Number(step) - 1;
  const rows = catalog(course);
  if (!t || !rows[i] || String(i + 1) !== step) notFound();
  const session = await auth();
  if (!session?.user?.id)
    redirect(
      "/login?callbackUrl=" + encodeURIComponent(practiceAddress(course, i)),
    );
  const [settings] = db
    ? await db
        .select({ preferences: users.preferences })
        .from(users)
        .where(eq(users.id, session.user.id))
    : [];
  return (
    <Practice
      sound={settings?.preferences?.sound}
      mode={settings?.preferences?.mode}
      key={session.user.id + ":" + lessonId(course, i)}
      track={t}
      drill={rows[i]}
      index={i}
      total={rows.length}
      owner={session.user.id}
      photo={session.user.image}
    />
  );
}
