"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Button, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, Text, Dialog,
} from "@cloudflare/kumo";
import { Gear, GraduationCap, House, Trophy, User } from "@phosphor-icons/react";
import SettingsForm from "@/components/SettingsForm";
import LevelPin from "@/components/LevelPin";
import { levelTier } from "@/lib/league";

const ringColor=(l:number)=>levelTier(l).color;
const nav = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/courses", label: "Courses", icon: GraduationCap },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
];

export default function KumoShell({ title, children }: { title: string; children: React.ReactNode }) {
  const path = usePathname();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useEffect(() => { setSidebarOpen(localStorage.getItem("riencode-sidebar") !== "collapsed"); }, []);
  const setSidebar = (open: boolean) => { setSidebarOpen(open); localStorage.setItem("riencode-sidebar", open ? "expanded" : "collapsed"); };
  useEffect(() => { Promise.all([fetch("/api/auth/session").then(r=>r.json()),fetch("/api/progress").then(r=>r.ok?r.json():null).catch(()=>null)]).then(([d,p])=>setUser(d?.user?{...d.user,...(p?.user||{})}:null)).catch(()=>{}); }, []);
  return (
    <SidebarProvider collapsible="icon" open={sidebarOpen} onOpenChange={setSidebar} style={{"--sidebar-width":"22rem","--sidebar-width-icon":"84px"} as React.CSSProperties}>
      <div className="flex min-h-screen w-full bg-kumo-canvas">
        <Sidebar>
          <SidebarHeader>
            <Link href="/dashboard" aria-label="RienCode dashboard" className="sidebar-brand flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-primary.png" alt="" style={{ height: 56, width: "auto", display: "block" }} />
              <span className="sidebar-brand-title">RienCode</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              
              <SidebarMenu>
                {nav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      className="yt-nav-item"
                      active={path === item.href || (item.href==="/dashboard" && path.startsWith("/dashboard/"))}
                      onClick={() => { window.location.href = item.href; }}
                    >
                      <item.icon size={36} />
                      <span className="yt-nav-label" style={{fontSize:21,fontWeight:650}}>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          {user && <SidebarFooter>
            <div className="flex items-center gap-2 px-2">
              <span className="level-avatar level-avatar-sm" style={{"--ring":ringColor(user.level||1)} as React.CSSProperties}>{user.image ? <img src={user.image} alt="" /> : <User size={20} />}</span>
              <span className="sidebar-footer-text grid gap-1"><span className="flex flex-wrap items-center gap-2"><strong>{user.name}</strong><LevelPin level={user.level||1} size="sm"/></span><small>Signed in</small></span>
            </div>
          </SidebarFooter>}
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 items-center gap-3 border-b border-kumo-line bg-kumo-base px-4">
            <SidebarTrigger aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} className="sidebar-collapse-trigger" />
            <Text as="span" variant="heading">{title}</Text>
            <span className="flex-1" />
            {user && <><Dialog.Root>
              <Dialog.Trigger render={(props: any) => <Button variant="ghost" aria-label="Settings" title="Settings" className="yt-tooltip topbar-icon-only" data-tip="Settings" {...props}><Gear size={28} /></Button>} />
              <Dialog className="kumo-double-dialog settings-dialog p-6">
                <Dialog.Title>Settings</Dialog.Title>
                
                <SettingsForm />
                <Dialog.Close render={(props: any) => <Button variant="secondary" {...props}>Close</Button>} />
              </Dialog>
            </Dialog.Root>
            <Link href="/profile" aria-label="Profile" title="Profile" className="yt-tooltip topbar-icon-only topbar-avatar" data-tip="Profile">{user.image?<img src={user.image} alt=""/>:<User size={28}/>}</Link></>}
          </header>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
