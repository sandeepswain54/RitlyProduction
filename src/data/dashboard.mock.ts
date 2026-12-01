import type {
  ActivityPoint,
  AdminModule,
  GeographicMetric,
  InstitutionSlice,
  KpiStat,
  NavItem,
} from "@/types/dashboard";

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "dashboard",
    href: "/",
  },
  {
    id: "organization-management",
    label: "Organization Management",
    icon: "organizations",
    href: "#organizations",
    hasChildren: true,
    children: [
      { id: "departments", label: "Departments", href: "#departments" },
      { id: "ngos", label: "NGOs & Partners", href: "#ngos" },
      { id: "institutions", label: "Institutions", href: "#institutions" },
    ],
  },
  {
    id: "user-role-management",
    label: "User & Role Management",
    icon: "users",
    href: "#users-roles",
  },
  {
    id: "approval-verification",
    label: "Approval & Verification",
    icon: "approvals",
    href: "#approvals",
  },
  {
    id: "master-data",
    label: "Master Data",
    icon: "masterData",
    href: "#master-data",
    hasChildren: true,
    children: [
      { id: "locations", label: "Locations", href: "#locations" },
      { id: "product-categories", label: "Product Categories", href: "#products" },
      { id: "designations", label: "Designations", href: "#designations" },
    ],
  },
  {
    id: "platform-monitoring",
    label: "Platform Monitoring",
    icon: "monitoring",
    href: "#monitoring",
    hasChildren: true,
    children: [
      { id: "system-health", label: "System Health", href: "#system-health" },
      { id: "usage-metrics", label: "Usage Metrics", href: "#usage-metrics" },
    ],
  },
  {
    id: "system-settings",
    label: "System Settings",
    icon: "settings",
    href: "#settings",
  },
  {
    id: "reports-analytics",
    label: "Reports & Analytics",
    icon: "reports",
    href: "#reports",
    hasChildren: true,
    children: [
      { id: "distribution-reports", label: "Distribution Reports", href: "#dist-reports" },
      { id: "survey-analytics", label: "Survey Analytics", href: "#survey-analytics" },
    ],
  },
  {
    id: "audit-logs",
    label: "Audit Logs",
    icon: "audit",
    href: "#audit-logs",
  },
];

export const KPI_STATS: KpiStat[] = [
  {
    id: "total-users",
    label: "Total Users",
    value: "1,286",
    tone: "purple",
    icon: "users",
  },
  {
    id: "organizations",
    label: "Organizations",
    value: "412",
    tone: "blue",
    icon: "organizations",
  },
  {
    id: "institutions",
    label: "Institutions",
    value: "2,948",
    tone: "amber",
    icon: "institutions",
  },
  {
    id: "products-tracked",
    label: "Products Tracked",
    value: "18,72,500",
    tone: "green",
    icon: "products",
  },
  {
    id: "active-programs",
    label: "Active Programs",
    value: "178",
    tone: "rose",
    icon: "programs",
  },
  {
    id: "data-completion",
    label: "Data Completion",
    value: "97.4%",
    tone: "violet",
    icon: "completion",
  },
];

export const PLATFORM_ACTIVITY_DATA: ActivityPoint[] = [
  { month: "Jul", productDistribution: 15, surveyResponses: 7 },
  { month: "Aug", productDistribution: 23, surveyResponses: 12 },
  { month: "Sep", productDistribution: 28, surveyResponses: 14 },
  { month: "Oct", productDistribution: 32.5, surveyResponses: 16.5 },
  { month: "Nov", productDistribution: 37.5, surveyResponses: 19 },
  { month: "Dec", productDistribution: 43, surveyResponses: 22 },
];

export const INSTITUTION_COVERAGE_DATA: {
  totalLabel: string;
  slices: InstitutionSlice[];
} = {
  totalLabel: "2,948",
  slices: [
    { id: "schools", label: "Schools", percentage: 62, color: "#8B5CF6" },
    { id: "colleges", label: "Colleges", percentage: 18, color: "#C084FC" },
    { id: "healthcare", label: "Healthcare", percentage: 12, color: "#F472B6" },
    { id: "others", label: "Others", percentage: 8, color: "#FBCFE8" },
  ],
};

export const GEOGRAPHIC_METRICS: GeographicMetric[] = [
  { id: "districts", value: "30", label: "Districts" },
  { id: "blocks", value: "314", label: "Blocks" },
  { id: "villages", value: "6,798", label: "Villages" },
];

export const ADMIN_MODULES: AdminModule[] = [
  {
    id: "organizations",
    title: "Organizations",
    description:
      "Add, manage, and verify departments, NGOs, and institutions",
    icon: "organizations",
    accentColor: "purple",
    href: "#organizations",
  },
  {
    id: "users-roles",
    title: "Users & Roles",
    description:
      "Create roles, assign permissions, and manage user accounts",
    icon: "users",
    accentColor: "purple",
    href: "#users-roles",
  },
  {
    id: "approvals",
    title: "Approvals",
    description:
      "Review and approve new organization and user requests",
    icon: "approvals",
    accentColor: "green",
    href: "#approvals",
  },
  {
    id: "master-data",
    title: "Master Data",
    description:
      "Manage departments, designations, locations, and product categories",
    icon: "masterData",
    accentColor: "purple",
    href: "#master-data",
  },
  {
    id: "platform-monitoring",
    title: "Platform Monitoring",
    description:
      "Track system usage, activity logs, and performance",
    icon: "monitoring",
    accentColor: "purple",
    href: "#monitoring",
  },
  {
    id: "system-settings",
    title: "System Settings",
    description:
      "Configure platform settings, notifications, and integrations",
    icon: "settings",
    accentColor: "purple",
    href: "#settings",
  },
];

