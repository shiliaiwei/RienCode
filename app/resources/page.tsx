import { Text } from "@cloudflare/kumo";
import KumoShell from "@/components/KumoShell";
import ResourcesClient from "@/components/ResourcesClient";
export default async function Page(){return <KumoShell title="Resources"><div className="mx-auto grid w-full max-w-6xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Resources</Text>

<ResourcesClient/></div></KumoShell>}
