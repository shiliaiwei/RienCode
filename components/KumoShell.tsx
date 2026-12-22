"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  Button,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  Dialog,
} from "@cloudflare/kumo";
import { Gear, GraduationCap, House, Trophy, X } from "@phosphor-icons/react";
import { Avatar, Brand, ProgressLine } from "./LearningUI";
import SettingsForm from "./SettingsForm";
import LevelPin from "./LevelPin";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/courses", label: "Courses", icon: GraduationCap },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
];
type Account = {
  name?: string;
  image?: string;
  username?: string;
  level: number;
  xp: number;
};
export default function KumoShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const path = usePathname();
  const [user, setUser] = useState<Account>();
  const [authReady, setAuthReady] = useState(false);
  const [open, toggle] = useState<boolean>();
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const resize = () => setMobile(media.matches);
    resize();
    media.addEventListener("change", resize);
    try {
      toggle(localStorage.getItem("riencode-sidebar") !== "collapsed");
    } catch {
      toggle(true);
    }
    let active = true;
    async function refresh() {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const session = await res.json();
        if (!session?.user?.id) {
          if (active) {
            setUser(undefined);
            setAuthReady(true);
          }
          return;
        }
        const details = await fetch("/api/settings", { cache: "no-store" });
        const info = details.ok ? await details.json() : {};
        if (active) {
          setUser({ ...session.user, ...info });
          setAuthReady(true);
        }
      } catch {
        if (active) setAuthReady(true);
      }
    }
    void refresh();
    window.addEventListener("riencode:account", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      media.removeEventListener("change", resize);
      window.removeEventListener("riencode:account", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  function setOpen(value: boolean) {
    toggle(value);
    try {
      localStorage.setItem(
        "riencode-sidebar",
        value ? "expanded" : "collapsed",
      );
    } catch {}
  }
  return (
    <SidebarProvider
      collapsible="icon"
      open={mobile ? undefined : open}
      onOpenChange={mobile ? undefined : setOpen}
      style={
        {
          "--sidebar-width": "260px",
          "--sidebar-width-icon": "76px",
        } as CSSProperties
      }
    >
      <div className="rc-shell">
        <Sidebar className="rc-sidebar">
          <SidebarHeader>
            <Brand />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {nav
                .filter(
                  (item) =>
                    item.href !== "/dashboard" || (authReady && user),
                )
                .map(({ href, label, icon: Icon }) => (
                <SidebarMenuButton
                  key={href}
                  icon={<Icon size={36} />}
                  href={href}
                  active={path === href}
                  aria-label={label}
                  aria-current={path === href ? "page" : undefined}
                  tooltip={label}
                >
                  {label}
                </SidebarMenuButton>
              ))}
            </SidebarMenu>
          </SidebarContent>
          {user?.level && (
            <SidebarFooter>
              <div className="rc-side-user">
                <div className="rc-row">
                  <strong>{user.name || user.username}</strong>
                  <LevelPin level={user.level} size="sm" />
                </div>
                <ProgressLine
                  value={user.xp % 100}
                  total={100}
                  label="Current level"
                />
                <div className="rc-titlebar">
                  <span>Level {user.level}</span>
                  {user.xp.toLocaleString()} XP
                </div>
              </div>
            </SidebarFooter>
          )}
        </Sidebar>
        <div className="rc-stage">
          <header className="rc-top">
            <SidebarTrigger
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            />
            <strong>{title}</strong>
            {user && (
              <>
                <Dialog.Root>
                  <Dialog.Trigger
                    render={(p) => (
                      <Button
                        variant="ghost"
                        aria-label="Settings"
                        title="Settings"
                        {...p}
                      >
                        <Gear size={23} />
                      </Button>
                    )}
                  />
                  <Dialog className="rc-settings rc-settings-dialog kumo-double-dialog">
                    <div className="rc-titlebar">
                      <Dialog.Title>Settings</Dialog.Title>
                      <Dialog.Close
                        render={(p) => (
                          <Button
                            variant="ghost"
                            {...p}
                            aria-label="Close settings"
                          >
                            <X size={20} />
                          </Button>
                        )}
                      />
                    </div>
                    <SettingsForm />
                  </Dialog>
                </Dialog.Root>
                <Avatar photo={user.image} />
              </>
            )}
          </header>
          <main className="rc-stage-body">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
