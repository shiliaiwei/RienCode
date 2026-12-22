import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import KumoShell from "@/components/KumoShell";
import { Lock, SignIn } from "@phosphor-icons/react/dist/ssr";
import { MarkGithubIcon } from "@primer/octicons-react";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  const target = callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/dashboard";
  const session = await auth();
  if (session?.user) redirect(target);
  return (
    <KumoShell title="Sign in">
      <div className="mx-auto grid w-full max-w-md gap-4 px-6 py-10">
        <LayerCard className="kumo-double p-8">
          <div className="grid gap-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-primary.png" alt="" style={{ height: 44, width: "auto", display: "block" }} />
              <Text as="span" variant="heading" size="lg">RienCode</Text>
            </div>
            <div className="flex items-center gap-2"><SignIn size={20} /><Text as="h1" variant="heading" size="lg">Welcome back</Text></div>
            <Text as="p" variant="secondary">Sign in to access your dashboard, courses, progress, XP and rewards.</Text>
            <form action={async () => { "use server"; await signIn("google", { redirectTo: target }); }}>
              <Button variant="primary" type="submit" className="w-full">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logos/google.svg" alt="" width={16} height={16} />Continue with Google</Button>
            </form>
            <form action={async () => { "use server"; await signIn("github", { redirectTo: target }); }}>
              <Button variant="secondary" type="submit" className="w-full"><MarkGithubIcon size={16} />Continue with GitHub</Button>
            </form>
            <div><Badge variant="secondary"><Lock size={16} /> Login required for dashboard and courses.</Badge></div>
          </div>
        </LayerCard>
      </div>
    </KumoShell>
  );
}
