export type KpiTone =
  | "purple"
  | "blue"
  | "amber"
  | "green"
  | "rose"
  | "violet";

export interface KpiStat {
  id: string;
  label: string;
  value: string;
  tone: KpiTone;
  icon:
    | "users"
    | "organizations"
    | "institutions"
    | "products"
    | "programs"
    | "completion";
}

export interface ActivityPoint {
  month: string;
  productDistribution: number; // in thousands (K), e.g., 15 -> 15K
  surveyResponses: number; // in thousands (K)
}

export interface InstitutionSlice {
  id: string;
  label: string;
  percentage: number;
  color: string;
}

export interface GeographicMetric {
  id: string;
  value: string;
  label: string;
}

export interface AdminModule {
  id: string;
  title: string;
  description: string;
  icon:
    | "organizations"
    | "users"
    | "approvals"
    | "masterData"
    | "monitoring"
    | "settings";
  accentColor: "purple" | "green";
  href: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon:
    | "dashboard"
    | "organizations"
    | "users"
    | "approvals"
    | "masterData"
    | "monitoring"
    | "settings"
    | "reports"
    | "audit";
  href: string;
  hasChildren?: boolean;
  children?: { id: string; label: string; href: string }[];
}

