export type OrgType =
  | "Government Department"
  | "NGO"
  | "Educational Institution"
  | "Healthcare Organization";

export type OrgStatus = "pending" | "under_review" | "approved" | "rejected";

export type PaymentStatus = "unpaid" | "paid";

export interface OrganizationRecord {
  id: string;
  application_id: string;
  org_type: OrgType;
  org_name: string;
  registration_no: string;
  org_level: string;
  state: string;
  district: string;
  address: string;
  focus_areas: string[];
  contact_person: string;
  phone: string;
  email: string;
  status: OrgStatus;
  payment_status: PaymentStatus;
  selected_plan: string | null;
  stripe_session_id: string | null;
  amount_paid: number;
  created_at: string;
  updated_at: string;
}

export interface PlanDefinition {
  id: string;
  name: string;
  priceInr: number;
  priceLabel: string;
  billingCycle: string;
  description: string;
  modules: string[];
  recommended?: boolean;
}

export const ORG_PLANS_BY_TYPE: Record<OrgType, PlanDefinition[]> = {
  "Government Department": [
    {
      id: "govt-district",
      name: "District Governance Suite",
      priceInr: 4999,
      priceLabel: "₹4,999",
      billingCycle: "/month",
      description: "Ideal for District & Block level nodal departments.",
      modules: [
        "Block & GP Distribution Tracking",
        "School & Anganwadi Inventory",
        "Monthly Compliance Reports",
      ],
    },
    {
      id: "govt-state",
      name: "State Command & Analytics",
      priceInr: 14999,
      priceLabel: "₹14,999",
      billingCycle: "/month",
      description: "Full state-wide monitoring, GIS mapping & AI forecasting.",
      modules: [
        "All 30 Districts Live Telemetry",
        "Supply Chain & Stockout Alerts",
        "AI Demand Forecasting & Surveys",
        "Multi-Department Role Access",
      ],
      recommended: true,
    },
    {
      id: "govt-enterprise",
      name: "Statewide Enterprise",
      priceInr: 29999,
      priceLabel: "₹29,999",
      billingCycle: "/month",
      description: "Custom API integrations, audit logs & dedicated SLA.",
      modules: [
        "Everything in State Command",
        "ERP & Treasury API Integration",
        "Dedicated Audit & Compliance Vault",
      ],
    },
  ],
  NGO: [
    {
      id: "ngo-community",
      name: "Community Outreach Plan",
      priceInr: 1499,
      priceLabel: "₹1,499",
      billingCycle: "/month",
      description: "For grassroots NGOs running awareness & kit drives.",
      modules: [
        "Beneficiary & Camp Tracking",
        "Kit Inventory Management",
        "Volunteer Field Surveys",
      ],
    },
    {
      id: "ngo-impact",
      name: "Impact & Donor Pro",
      priceInr: 3999,
      priceLabel: "₹3,999",
      billingCycle: "/month",
      description: "Multi-district operations with automated donor reporting.",
      modules: [
        "Multi-District Camp Analytics",
        "Donor-Ready Impact Reports",
        "SHG & Partner Coordination",
        "Offline Survey Sync",
      ],
      recommended: true,
    },
    {
      id: "ngo-alliance",
      name: "NGO Alliance Network",
      priceInr: 7999,
      priceLabel: "₹7,999",
      billingCycle: "/month",
      description: "For large foundations managing partner NGOs.",
      modules: [
        "Unlimited Sub-NGO Workspaces",
        "Grant Utilization Dashboards",
        "AI Impact Insights",
      ],
    },
  ],
  "Educational Institution": [
    {
      id: "edu-campus",
      name: "Campus Essentials",
      priceInr: 999,
      priceLabel: "₹999",
      billingCycle: "/month",
      description: "For single schools and junior colleges.",
      modules: [
        "Vending Machine & Dispenser Stock",
        "Student Wellness Workshops",
        "Monthly Stock Requests",
      ],
    },
    {
      id: "edu-smart",
      name: "Smart Institution Pro",
      priceInr: 2499,
      priceLabel: "₹2,499",
      billingCycle: "/month",
      description: "Complete hygiene & awareness suite for colleges & hostels.",
      modules: [
        "Hostel & Campus Dispenser IoT Logs",
        "Anonymous Student Feedback Surveys",
        "Attendance & Wellness Analytics",
        "Automated Restock Alerts",
      ],
      recommended: true,
    },
    {
      id: "edu-university",
      name: "University Network",
      priceInr: 5999,
      priceLabel: "₹5,999",
      billingCycle: "/month",
      description: "Multi-campus & affiliated college management.",
      modules: [
        "Multi-Campus Command Center",
        "Nodal Officer Role Management",
        "Annual Compliance Reports",
      ],
    },
  ],
  "Healthcare Organization": [
    {
      id: "health-clinic",
      name: "PHC / Clinic Starter",
      priceInr: 1999,
      priceLabel: "₹1,999",
      billingCycle: "/month",
      description: "For PHCs, CHCs, and community clinics.",
      modules: [
        "Clinical MHM Inventory Tracking",
        "Patient Counseling Logs",
        "ASHA Worker Distribution",
      ],
    },
    {
      id: "health-hospital",
      name: "Hospital & District Care",
      priceInr: 4999,
      priceLabel: "₹4,999",
      billingCycle: "/month",
      description: "Full clinical menstrual health & referral tracking.",
      modules: [
        "Outpatient & Adolescent Clinic Logs",
        "ASHA & ANM Field Integration",
        "Supply Chain & Expiry Tracking",
        "Clinical Outcome Analytics",
      ],
      recommended: true,
    },
    {
      id: "health-network",
      name: "Healthcare Network",
      priceInr: 9999,
      priceLabel: "₹9,999",
      billingCycle: "/month",
      description: "Multi-hospital & diagnostic chain integration.",
      modules: [
        "Central Pharmacy & Stock Hub",
        "EMR & Telehealth Integration",
        "AI Clinical Insights",
      ],
    },
  ],
};

