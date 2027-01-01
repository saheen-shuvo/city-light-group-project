"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import {
  BookOpen,
  Bot,
  Building2,
  ChartColumn,
  ContactRound,
  ExternalLink,
  ImagePlus,
  Images,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquareText,
  PlusCircle,
  type LucideIcon,
  PhoneCall,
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
import { useChatOverview } from "@/hooks/use-admin-chat";
import type { AdminProfile } from "@/lib/admin-auth-service";
import logo from "../../public/images/logo/logo.png";

interface AdminSidebarProps {
  admin: AdminProfile;
  isSigningOut: boolean;
  onSignOut: () => void;
}

type NavigationItem = { label: string; href: string; icon: LucideIcon };

const LEADS_HREF = "/dashboard/admin/ai-assistant/leads";

const assistantNavigation: NavigationItem[] = [
  {
    label: "Overview",
    href: "/dashboard/admin/ai-assistant",
    icon: Bot,
  },
  {
    label: "Analytics",
    href: "/dashboard/admin/ai-assistant/analytics",
    icon: ChartColumn,
  },
  {
    label: "Visitors",
    href: "/dashboard/admin/ai-assistant/visitors",
    icon: ContactRound,
  },
  {
    label: "Sales Leads",
    href: LEADS_HREF,
    icon: PhoneCall,
  },
  {
    label: "Knowledge base",
    href: "/dashboard/admin/ai-assistant/knowledge",
    icon: BookOpen,
  },
];

const navigation: NavigationItem[] = [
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
    label: "Add construction status",
    href: "/dashboard/admin/add-construction-status",
    icon: PlusCircle,
  },
  {
    label: "View construction status",
    href: "/dashboard/admin/construction-status",
    icon: ListChecks,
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
    label: "Property inquiries",
    href: "/dashboard/admin/property-inquiries",
    icon: MessageSquareText,
  },
  {
    label: "Land inquiries",
    href: "/dashboard/admin/land-inquiries",
    icon: Inbox,
  },
  {
    label: "Public website",
    href: "/",
    icon: ExternalLink,
  },
];

const navigationGroups = [
  { label: "Workspace", items: navigation },
  { label: "AI Assistant", items: assistantNavigation },
];

export function AdminSidebar({
  admin,
  isSigningOut,
  onSignOut,
}: AdminSidebarProps) {
  const pathname = usePathname();
  // The overview query: cached and shared, refreshed on focus, never polled.
  const unreadLeads = useChatOverview().data?.unreadLeads ?? 0;

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="flex h-16 flex-row items-center border-b border-sidebar-border px-4 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Link
          href="/dashboard/admin"
          aria-label="City Light Properties Ltd. admin dashboard"
          className="flex items-center gap-2.5"
        >
          <Image
            src={logo}
            alt=""
            priority
            className="theme-logo h-10 w-auto group-data-[collapsible=icon]:hidden"
          />
          <Building2
            size={20}
            aria-hidden="true"
            className="hidden shrink-0 text-primary-text group-data-[collapsible=icon]:block"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {navigationGroups.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  // Section roots match only themselves.
                  (item.href !== "/dashboard/admin" &&
                    item.href !== assistantNavigation[0].href &&
                    item.href !== "/" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                        />
                      }
                      isActive={isActive}
                      tooltip={
                        group.items === assistantNavigation
                          ? `AI Assistant: ${item.label}`
                          : item.label
                      }
                      className={cn(
                        "h-10 rounded-lg transition-all duration-300",
                        isActive
                          ? "bg-primary text-white shadow-[0_10px_22px_-12px_rgba(41,68,58,0.85)] hover:bg-primary-hover hover:text-white data-active:bg-primary data-active:text-white data-active:hover:bg-primary-hover data-active:hover:text-white [&_svg]:text-gold-soft"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.href === LEADS_HREF && unreadLeads > 0 && (
                        <span className="ml-auto rounded-full bg-gold-soft px-2 text-[11px] font-semibold leading-5 text-foreground group-data-[collapsible=icon]:hidden">
                          <span className="sr-only">Unread leads: </span>
                          {unreadLeads > 99 ? "99+" : unreadLeads}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        ))}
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
