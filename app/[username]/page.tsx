import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { progress, users } from "@/lib/db/schema";
import LevelPin from "@/components/LevelPin";
export const dynamic="force-dynamic"; export const revalidate=0;
const reserved=new Set(["api","courses","daily","dashboard","leaderboard","learn","login","profile","projects","quiz","resources","settings","variants","favicon.ico"]);
async function getUser(username:string){
 if(!db||reserved.has(username.toLowerCase())||!/^[a-zA-Z0-9_-]{3,40}$/.test(username)) return null;
 const [u]=await db.select().from(users).where(sql`lower(${users.username})=${username.toLowerCase()}`).limit(1); return u||null;
}
export async function generateMetadata({params}:{params:Promise<{username:string}>}){
 const {username}=await params; const u=await getUser(username).catch(()=>null);
 if(!u||!u.isPublic) return {title:"RienCode profile"};
 return {title:`${u.name||username} (@${u.username}) · RienCode`,description:u.summary||`${u.name||username} on RienCode`,openGraph:{title:`${u.name||username} · RienCode`,images:u.image?[u.image]:[]}};
}
export default async function PublicProfile({params}:{params:Promise<{username:string}>}){
 const {username}=await params; const u=await getUser(username).catch(()=>null); if(!u) notFound();
 const session=await auth().catch(()=>null); const owner=session?.user?.id===u.id;
 if(!u.isPublic&&!owner) notFound();
 let lessons=0; if(db){try{const [r]=await db.select({n:sql<number>`count(*)::int`}).from(progress).where(and(eq(progress.userId,u.id),eq(progress.completed,true))); lessons=r?.n||0;}catch{}}
 const name=u.name||u.username||username; const state=u.leagueCity||u.location||"Cambodia";
 return <main className="public-profile">
  <header className="public-top"><Link href="/" className="public-brand"><img src="/logo-primary.png" alt="RienCode"/><strong>RienCode</strong></Link><nav><Link href="/courses">Courses</Link><Link href="/leaderboard">Leaderboard</Link><Link href={owner?"/profile":"/login"}>{owner?"Edit profile":"Sign in"}</Link></nav></header>
  <section className="public-card">
   {owner&&<p className="public-owner">{u.isPublic?"Public profile":"Private preview · only you can see this"} · <Link href="/profile">Profile setting</Link></p>}
   <div className="public-head">
    {u.image?<img className="public-avatar" src={u.image} alt={name}/>:<span className="public-avatar public-initial">{name.slice(0,1).toUpperCase()}</span>}
    <div className="profile-identity"><div className="profile-name-row"><h1>{name}</h1><LevelPin level={u.level}/></div>
    <span className="profile-username">@{u.username}</span>
    <span className="public-state"><img src="/flags/cambodia.svg" alt="Cambodia flag"/>{state}</span></div>
   </div>
   {u.summary&&<p className="public-summary">{u.summary}</p>}
   <div className="profile-stats">
    <div className="profile-stat xp"><b>{u.xp.toLocaleString()}</b>Total XP</div>
    <div className="profile-stat level"><b>Level {u.level}</b>Current level</div>
    <div className="profile-stat lessons"><b>{lessons}</b>Lessons complete</div>
    <div className="profile-stat streak"><b>{u.streak}</b>Day streak</div>
   </div>
   {(u.skills||u.interests)&&<div className="public-tags">{[u.skills,u.interests].filter(Boolean).join(",").split(",").map(s=>s.trim()).filter(Boolean).slice(0,12).map(s=><span key={s}>{s}</span>)}</div>}
  </section>
 </main>;
}
