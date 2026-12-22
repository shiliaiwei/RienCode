import { requireAuth } from "@/lib/require-auth";

import { Text } from "@cloudflare/kumo"; import KumoShell from "@/components/KumoShell"; import QuizClient from "@/components/QuizClient";
export default async function Page(){
  await requireAuth("/quiz");return <KumoShell title="Quiz"><div className="mx-auto grid w-full max-w-3xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Quick quiz</Text><Text variant="secondary">5 questions. HTML, CSS and JavaScript basics.</Text><QuizClient/></div></KumoShell>}
