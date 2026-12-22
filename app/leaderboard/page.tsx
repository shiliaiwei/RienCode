import { requireAuth } from "@/lib/require-auth";

import { desc } from "drizzle-orm";
import { Badge, LayerCard, Text } from "@cloudflare/kumo";
import { Lightning, Medal, Trophy } from "@phosphor-icons/react/dist/ssr";
import { db, hasDatabase } from "@/lib/db"; import { users } from "@/lib/db/schema";
import KumoShell from "@/components/KumoShell";
export const dynamic="force-dynamic";
export default async function Page(){
  await requireAuth("/leaderboard");
 let rows:{name:string|null;image:string|null;xp:number;level:number;streak:number}[]=[];
 if(hasDatabase&&db){ try{ rows=await db.select({name:users.name,image:users.image,xp:users.xp,level:users.level,streak:users.streak}).from(users).orderBy(desc(users.xp)).limit(20);}catch{} }
 return <KumoShell title="Leaderboard"><div className="mx-auto grid w-full max-w-3xl gap-4 px-6 py-8">
 <div className="flex items-center gap-2"><Trophy size={20}/><Text as="h1" variant="heading" size="lg">Leaderboard</Text></div>
 <Text variant="secondary">Top learners by XP, real database query.</Text>
 <LayerCard className="kumo-double p-6"><div className="grid gap-2">
 {rows.length===0?<Text variant="secondary">No learners yet. Sign in, finish Lesson 1, and be first.</Text>:rows.map((r,i)=>(
  <div key={i} className="flex items-center gap-3 border-b border-kumo-line pb-2">
   <Badge variant="secondary">{i+1}</Badge>
   {r.image?/* eslint-disable-next-line @next/next/no-img-element */<img src={r.image} alt="" width={28} height={28} style={{borderRadius:"50%"}}/>:<Medal size={20}/>}
   <Text variant="heading">{r.name??"Learner"}</Text><span className="flex-1"/>
   <Badge variant="secondary">Level {r.level}</Badge>
   <Badge variant="secondary"><Lightning size={16}/> {r.xp} XP</Badge>
   <Text variant="secondary" size="sm">{r.streak} day streak</Text>
  </div>))}
 </div></LayerCard></div></KumoShell>}
