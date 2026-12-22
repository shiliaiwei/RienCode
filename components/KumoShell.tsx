"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Button, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, Text, Dialog,
} from "@cloudflare/kumo";
import { BookOpen, CalendarCheck, Code, FolderOpen, Gear, Cards, GraduationCap, House, Play, Question, SignIn, Trophy, User } from "@phosphor-icons/react";
import SettingsForm from "@/components/SettingsForm";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/courses", label: "Courses", icon: GraduationCap },
  { href: "/learn", label: "Learn", icon: BookOpen, badge: "HTML" },
  { href: "/daily", label: "Daily practice", icon: CalendarCheck },
  { href: "/quiz", label: "Quiz", icon: Question },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/resources", label: "Resources", icon: Cards },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Gear },
  { href: "/login", label: "Sign in", icon: SignIn },
];

export default function KumoShell({ title, children }: { title: string; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-kumo-canvas">
        <Sidebar>
          <SidebarHeader>
            <Link href="/dashboard" aria-label="RienCode dashboard" className="flex items-center gap-2 px-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-primary.png" alt="" style={{ height: 30, width: "auto", display: "block" }} />
              <Text as="span" variant="heading">RienCode</Text>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel><span className="flex items-center gap-1.5"><GraduationCap size={16} />Learn code</span></SidebarGroupLabel>
              <SidebarMenu>
                {nav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      active={path === item.href || (item.href==="/dashboard" && path.startsWith("/dashboard/"))}
                      onClick={() => { window.location.href = item.href; }}
                    >
                      <item.icon size={16} />
                      <span>{item.label}</span>
                      {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel><span className="flex items-center gap-1.5"><Code size={16} />Courses</span></SidebarGroupLabel>
              <SidebarMenu>
                {[
                  { label: "HTML", logo: "/logos/html5.svg", badge: "60" },
                  { label: "CSS", logo: "/logos/css3.svg", badge: "80" },
                  { label: "JavaScript", logo: "/logos/javascript.svg", badge: "120" },
                ].map((c) => (
                  <SidebarMenuItem key={c.label}>
                    <SidebarMenuButton onClick={() => { window.location.href = "/courses/"+c.label.toLowerCase(); }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.logo} alt="" width={16} height={16} />
                      <span>{c.label}</span>
                      <SidebarMenuBadge>{c.badge}</SidebarMenuBadge>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center gap-2 px-2">
              <Trophy size={16} />
              
            </div>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 items-center gap-3 border-b border-kumo-line bg-kumo-base px-4">
            <SidebarTrigger />
            <Text as="span" variant="heading">{title}</Text>
            <span className="flex-1" />
            <Dialog.Root>
              <Dialog.Trigger render={(props: any) => <Button variant="ghost" aria-label="Settings" {...props}><Gear size={16} /></Button>} />
              <Dialog className="kumo-double-dialog p-6">
                <Dialog.Title>Settings</Dialog.Title>
                <Dialog.Description>Personal settings. Dark is default.</Dialog.Description>
                <SettingsForm />
                <Dialog.Close render={(props: any) => <Button variant="secondary" {...props}>Close</Button>} />
              </Dialog>
            </Dialog.Root>
            <Link href="/dashboard"><Button variant="secondary"><Play size={16} />My learning</Button></Link>
            <Link href="/profile"><Button variant="primary"><User size={16} />Profile</Button></Link>
          </header>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
