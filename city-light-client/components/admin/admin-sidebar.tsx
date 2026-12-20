"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ExternalLink,
  ImagePlus,
  Images,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { AdminProfile } from "@/lib/admin-auth-service";

interface AdminSidebarProps {
  admin: AdminProfile;
  isSigningOut: boolean;
  onSignOut: () => void;
}

const navigation: {
  label: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Add properties",
    href: "/dashboard/admin/add-properties",
    icon: PlusCircle,
  },
  {
    label: "View properties",
    href: "/dashboard/admin/properties",
    icon: Building2,
  },
  {
    label: "Add reviews",
    href: "/dashboard/admin/add-reviews",
    icon: ImagePlus,
  },
  {
    label: "View reviews",
    href: "/dashboard/admin/reviews",
    icon: Images,
  },
  {
    label: "Public website",
    href: "/",
    icon: ExternalLink,
  },
];

export function AdminSidebar({
  admin,
  isSigningOut,
  onSignOut,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href="/dashboard/admin" className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
            <Building2 size={18} aria-hidden="true" />
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate font-serif text-base text-foreground">
              City Light Group
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Admin workspace
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      tooltip={item.label}
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="mb-2 min-w-0 px-2 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-medium text-foreground">
            {admin.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onSignOut}
              disabled={isSigningOut}
              tooltip="Sign out"
            >
              <LogOut aria-hidden="true" />
              <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
