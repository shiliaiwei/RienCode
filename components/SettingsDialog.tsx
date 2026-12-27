"use client";
import "@/app/kumo.css";
import { useState } from "react";
import { Button, Dialog } from "@cloudflare/kumo";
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
            <Button
              data-cli="compact"
              variant="secondary"
              aria-label="Profile color"
              {...p}
            >
              Color
            </Button>
          ) : (
            <Button
              data-cli="compact"
              variant="ghost"
              aria-label="Settings"
              title="Settings"
              {...p}
            >
              Settings
            </Button>
          )
        }
      />
      <Dialog className="rc-settings rc-settings-dialog kumo-double-dialog account-dialog">
        <header className="account-title">
          <Dialog.Title>Settings</Dialog.Title>
          <Dialog.Close
            render={(p) => (
              <Button
                data-cli="compact"
                variant="ghost"
                {...p}
                aria-label="Close settings"
              >
                Close
              </Button>
            )}
          />
        </header>
        {open && <SettingsForm colorShortcut={colorShortcut} />}
      </Dialog>
    </Dialog.Root>
  );
}
