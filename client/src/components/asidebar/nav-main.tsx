"use client";

import {
  LucideIcon,
  Settings,
  Users,
  CheckCircle,
  LayoutDashboard,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "react-router-dom";
import useOrganizationId from "@/hooks/use-organization-id";
import { useAuthContext } from "@/context/auth-provider";
import { Permissions } from "@/constant";

type ItemType = {
  title: string;
  url: string;
  icon: LucideIcon;
};

export function NavMain() {
  const { hasPermission } = useAuthContext();

  const canManageOrganizationSettings = hasPermission(
    Permissions.MANAGE_ORGANIZATION_SETTINGS
  );

  const organizationId = useOrganizationId();
  const location = useLocation();

  const pathname = location.pathname;

  const items: ItemType[] = [
    {
      title: "Dashboard",
      url: `/organization/${organizationId}`,
      icon: LayoutDashboard,
    },
    {
      title: "Tasks",
      url: `/organization/${organizationId}/tasks`,
      icon: CheckCircle,
    },
    {
      title: "Members",
      url: `/organization/${organizationId}/members`,
      icon: Users,
    },
    ...(canManageOrganizationSettings
      ? [
          {
            title: "Settings",
            url: `/organization/${organizationId}/settings`,
            icon: Settings,
          },
        ]
      : []),
  ];
  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton isActive={item.url === pathname} asChild>
              <Link to={item.url} className="!text-[15px]">
                <item.icon />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
