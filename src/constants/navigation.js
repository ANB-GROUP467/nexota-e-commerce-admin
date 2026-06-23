import {
  BarChart3,
  ClipboardList,
  Cog,
  FolderTree,
  Gem,
  LayoutDashboard,
  MessageSquareText,
  Package,
  ShieldCheck,
  Star,
  Tags,
  Users,
} from "lucide-react";

export const adminNavigation = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    id: "products",
    label: "Products",
    path: "/products",
    icon: Package,
  },
  {
    id: "recommended",
    label: "Recommended",
    path: "/recommended",
    icon: Star,
  },
  {
    id: "orders",
    label: "Orders",
    path: "/orders",
    icon: ClipboardList,
  },
  {
    id: "categories",
    label: "Categories",
    path: "/categories",
    icon: FolderTree,
  },
  {
    id: "brands",
    label: "Brands",
    path: "/brands",
    icon: Gem,
  },
  {
    id: "reviews",
    label: "Reviews",
    path: "/reviews",
    icon: MessageSquareText,
  },
  {
    id: "customers",
    label: "Customers",
    path: "/customers",
    icon: Users,
  },
  {
    id: "analytics",
    label: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    id: "coupons",
    label: "Coupons",
    path: "/coupons",
    icon: Tags,
  },
  {
    id: "admins",
    label: "Admin Users",
    path: "/admins",
    icon: ShieldCheck,
  },
  {
    id: "settings",
    label: "Settings",
    path: "/settings",
    icon: Cog,
  },
];
