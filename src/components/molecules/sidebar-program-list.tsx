"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Typography } from "@/components/atoms/typography";
import { cn } from "@/lib/utils";

export type SidebarSubmenuItem = {
  label: string;
  pathname: string;
  Icon: LucideIcon;
};

interface SidebarProgramListProps {
  items: SidebarSubmenuItem[];
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
  itemClassName?: string;
}

export function SidebarProgramList({
  items,
  isLoading = false,
  emptyMessage = "No active items",
  className,
  itemClassName,
}: SidebarProgramListProps) {
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className={cn("space-y-1", className)}>
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-8 animate-pulse rounded-md bg-brand-periwinkle/30"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={cn("px-3 py-2", className)}>
        <Typography
          variant="body2"
          tagName="span"
          className="text-muted-foreground"
        >
          {emptyMessage}
        </Typography>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1", className)}>
      {items.map((item) => {
        const entityPrefix = extractEntityPrefix(item.pathname);
        const isActive =
          Boolean(entityPrefix) && pathname.startsWith(entityPrefix);
        const Icon = item.Icon;

        return (
          <Link
            key={item.pathname}
            href={item.pathname}
            className={cn(
              "flex items-center gap-2 truncate rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              itemClassName,
            )}
            title={item.label}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <Typography
              variant="body2"
              tagName="span"
              className="min-w-0 flex-1 truncate text-inherit"
            >
              {item.label}
            </Typography>
          </Link>
        );
      })}
    </div>
  );
}

/** `/programs/abc/overview` → `/programs/abc`; `/courses/abc/edit` → `/courses/abc` */
function extractEntityPrefix(itemPathname: string): string {
  const match = itemPathname.match(/^(\/[^/]+\/[^/]+)/);
  return match?.[1] ?? "";
}
