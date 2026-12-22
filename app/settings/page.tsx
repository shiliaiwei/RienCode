import { requireAuth } from "@/lib/require-auth";

import Link from "next/link";
import { eq } from "drizzle-orm";
import { Button, Text } from "@cloudflare/kumo";
import { SignIn, SignOut } from "@phosphor-icons/react/dist/ssr";
import { auth, signOut } from "@/auth"; import { db, hasDatabase } from "@/lib/db"; import { accounts } from "@/lib/db/schema";
import KumoShell from "@/components/KumoShell"; import SettingsForm from "@/components/SettingsForm";
export default async function Page(){
  await requireAuth("/settings");
 const session=await auth(); let provider="";
 if(session?.user?.id&&hasDatabase&&db){ const [a]=await db.select().from(accounts).where(eq(accounts.userId,session.user.id)).limit(1); if(a)provider=a.provider; }
 return <KumoShell title="Settings"><div className="mx-auto grid w-full max-w-2xl gap-4 px-6 py-8">
 <Text as="h1" variant="heading" size="lg">Settings</Text>
 <SettingsForm initialName={session?.user?.name??""} provider={provider}/>
 {session?.user?(
  <form action={async()=>{"use server";await signOut({redirectTo:"/"});}}>
   <Button variant="secondary" type="submit"><SignOut size={16}/>Sign out</Button></form>
 ):(<div><Link href="/login"><Button variant="primary"><SignIn size={16}/>Sign in</Button></Link></div>)}
 </div></KumoShell>}
