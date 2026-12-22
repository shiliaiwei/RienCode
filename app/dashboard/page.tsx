import { requireAuth } from "@/lib/require-auth";
import Link from "next/link";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { ArrowRight, BookOpen, CalendarCheck, CheckCircle, Code, Eye, Flame, FolderOpen, GraduationCap, Play, Question, SignIn, Trophy } from "@phosphor-icons/react/dist/ssr";
import KumoShell from "@/components/KumoShell";

const courses = [
  { name: "HTML", logo: "/logos/html5.svg", lessons: "About 60 lessons", groups: "7 groups", text: "Build the structure of every web page, step by step.", badge: "Start here" },
  { name: "CSS", logo: "/logos/css3.svg", lessons: "About 80 lessons", groups: "8 groups", text: "Style, layout, Flex, Grid, responsive design and animation.", badge: "Next" },
  { name: "JavaScript", logo: "/logos/javascript.svg", lessons: "About 120 lessons", groups: "9 groups", text: "Make pages move, react and work with real data.", badge: "Then" },
];

export default async function Page() {
  await requireAuth("/dashboard");
  return (
    <KumoShell title="Dashboard">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8">
        <LayerCard className="kumo-double p-8">
          <div className="grid gap-4">
            <div><Badge variant="secondary"><GraduationCap size={16} /> Welcome back</Badge></div>
            <Text as="h1" variant="heading" size="lg">Learn HTML, CSS and JavaScript step by step</Text>
            <Text as="p" variant="secondary">
              Lesson, code and live preview on one screen. Practice live, track progress and earn rewards.
              Track progress, XP and streak.
            </Text>
            <div className="flex flex-wrap gap-3">
              <Link href="/learn"><Button variant="primary"><Play size={16} />Start Lesson 1 <ArrowRight size={16} /></Button></Link>
              <Link href="/profile"><Button variant="secondary"><SignIn size={16} />My profile</Button></Link>
            </div>
          </div>
        </LayerCard>

        <div className="grid gap-4 md:grid-cols-3">
          {courses.map((c) => (
            <LayerCard key={c.name} className="kumo-double p-6">
              <div className="grid gap-3">
                <div className="flex items-center justify-between">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.logo} alt={`${c.name} logo`} width={44} height={44} />
                  <Badge variant="secondary">{c.badge}</Badge>
                </div>
                <Text as="h2" variant="heading" size="lg">{c.name}</Text>
                <Text as="p" variant="secondary">{c.text}</Text>
                <Text as="p" variant="secondary" size="sm">{c.lessons} · {c.groups}</Text>
                <div><Link href="/learn"><Button variant="secondary"><BookOpen size={16} />View course</Button></Link></div>
              </div>
            </LayerCard>
          ))}
        </div>

        <LayerCard className="kumo-double p-6">
          <div className="grid gap-4">
            <Text as="h2" variant="heading" size="lg">One screen. No switching.</Text>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-1"><BookIcon /><Text variant="heading">1. Read the lesson</Text><Text variant="secondary">Short steps in simple English, with Khmer on the lesson screen.</Text></div>
              <div className="grid gap-1"><Code size={20} /><Text variant="heading">2. Write code</Text><Text variant="secondary">Monaco editor, VS Code dark theme, line numbers and autocomplete.</Text></div>
              <div className="grid gap-1"><Eye size={20} /><Text variant="heading">3. See it live</Text><Text variant="secondary">Preview updates beside your code. Check answer and earn XP.</Text></div>
            </div>
          </div>
        </LayerCard>

        <div className="grid gap-4 md:grid-cols-3">
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><Trophy size={20} /><Text variant="heading">Rewards</Text><Text variant="secondary">XP per lesson, level up, badge per group.</Text></div></LayerCard>
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><CheckCircle size={20} /><Text variant="heading">Progress</Text><Text variant="secondary">Lesson done, score, saved code and last practice.</Text></div></LayerCard>
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><Flame size={20} /><Text variant="heading">Streak</Text><Text variant="secondary">Practice every day and keep your streak alive.</Text></div></LayerCard>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><CalendarCheck size={20} /><Text variant="heading">Daily practice</Text><Text variant="secondary">One challenge every day, streak and XP.</Text><div><Link href="/daily"><Button variant="secondary">Open daily</Button></Link></div></div></LayerCard>
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><Question size={20} /><Text variant="heading">Quiz</Text><Text variant="secondary">Quick questions, instant score.</Text><div><Link href="/quiz"><Button variant="secondary">Open quiz</Button></Link></div></div></LayerCard>
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><FolderOpen size={20} /><Text variant="heading">Projects</Text><Text variant="secondary">Profile page, landing page, quiz app.</Text><div><Link href="/projects"><Button variant="secondary">Open projects</Button></Link></div></div></LayerCard>
          <LayerCard className="kumo-double p-6"><div className="grid gap-2"><Trophy size={20} /><Text variant="heading">Leaderboard</Text><Text variant="secondary">Top learners by XP.</Text><div><Link href="/leaderboard"><Button variant="secondary">Open leaderboard</Button></Link></div></div></LayerCard>
        </div>
      </div>
    </KumoShell>
  );
}
function BookIcon() { return <BookOpen size={20} />; }
