import { auth } from "@/auth";
import { redirect } from "next/navigation";
import KumoShell from "@/components/KumoShell";
import SettingsForm from "@/components/SettingsForm";
export default async function Page() {
  if (!(await auth())?.user?.id) redirect("/login?callbackUrl=%2Fsettings");
  return (
    <KumoShell title="Settings">
      <div className="rc-account rc-settings">
        <h1>Settings</h1>
        <SettingsForm />
      </div>
    </KumoShell>
  );
}
