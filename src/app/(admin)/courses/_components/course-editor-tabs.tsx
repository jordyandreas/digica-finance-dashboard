"use client";

import { Typography } from "@/components/atoms/typography";
import { cn } from "@/lib/utils";

export const COURSE_EDITOR_TABS = [
  { id: "overview", label: "Overview" },
  { id: "curriculum", label: "Curriculum" },
  { id: "practice-assignment", label: "Practice assignment" },
] as const;

export type CourseEditorTabId = (typeof COURSE_EDITOR_TABS)[number]["id"];

type CourseEditorTabsProps = {
  activeTab: CourseEditorTabId;
  onTabChange: (tab: CourseEditorTabId) => void;
  /** Tabs that require a saved course. */
  lockedTabIds?: CourseEditorTabId[];
};

export function CourseEditorTabs({
  activeTab,
  onTabChange,
  lockedTabIds = [],
}: CourseEditorTabsProps) {
  const locked = new Set(lockedTabIds);

  return (
    <nav className="flex flex-wrap gap-2" aria-label="Course editor sections">
      {COURSE_EDITOR_TABS.map((tab) => {
        const isLocked = locked.has(tab.id);
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            disabled={isLocked}
            aria-current={isActive ? "page" : undefined}
            title={
              isLocked
                ? "Save the course first to unlock this section"
                : undefined
            }
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              isLocked && "cursor-not-allowed opacity-60",
              isActive
                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              isLocked && !isActive && "hover:bg-muted hover:text-muted-foreground",
            )}
          >
            <Typography variant="body2" tagName="span" className="text-inherit">
              {tab.label}
            </Typography>
          </button>
        );
      })}
    </nav>
  );
}

export function parseCourseEditorTab(
  value: string | null | undefined,
): CourseEditorTabId {
  if (
    value === "curriculum" ||
    value === "practice-assignment" ||
    value === "overview"
  ) {
    return value;
  }
  return "overview";
}
