import { requireAuth } from "@/lib/require-auth";

import Link from "next/link";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { Code, Play } from "@phosphor-icons/react/dist/ssr";
import KumoShell from "@/components/KumoShell";
const projects=[
 {name:"Profile page",logo:"/logos/html5.svg",level:"HTML",text:"Build your own profile page with heading, paragraph, image and links."},
 {name:"Landing page",logo:"/logos/css3.svg",level:"CSS",text:"Style a landing page with Flex, Grid and responsive layout."},
 {name:"Quiz app",logo:"/logos/javascript.svg",level:"JavaScript",text:"Make a quiz app with buttons, score and live result."},
];
export default async function Page(){
  await requireAuth("/projects");return <KumoShell title="Projects"><div className="mx-auto grid w-full max-w-6xl gap-4 px-6 py-8">
<Text as="h1" variant="heading" size="lg">Projects</Text><Text variant="secondary">Build real projects after each course.</Text>
<div className="grid gap-4 md:grid-cols-3">{projects.map(p=>(
 <LayerCard key={p.name} className="kumo-double p-6"><div className="grid gap-3">
  {/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.logo} alt="" width={44} height={44}/>
  <Badge variant="secondary"><Code size={16}/> {p.level}</Badge>
  <Text variant="heading" size="lg">{p.name}</Text><Text variant="secondary">{p.text}</Text>
  <div><Link href="/learn"><Button variant="secondary"><Play size={16}/>Start in lesson screen</Button></Link></div>
 </div></LayerCard>))}</div></div></KumoShell>}
