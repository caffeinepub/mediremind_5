import { cn } from "@/lib/utils";
import { History, LayoutDashboard, Pill } from "lucide-react";
import type { TabId } from "../types";

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-6 w-6" />,
  },
  {
    id: "medications",
    label: "My Medications",
    icon: <Pill className="h-6 w-6" />,
  },
  { id: "history", label: "History", icon: <History className="h-6 w-6" /> },
];

// Desktop sidebar
export function SidebarNav({ active, onChange }: Props) {
  return (
    <nav className="hidden md:flex flex-col w-64 min-h-screen bg-card border-r border-border p-6 gap-2 shadow-card">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Pill className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground leading-none">
              Medi
            </h1>
            <span className="font-display text-2xl font-bold text-primary leading-none">
              Remind
            </span>
          </div>
        </div>
        <p className="text-muted-foreground text-sm mt-2">
          Your medication companion
        </p>
      </div>

      {TABS.map((tab) => (
        <button
          type="button"
          key={tab.id}
          onClick={() => onChange(tab.id)}
          data-ocid={`nav.${tab.id}.link`}
          className={cn(
            "tap-target flex items-center gap-4 px-4 rounded-xl text-lg font-medium transition-all text-left",
            active === tab.id
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}

      <div className="mt-auto pt-8">
        <p className="text-sm text-muted-foreground text-center">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </nav>
  );
}

// Mobile bottom tabs
export function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 safe-area-bottom">
      <div className="flex">
        {TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => onChange(tab.id)}
            data-ocid={`nav.${tab.id}.link`}
            className={cn(
              "flex-1 tap-target flex flex-col items-center justify-center gap-1 py-3 transition-all",
              active === tab.id
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.icon}
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
