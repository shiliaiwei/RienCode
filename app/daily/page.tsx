
import { Text } from "@cloudflare/kumo"; import KumoShell from "@/components/KumoShell"; import DailyClient from "@/components/DailyClient";
export default async function Page(){return <KumoShell title="Daily practice"><div className="mx-auto grid w-full max-w-3xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Daily practice</Text><DailyClient/></div></KumoShell>}
