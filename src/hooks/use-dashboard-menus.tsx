"use client";

import { ReactElement } from "react";
import {
  Award,
  BookOpen,
  FolderKanban,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  Presentation,
  Users,
  type LucideIcon,
} from "lucide-react";
import { usePendingCertificateCount } from "@/app/(admin)/certificates/_hooks/use-course-completions";
import { useActiveCourses } from "@/app/(admin)/courses/_hooks/use-courses";
import { useActivePrograms } from "@/app/(admin)/programs/_hooks/use-programs";
import type { ProgramType } from "@/services/programs.service";

const PROGRAM_TYPE_ICONS: Record<ProgramType, LucideIcon> = {
  bootcamp: GraduationCap,
  mini_bootcamp: Layers,
  workshop: Presentation,
};

type MenuSubItem = {
  label: string;
  pathname: string;
  Icon: LucideIcon;
};

export type MenuItem = {
  label: string;
  pathname: string;
  icon: ReactElement;
  items: Array<MenuSubItem>;
  hasSubmenu?: boolean;
  isLoadingItems?: boolean;
  emptySubmenuMessage?: string;
  badgeCount?: number;
};

export function useDashboardMenus() {
  const { data: activePrograms = [], isLoading: isLoadingPrograms } =
    useActivePrograms(5);
  const { data: activeCourses = [], isLoading: isLoadingCourses } =
    useActiveCourses(5);
  const { data: pendingCertificates = 0 } = usePendingCertificateCount();

  const menus: MenuItem[] = [
    {
      label: "Dashboard",
      pathname: "/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      items: [],
    },
    {
      label: "Programs",
      pathname: "/programs",
      icon: <FolderKanban className="h-5 w-5" />,
      hasSubmenu: true,
      isLoadingItems: isLoadingPrograms,
      emptySubmenuMessage: "No active programs",
      items: activePrograms.map((program) => ({
        label: program.name,
        pathname: `/programs/${program.id}/overview`,
        Icon: PROGRAM_TYPE_ICONS[program.type],
      })),
    },
    {
      label: "Courses",
      pathname: "/courses",
      icon: <GraduationCap className="h-5 w-5" />,
      hasSubmenu: true,
      isLoadingItems: isLoadingCourses,
      emptySubmenuMessage: "No active courses",
      items: activeCourses.map((course) => ({
        label: course.title,
        pathname: `/courses/${course.id}/edit`,
        Icon: GraduationCap,
      })),
    },
    {
      label: "Instructors",
      pathname: "/instructors",
      icon: <Users className="h-5 w-5" />,
      items: [],
    },
    {
      label: "Articles",
      pathname: "/articles",
      icon: <BookOpen className="h-5 w-5" />,
      items: [],
    },
    {
      label: "Entitlements",
      pathname: "/entitlements",
      icon: <KeyRound className="h-5 w-5" />,
      items: [],
    },
    {
      label: "Certificates",
      pathname: "/certificates",
      icon: <Award className="h-5 w-5" />,
      items: [],
      badgeCount:
        pendingCertificates > 0 ? pendingCertificates : undefined,
    },
  ];

  return menus;
}
