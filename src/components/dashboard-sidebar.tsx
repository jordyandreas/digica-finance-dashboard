"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Typography } from "@/components/atoms/typography";
import { SidebarProgramList } from "@/components/molecules/sidebar-program-list";
import { SidebarUserProfile } from "@/components/molecules/sidebar-user-profile";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { AdminProfile } from "@/lib/profile-role";
import { cn } from "@/lib/utils";
import { useDashboardMenus, type MenuItem } from "@/hooks/use-dashboard-menus";
import { resolvePublicAppOrigin } from "@/utils/program-public-link";

interface DashboardSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  userProfile?: AdminProfile | null;
}

const FLYOUT_CLOSE_DELAY_MS = 150;

function buildInitialOpenMenus(pathname: string): Record<string, boolean> {
  return {
    "/programs": pathname.startsWith("/programs"),
    "/courses": pathname.startsWith("/courses"),
  };
}

export function DashboardSidebar({
  isCollapsed,
  onToggle,
  userProfile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const menus = useDashboardMenus();
  const [openMenus, setOpenMenus] = useState(() =>
    buildInitialOpenMenus(pathname),
  );
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpenMenus((prev) => {
      const next = { ...prev };
      if (pathname.startsWith("/programs")) {
        next["/programs"] = true;
      }
      if (pathname.startsWith("/courses")) {
        next["/courses"] = true;
      }
      return next;
    });
  }

  const toggleMenu = (menuPath: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuPath]: !prev[menuPath],
    }));
  };

  return (
    <aside
      className={cn(
        "flex h-screen shrink-0 flex-col border-r border-brand-periwinkle/60 bg-gradient-premium transition-[width] duration-200",
        isCollapsed ? "w-16 p-2" : "w-64 p-6",
      )}
    >
      <div
        className={cn(
          "mb-6",
          isCollapsed
            ? "flex flex-col items-center gap-2"
            : "flex items-center justify-between",
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center",
            isCollapsed && "justify-center",
          )}
        >
          {isCollapsed ? (
            <Image
              src="/logo/logo-digica-initial.webp"
              alt="Digica Academy"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
          ) : (
            <Image
              src="/logo/logo-digica.webp"
              alt="Digica Academy"
              width={160}
              height={40}
              className="h-10 w-auto"
              priority
            />
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className={cn(isCollapsed && "h-8 w-8")}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
          <span className="sr-only">
            {isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          </span>
        </Button>
      </div>

      <nav className={cn("flex-1 space-y-2", isCollapsed && "space-y-1")}>
        {menus.map((item) => (
          <SidebarNavItem
            key={item.pathname}
            item={item}
            isCollapsed={isCollapsed}
            pathname={pathname}
            isSubmenuOpen={Boolean(openMenus[item.pathname])}
            onToggleSubmenu={() => toggleMenu(item.pathname)}
          />
        ))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-brand-periwinkle/60 pt-4">
        <a
          href={resolvePublicAppOrigin()}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center rounded-xl border border-brand-periwinkle/60 bg-background/70 text-sm font-medium shadow-sm backdrop-blur-sm transition-colors",
            "text-foreground hover:bg-accent hover:text-accent-foreground",
            isCollapsed ? "justify-center p-2.5" : "gap-2.5 px-3 py-2.5",
          )}
          aria-label="Buka Landing Page Digica"
        >
          <ExternalLink className="h-4 w-4 shrink-0 text-brand-muted" />
          {!isCollapsed && (
            <Typography variant="body2" tagName="span" className="text-inherit">
              Landing Page
            </Typography>
          )}
        </a>

        {userProfile ? (
          <SidebarUserProfile profile={userProfile} isCollapsed={isCollapsed} />
        ) : null}

        <Link
          href="/logout"
          className={cn(
            "flex items-center rounded-lg text-sm font-medium transition-colors",
            "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            isCollapsed ? "justify-center p-2" : "gap-3 px-3 py-2",
          )}
          title="Logout"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && (
            <Typography variant="body2" tagName="span" className="text-inherit">
              Logout
            </Typography>
          )}
        </Link>
      </div>
    </aside>
  );
}

interface SidebarNavItemProps {
  item: MenuItem;
  isCollapsed: boolean;
  pathname: string;
  isSubmenuOpen: boolean;
  onToggleSubmenu: () => void;
}

function SidebarNavItem({
  item,
  isCollapsed,
  pathname,
  isSubmenuOpen,
  onToggleSubmenu,
}: SidebarNavItemProps) {
  const hasSubmenu = Boolean(item.hasSubmenu);
  const isActive =
    pathname === item.pathname || pathname.startsWith(`${item.pathname}/`);

  if (isCollapsed && hasSubmenu) {
    return (
      <CollapsedSubmenuNavItem
        item={item}
        isActive={isActive}
      />
    );
  }

  if (isCollapsed) {
    return (
      <Link
        href={item.pathname}
        className={cn(
          "relative flex items-center justify-center rounded-lg p-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        )}
        title={
          item.badgeCount
            ? `${item.label} (${item.badgeCount} pending)`
            : item.label
        }
      >
        {item.icon}
        <span className="sr-only">{item.label}</span>
        {item.badgeCount ? (
          <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-amber-500" />
        ) : null}
      </Link>
    );
  }

  if (hasSubmenu) {
    return (
      <div>
        <div
          className={cn(
            "flex items-center rounded-lg text-sm font-medium transition-colors",
            isActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          <Link
            href={item.pathname}
            className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2"
          >
            {item.icon}
            <Typography
              variant="body2"
              tagName="span"
              className="truncate text-inherit"
            >
              {item.label}
            </Typography>
          </Link>
          <button
            type="button"
            onClick={onToggleSubmenu}
            className={cn(
              "mr-1 rounded-md p-1.5 transition-colors",
              isActive
                ? "hover:bg-primary-foreground/10"
                : "hover:bg-accent",
            )}
            aria-expanded={isSubmenuOpen}
            aria-label={
              isSubmenuOpen
                ? `Hide ${item.label.toLowerCase()} submenu`
                : `Show ${item.label.toLowerCase()} submenu`
            }
          >
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                isSubmenuOpen && "rotate-180",
              )}
            />
          </button>
        </div>
        {isSubmenuOpen && (
          <div className="relative ml-4 mt-1 border-l border-brand-periwinkle/60 pl-3">
            <SidebarProgramList
              items={item.items}
              isLoading={item.isLoadingItems}
              emptyMessage={item.emptySubmenuMessage}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.pathname}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {item.icon}
      <Typography
        variant="body2"
        tagName="span"
        className="min-w-0 flex-1 truncate text-inherit"
      >
        {item.label}
      </Typography>
      {item.badgeCount ? (
        <span
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold tabular-nums",
            isActive
              ? "bg-primary-foreground/20 text-primary-foreground"
              : "bg-amber-100 text-amber-800",
          )}
        >
          {item.badgeCount > 99 ? "99+" : item.badgeCount}
        </span>
      ) : null}
    </Link>
  );
}

interface CollapsedSubmenuNavItemProps {
  item: MenuItem;
  isActive: boolean;
}

function CollapsedSubmenuNavItem({
  item,
  isActive,
}: CollapsedSubmenuNavItemProps) {
  const [open, setOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleOpen = () => {
    clearCloseTimeout();
    setOpen(true);
  };

  const handleClose = () => {
    clearCloseTimeout();
    closeTimeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, FLYOUT_CLOSE_DELAY_MS);
  };

  useEffect(() => {
    return () => clearCloseTimeout();
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Link
          href={item.pathname}
          className={cn(
            "flex items-center justify-center rounded-lg p-2 text-sm font-medium transition-colors",
            isActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
          title={item.label}
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onFocus={handleOpen}
          onBlur={handleClose}
        >
          {item.icon}
          <span className="sr-only">{item.label}</span>
        </Link>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        sideOffset={8}
        className="w-56 p-2"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
      >
        <Typography
          variant="body2"
          tagName="p"
          className="mb-1 px-2 font-semibold text-foreground"
        >
          {item.label}
        </Typography>
        <SidebarProgramList
          items={item.items}
          isLoading={item.isLoadingItems}
          emptyMessage={item.emptySubmenuMessage}
        />
      </PopoverContent>
    </Popover>
  );
}
