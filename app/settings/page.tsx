import { auth } from "@/auth";
import { redirect } from "next/navigation";
import KumoShell from "@/components/KumoShell";
import MyLearning from "@/components/MyLearning";

export default async function SettingsPage() {
  if (!(await auth())?.user?.id) redirect("/login?callbackUrl=%2Fsettings");
  return (
    <KumoShell title="Dashboard">
      <MyLearning />
    </KumoShell>
  );
}
