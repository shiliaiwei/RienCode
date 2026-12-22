import Link from "next/link";
import { Button, LayerCard } from "@cloudflare/kumo";
import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import { MarkGithubIcon } from "@primer/octicons-react";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  const target = typeof callbackUrl === "string" && /^\/(?!\/)[a-zA-Z0-9_/?=&.%-]*$/.test(callbackUrl) ? callbackUrl : "/dashboard";
  const session = await auth();
  if (session?.user) redirect(target);
  return (
    <main style={{ minHeight: "100vh", background: "#000", position: "relative", overflow: "hidden" }} className="grid place-items-start justify-center px-4 pt-16 pb-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/lidar-terrain.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center bottom" }} />
      <div className="grid w-full max-w-sm justify-items-center gap-5" style={{ position: "relative", zIndex: 1 }}>
        <Link href="/" aria-label="RienCode">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-primary.png" alt="" style={{ height: 160, width: "auto", display: "block" }} />
        </Link>
        <LayerCard className="kumo-double w-full p-6" style={{ background: "#242F40" }}>
          <div className="grid gap-3">
            <h1 style={{color:"white",fontSize:22,fontWeight:600,textAlign:"center"}}>{target.startsWith("/dashboard/practice/") ? "Sign in to practice" : "Sign in to RienCode"}</h1>
            <form className="w-full" action={async () => { "use server"; await signIn("google", { redirectTo: target }); }}>
              <Button variant="primary" type="submit" className="w-full" style={{width:"100%",justifyContent:"center"}}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logos/google.svg" alt="" width={16} height={16} />
                Continue with Google
              </Button>
            </form>
            <form className="w-full" action={async () => { "use server"; await signIn("github", { redirectTo: target }); }}>
              <Button variant="secondary" type="submit" className="w-full" style={{width:"100%",justifyContent:"center"}}>
                <MarkGithubIcon size={16} />
                Continue with GitHub
              </Button>
            </form>
          </div>
        </LayerCard>
      </div>
    </main>
  );
}
