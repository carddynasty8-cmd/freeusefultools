import {
  BarChart3,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  Settings,
  Users,
  Wrench,
} from "lucide-react";

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/tools", label: "Manage tools", icon: Wrench, exact: false },
  { to: "/admin/categories", label: "Manage categories", icon: FolderTree, exact: false },
  { to: "/admin/users", label: "Customer accounts", icon: Users, exact: false },
  { to: "/admin/subscriptions", label: "Premium orders", icon: CreditCard, exact: false },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3, exact: false },
  { to: "/admin/settings", label: "Website settings", icon: Settings, exact: false },
] as const;
