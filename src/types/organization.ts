export type OrgType =
  | "Government Department"
  | "NGO"
  | "Educational Institution"
  | "Healthcare Organization"
  | "Company / Manufacturer"
  | "Warehouse"
  | "Logistic Partner";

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
  "Company / Manufacturer": [
    {
      id: "mfg-starter",
      name: "Production Batch Starter",
      priceInr: 2999,
      priceLabel: "₹2,999",
      billingCycle: "/month",
      description: "For small & SHG sanitary product manufacturers.",
      modules: [
        "Batch & Lot QR Tracking",
        "Quality & ISO Compliance Logs",
        "Wholesale Order Requests",
      ],
    },
    {
      id: "mfg-growth",
      name: "Manufacturer Supply Pro",
      priceInr: 7999,
      priceLabel: "₹7,999",
      billingCycle: "/month",
      description: "Full factory-to-warehouse inventory & tender management.",
      modules: [
        "Automated Batch & Expiry Tracking",
        "Government & NGO Tender Portal",
        "Warehouse Dispatch Integration",
        "Raw Material & Yield Analytics",
      ],
      recommended: true,
    },
    {
      id: "mfg-enterprise",
      name: "Enterprise Manufacturing Hub",
      priceInr: 19999,
      priceLabel: "₹19,999",
      billingCycle: "/month",
      description: "Multi-plant ERP sync & nationwide distribution telemetry.",
      modules: [
        "Multi-Plant Command Center",
        "ERP & GST Invoicing Sync",
        "AI Demand & Capacity Forecasting",
      ],
    },
  ],
  Warehouse: [
    {
      id: "wh-regional",
      name: "Regional Storage Hub",
      priceInr: 2499,
      priceLabel: "₹2,499",
      billingCycle: "/month",
      description: "For district & regional menstrual health storage hubs.",
      modules: [
        "Inbound & Outbound Stock Logs",
        "Bin & Rack Inventory Tracking",
        "Low-Stock & Expiry Alerts",
      ],
    },
    {
      id: "wh-smart",
      name: "Smart Warehouse Pro",
      priceInr: 5999,
      priceLabel: "₹5,999",
      billingCycle: "/month",
      description: "Barcode/QR scanning with real-time logistics handoff.",
      modules: [
        "FIFO / FEFO Batch Dispatch",
        "Manufacturer & Logistics Sync",
        "Temperature & Hygiene Audits",
        "Multi-Zone Stock Analytics",
      ],
      recommended: true,
    },
    {
      id: "wh-network",
      name: "Statewide Depot Network",
      priceInr: 12999,
      priceLabel: "₹12,999",
      billingCycle: "/month",
      description: "Manage multiple state & zonal warehouses centrally.",
      modules: [
        "Multi-Depot Inventory Balancing",
        "Automated Restock Triggers",
        "Audit & Compliance Vault",
      ],
    },
  ],
  "Logistic Partner": [
    {
      id: "log-fleet",
      name: "Fleet Dispatch Starter",
      priceInr: 1999,
      priceLabel: "₹1,999",
      billingCycle: "/month",
      description: "For local & district last-mile delivery partners.",
      modules: [
        "Trip & Consignment Tracking",
        "Proof of Delivery (POD) Uploads",
        "Warehouse Pickup Scheduling",
      ],
    },
    {
      id: "log-pro",
      name: "Smart Logistics & Route Pro",
      priceInr: 4999,
      priceLabel: "₹4,999",
      billingCycle: "/month",
      description: "Live GPS route optimization & multi-stop school/PHC drops.",
      modules: [
        "Live Fleet & Route Tracking",
        "Automated e-POD & Chalan Sync",
        "SLA & On-Time Delivery Analytics",
        "Warehouse & Institution Alerts",
      ],
      recommended: true,
    },
    {
      id: "log-enterprise",
      name: "3PL Statewide Carrier",
      priceInr: 11999,
      priceLabel: "₹11,999",
      billingCycle: "/month",
      description: "Full 3PL fleet operations across districts & blocks.",
      modules: [
        "Unlimited Vehicles & Drivers",
        "Fleet API & GPS Webhook Sync",
        "Freight Billing & Settlement Logs",
      ],
    },
  ],
};

