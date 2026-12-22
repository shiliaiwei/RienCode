import MyLearning from "@/components/MyLearning";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import KumoShell from "@/components/KumoShell";
export default async function Page() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fdashboard");
  return (
    <KumoShell title="Dashboard">
      <MyLearning />
    </KumoShell>
  );
}
