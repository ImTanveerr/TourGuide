import {
  IconCalendar,
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconFileAi,
  IconFileDescription,
  IconFolder,
  IconHeart,
  IconReport,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";

import type { UserRole } from "@/lib/auth/useAuth";

type NavItem = {
  title: string;
  url: string;
  icon?: Icon;
};

type DocumentItem = {
  name: string;
  url: string;
  icon: Icon;
};

type SidebarUser = {
  name: string;
  email: string;
  avatar: string;
};

export type SidebarConfig = {
  user: SidebarUser;
  navMain: NavItem[];
  documents: DocumentItem[];
};

type RoleKey = NonNullable<UserRole> | "GUEST";

const baseConfig: SidebarConfig = {
  user: {
    name: "TourGuide User",
    email: "user@example.com",
    avatar: "/avatars/default.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Explore",
      url: "/explore",
      icon: IconChartBar,
    },
  ],
  documents: [],
};

export const SIDEBAR_CONFIG_BY_ROLE: Record<RoleKey, SidebarConfig> = {
  GUEST: baseConfig,
  TOURIST: {
    ...baseConfig,
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      },
      {
        title: "My Bookings",
        url: "/dashboard/tourist/bookings",
        icon: IconFolder,
      },
      {
        title: "Wishlist",
        url: "/dashboard/tourist/wishlist",
        icon: IconHeart,
      },
      {
        title: "Explore",
        url: "/explore",
        icon: IconChartBar,
      },
    ],
    documents: [
      {
        name: "Itineraries",
        url: "/dashboard/itineraries",
        icon: IconFileDescription,
      },
      {
        name: "Guides",
        url: "/dashboard/guides",
        icon: IconFileAi,
      },
    ],
  },
  GUIDE: {
    ...baseConfig,
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      },
      {
        title: "Listings",
        url: "/dashboard/listings",
        icon: IconCamera,
      },
      {
        title: "Bookings",
        url: "/dashboard/guide/bookings",
        icon: IconFolder,
      },
      {
        title: "Availability",
        url: "/dashboard/guide/availability",
        icon: IconCalendar,
      },
    ],
    documents: [
      {
        name: "Analytics",
        url: "/dashboard/guide/analytics",
        icon: IconReport,
      },
    ],
  },
  ADMIN: {
    ...baseConfig,
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      },
      {
        title: "Users",
        url: "/dashboard/admin/users",
        icon: IconUsers,
      },
      {
        title: "Listings",
        url: "/dashboard/admin/listings",
        icon: IconFileDescription,
      },
      {
        title: "Bookings",
        url: "/dashboard/admin/bookings",
        icon: IconFolder,
      },
    ],
    documents: [
      {
        name: "Reports",
        url: "/dashboard/admin/reports",
        icon: IconReport,
      },
    ],
  },
};

export function getSidebarConfigForRole(role: UserRole | null): SidebarConfig {
  const key: RoleKey = role ?? "GUEST";
  return SIDEBAR_CONFIG_BY_ROLE[key];
}
