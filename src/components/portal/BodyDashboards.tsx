"use client";

import React from "react";
import type { OrganizationRecord } from "@/types/organization";
import { ManufacturerDashboard } from "@/components/portal/roles/ManufacturerDashboard";
import { GovernmentDashboard } from "@/components/portal/roles/GovernmentDashboard";
import { WarehouseDashboard } from "@/components/portal/roles/WarehouseDashboard";
import { LogisticsDashboard } from "@/components/portal/roles/LogisticsDashboard";
import { InstitutionDashboard } from "@/components/portal/roles/InstitutionDashboard";
import { NgoDashboard } from "@/components/portal/roles/NgoDashboard";
import { HealthcareDashboard } from "@/components/portal/roles/HealthcareDashboard";

interface BodyDashboardProps {
  org: OrganizationRecord;
  onSignOut: () => void;
}

export function BodyDashboard({ org, onSignOut }: BodyDashboardProps) {
  switch (org.org_type) {
    case "Company / Manufacturer":
      return <ManufacturerDashboard org={org} onSignOut={onSignOut} />;
    case "Government Department":
      return <GovernmentDashboard org={org} onSignOut={onSignOut} />;
    case "Warehouse":
      return <WarehouseDashboard org={org} onSignOut={onSignOut} />;
    case "Logistic Partner":
      return <LogisticsDashboard org={org} onSignOut={onSignOut} />;
    case "Educational Institution":
      return <InstitutionDashboard org={org} onSignOut={onSignOut} />;
    case "NGO":
      return <NgoDashboard org={org} onSignOut={onSignOut} />;
    case "Healthcare Organization":
      return <HealthcareDashboard org={org} onSignOut={onSignOut} />;
  }
}
