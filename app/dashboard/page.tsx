import MyLearning from "@/components/MyLearning";
import {auth} from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayerCard, Text } from "@cloudflare/kumo";
import { BookOpen, Code, Eye } from "@phosphor-icons/react/dist/ssr";
import KumoShell from "@/components/KumoShell";


export default async function Page() {
  const session=await auth();
  if(!session?.user?.id) redirect("/login?callbackUrl=%2Fdashboard");
  return (
    <KumoShell title="Dashboard">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8">
        <MyLearning/>
        <LayerCard className="kumo-double p-6"><div className="grid gap-4">
          <Text as="h2" variant="heading" size="lg">One screen. No switching.</Text>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="grid gap-1"><BookOpen size={24}/><Text variant="heading">1. Hands-on lesson</Text></div>
            <div className="grid gap-1"><Code size={24}/><Text variant="heading">2. Write code</Text></div>
            <div className="grid gap-1"><Eye size={24}/><Text variant="heading">3. See it live</Text></div>
          </div></div></LayerCard>
      </div>
    </KumoShell>
  );
}
function BookIcon() { return <BookOpen size={20} />; }
