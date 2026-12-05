"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  CornerDownLeft,
  Moon,
  Plus,
  Search,
  Sun,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";
import { companyPath } from "@/utils/company-path";

interface CommandAction {
  id: string;
  label: string;
  group: string;
  keywords?: string;
  icon?: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: NavItem[];
  companySlug: string;
  canCreateTicket: boolean;
}

export function CommandPalette({
  open,
  onOpenChange,
  navItems,
  companySlug,
  canCreateTicket,
}: CommandPaletteProps) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const actions = React.useMemo<CommandAction[]>(() => {
    const list: CommandAction[] = [];

    if (canCreateTicket) {
      list.push({
        id: "action-new-ticket",
        label: "Criar novo chamado",
        group: "Ações rápidas",
        keywords: "novo ticket abrir chamado",
        icon: Plus,
        onSelect: () => {
          onOpenChange(false);
          router.push(companyPath(companySlug, "/tickets/new"));
        },
      });
    }

    for (const item of navItems) {
      if (item.url) {
        list.push({
          id: `nav-${item.url}`,
          label: item.title,
          group: "Navegação",
          icon: item.icon,
          onSelect: () => {
            onOpenChange(false);
            router.push(companyPath(companySlug, item.url!));
          },
        });
      }
      if (item.items?.length) {
        for (const sub of item.items) {
          if (!sub.url) continue;
          list.push({
            id: `nav-${sub.url}`,
            label: sub.title,
            group: item.title,
            keywords: `${item.title} ${sub.title}`,
            icon: item.icon,
            onSelect: () => {
              onOpenChange(false);
              router.push(companyPath(companySlug, sub.url!));
            },
          });
        }
      }
    }

    list.push({
      id: "action-toggle-theme",
      label: "Alternar tema claro / escuro",
      group: "Preferências",
      keywords: "dark light mode tema aparencia",
      icon: Sun,
      onSelect: () => {
        const isDark = document.documentElement.classList.contains("dark");
        setTheme(isDark ? "light" : "dark");
        onOpenChange(false);
      },
    });

    return list;
  }, [navItems, companySlug, canCreateTicket, onOpenChange, router, setTheme]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((action) => {
      const haystack =
        `${action.label} ${action.group} ${action.keywords ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [actions, query]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, CommandAction[]>();
    for (const item of filtered) {
      const group = map.get(item.group) ?? [];
      group.push(item);
      map.set(item.group, group);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    }
  };

  let flatIndex = -1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={handleKeyDown}
        className="max-w-lg gap-0 overflow-hidden border-border/70 p-0 shadow-lg data-[state=open]:animate-none data-[state=closed]:animate-none"
      >
        <DialogTitle className="sr-only">Navegação rápida</DialogTitle>

        <div className="flex items-center gap-2.5 border-b border-border/60 px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir para página ou executar ação..."
            aria-label="Buscar páginas e ações"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            autoFocus
          />
          <kbd className="hidden rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Nenhum resultado para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            grouped.map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-1.5 last:mb-0">
                <div className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
                  {groupName}
                </div>
                <div className="space-y-0.5">
                  {groupItems.map((action) => {
                    flatIndex += 1;
                    const idx = flatIndex;
                    const isSelected = idx === activeIndex;
                    const Icon = action.icon ?? ArrowRight;

                    return (
                      <button
                        key={action.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={action.onSelect}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors duration-150",
                          isSelected
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground/85 hover:bg-accent/50",
                        )}
                      >
                        {action.id === "action-toggle-theme" ? (
                          <span className="relative flex h-4 w-4 items-center justify-center text-muted-foreground">
                            <Sun className="h-4 w-4 scale-100 dark:scale-0" />
                            <Moon className="absolute h-4 w-4 scale-0 dark:scale-100" />
                          </span>
                        ) : (
                          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="flex-1 truncate font-medium">
                          {action.label}
                        </span>
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-3.5 py-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border/70 bg-background px-1 font-mono text-[10px]">
                ↑↓
              </kbd>
              navegar
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border/70 bg-background px-1 font-mono text-[10px]">
                ↵
              </kbd>
              abrir
            </span>
          </div>
          <span className="font-mono text-[10px]">ZenTask</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
