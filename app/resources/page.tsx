import { requireAuth } from "@/lib/require-auth";
import { Text } from "@cloudflare/kumo";
import KumoShell from "@/components/KumoShell";
import ResourcesClient from "@/components/ResourcesClient";
export default async function Page(){
  await requireAuth("/resources");return <KumoShell title="Resources"><div className="mx-auto grid w-full max-w-6xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Resources</Text>
<Text variant="secondary">Cheatsheets, guides, glossary and quizzes. </Text>
<ResourcesClient/></div></KumoShell>}
