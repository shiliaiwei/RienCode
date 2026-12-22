import { requireAuth } from "@/lib/require-auth";

import { Text } from "@cloudflare/kumo";
import KumoShell from "@/components/KumoShell";
import CoursesClient from "@/components/CoursesClient";
export default async function Page(){
  await requireAuth("/courses");return <KumoShell title="Courses"><div className="mx-auto grid w-full max-w-6xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Courses</Text>
<Text variant="secondary">HTML first, then CSS, then JavaScript. Search and bookmark lessons.</Text>
<CoursesClient/></div></KumoShell>}
