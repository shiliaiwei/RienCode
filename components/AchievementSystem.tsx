import { awardDefs, memberTier, memberTiers, type AchievementMetrics } from "@/lib/achievements";

export function BadgeArt({color,deep,kind="shield",label,size=92,locked=false}:{color:string;deep:string;kind?:string;label:string;size?:number;locked?:boolean}){
 const id=(label+kind).replace(/[^a-z0-9]/gi,"");
 return <svg className={`badge-art${locked?" locked":""}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label}>
  <defs><linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff"/><stop offset=".28" stopColor={color}/><stop offset=".62" stopColor={deep}/><stop offset="1" stopColor={color}/></linearGradient></defs>
  <path d="M18 48 4 38l8 24 14 8Z M102 48l14-10-8 24-14 8Z" fill={deep}/>
  <path d="M25 54 10 48l10 20 15 5Z M95 54l15-6-10 20-15 5Z" fill={color}/>
  <path d="M60 8 96 24v34c0 25-15 42-36 54C39 100 24 83 24 58V24Z" fill={`url(#m${id})`} stroke="#fff" strokeOpacity=".65" strokeWidth="2"/>
  <path d="M60 18 86 30v28c0 19-11 32-26 42C45 90 34 77 34 58V30Z" fill={deep}/>
  <path d="M60 24 80 34v24c0 15-8 25-20 33C48 83 40 73 40 58V34Z" fill={color} opacity=".92"/>
  {kind==="flame"?<path d="M60 34c8 13 17 18 17 30a17 17 0 1 1-34 0c0-8 5-12 8-19 2 5 5 7 8 8-2-7-1-13 1-19Z" fill="#fff"/>:
   kind==="gem"?<path d="M42 45h36l-7 27-11 13-11-13Z M42 45l10 13 8-18 8 18 10-13M49 72l11-14 11 14" fill="#fff" stroke={deep} strokeWidth="3" strokeLinejoin="round"/>:
   kind==="crown"?<path d="m38 68 4-27 13 14 5-22 5 22 13-14 4 27Z M40 76h40v8H40Z" fill="#fff"/>:
   kind==="star"?<path d="m60 32 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" fill="#fff"/>:
   kind==="wing"?<path d="M35 66c14-2 21-12 25-27 4 15 11 25 25 27-10 4-18 3-25-3-7 6-15 7-25 3Z M48 78h24l-4 10H52Z" fill="#fff"/>:
   <path d="M45 72V45h30v27l-15-9Z" fill="#fff"/>}
  <path d="M38 98h44l-6 12H44Z" fill={deep}/><circle cx="60" cy="103" r="4" fill="#fff"/>
 </svg>;
}
export function MemberTier({level,compact=false}:{level:number;compact?:boolean}){
 const t=memberTier(level);
 return <span className={`member-tier${compact?" compact":""}`} style={{"--tier":t.color,"--deep":t.deep,"--light":t.light} as React.CSSProperties} title={`${t.v} ${t.name}, ${t.metal}`}>
  <BadgeArt color={t.color} deep={t.deep} kind={t.index>=4?"crown":t.index>=2?"gem":"shield"} label={`${t.v} ${t.name}`} size={compact?42:76}/>
  <span><strong>{t.v}</strong><small>{t.name}</small></span>
 </span>;
}
export function TierLadder({level=1}:{level?:number}){
 return <div className="tier-ladder" aria-label="Member levels V1 to V6">{memberTiers.map(t=>{const active=level>=t.min;return <div key={t.v} className={`tier-card${active?" active":" locked"}`} style={{"--tier":t.color,"--deep":t.deep,"--light":t.light} as React.CSSProperties}>
  <BadgeArt color={t.color} deep={t.deep} kind={t.v==="V6"||t.v==="V5"?"crown":t.v==="V4"||t.v==="V3"?"gem":"shield"} label={`${t.v} ${t.name}`} size={86} locked={!active}/>
  <strong>{t.v}</strong><span>{t.name}</span><small>{t.metal} · Level {t.min}+</small>
 </div>})}</div>;
}
export default function AchievementSystem({metrics}:{metrics:AchievementMetrics}){
 const records=[
  ["Highest Level",`V${memberTier(metrics.level).index+1} · ${metrics.level}`,"#FF6B9D","#8A2447","crown"],
  ["Day Streak",String(metrics.streak),"#FF7A45","#8A2F12","flame"],
  ["Most XP",metrics.xp.toLocaleString(),"#FFC800","#8A6500","gem"],
  ["Lessons Done",String(metrics.lessons),"#58CC02","#2F6B08","wing"],
 ] as const;
 return <div className="achievement-system">
  <section><h2>Personal Records</h2><div className="record-grid">{records.map(([name,value,color,deep,kind])=><article key={name} className="record-card">
   <BadgeArt color={color} deep={deep} kind={kind} label={name} size={96}/><strong>{value}</strong><span>{name}</span></article>)}</div></section>
  <section><h2>Member Level</h2><TierLadder level={metrics.level}/></section>
  <section><h2>Awards</h2><div className="award-grid">{awardDefs.map(a=>{const value=Math.min(a.value(metrics),a.target);const earned=value>=a.target;return <article key={a.id} className={`award-card${earned?" earned":" locked"}`}>
   <BadgeArt color={a.color} deep={a.deep} kind={a.kind} label={a.name} size={104} locked={!earned}/>
   <strong>{a.name}</strong><span>{value} of {a.target}</span><small>{a.detail}</small>
   <div className="award-bar"><i style={{width:`${Math.round(value/a.target*100)}%`,background:a.color}}/></div>
  </article>})}</div></section>
 </div>;
}
export function AwardCatalog(){
 return <section className="award-catalog"><h2>Badges and Awards</h2><TierLadder level={10}/>
 <div className="award-grid">{awardDefs.map(a=><article key={a.id} className="award-card earned"><BadgeArt color={a.color} deep={a.deep} kind={a.kind} label={a.name} size={96}/><strong>{a.name}</strong><small>{a.detail}</small></article>)}</div></section>;
}
