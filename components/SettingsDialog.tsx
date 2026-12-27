"use client";
import "@/app/kumo.css";
import { useState } from "react";
import { Button, Dialog } from "@cloudflare/kumo";
import { Gear, Palette, X } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import SettingsForm from "./SettingsForm";
import "@/app/settings.css";

export default function SettingsDialog({
  direct = false,
  colorShortcut = false,
}: {
  colorShortcut?: boolean;
  direct?: boolean;
}) {
  const [open, setOpen] = useState(direct);
  const router = useRouter();
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next && direct) router.replace("/dashboard");
      }}
    >
      <Dialog.Trigger
        render={(p) =>
          colorShortcut ? (
            <Button variant="secondary" aria-label="Profile color" {...p}>
              <Palette size={16} /> Color
            </Button>
          ) : (
            <Button
              variant="ghost"
              aria-label="Settings"
              title="Settings"
              {...p}
            >
              <Gear size={23} />
            </Button>
          )
        }
      />
      <Dialog className="rc-settings rc-settings-dialog kumo-double-dialog account-dialog">
        <header className="account-title">
          <Dialog.Title>Settings</Dialog.Title>
          <Dialog.Close
            render={(p) => (
              <Button variant="ghost" {...p} aria-label="Close settings">
                <X size={20} />
              </Button>
            )}
          />
        </header>
        {open && <SettingsForm colorShortcut={colorShortcut} />}
      </Dialog>
    </Dialog.Root>
  );
}
