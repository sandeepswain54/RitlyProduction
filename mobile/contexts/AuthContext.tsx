import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import type {
  CompanyEmployee,
  CompanyRole,
  GovtEmployee,
  GovtRole,
  OrgEmployee,
  OrgEmployeeRole,
  SelectedOrgType,
} from "../types/mobile";

interface AuthContextValue {
  session: Session | null;
  employee: GovtEmployee | null;
  companyEmployee: CompanyEmployee | null;
  orgEmployee: OrgEmployee | null;
  loading: boolean;
  selectedOrg: SelectedOrgType | null;
  setSelectedOrg: (org: SelectedOrgType | null) => void;
  selectedUiRole: GovtRole | CompanyRole | OrgEmployeeRole | null;
  setSelectedUiRole: (role: GovtRole | CompanyRole | OrgEmployeeRole | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const VALID_GOVT_ROLES: GovtRole[] = [
  "District Officer",
  "Field Officer",
  "Inspection Officer",
];

const VALID_COMPANY_ROLES: CompanyRole[] = [
  "Production Operator",
  "QC Inspector",
  "Dispatch Staff",
];

const VALID_ORG_ROLES: OrgEmployeeRole[] = [
  "Institution Coordinator",
  "Hostel Warden",
  "Distribution Staff",
  "Receiving Operator",
  "Inventory Operator",
  "Picker / Packer",
  "Dispatch Operator",
  "Driver",
  "Delivery Agent",
  "Fleet Supervisor",
  "Field Worker",
  "Health Educator",
  "Survey Officer",
  "Healthcare Worker",
  "Pharmacist / Storekeeper",
  "Facility Inspector",
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [employee, setEmployee] = useState<GovtEmployee | null>(null);
  const [companyEmployee, setCompanyEmployee] = useState<CompanyEmployee | null>(null);
  const [orgEmployee, setOrgEmployee] = useState<OrgEmployee | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOrg, setSelectedOrg] = useState<SelectedOrgType | null>(null);
  const [selectedUiRole, setSelectedUiRole] = useState<
    GovtRole | CompanyRole | OrgEmployeeRole | null
  >(null);

  const clearAllProfiles = useCallback(() => {
    setEmployee(null);
    setCompanyEmployee(null);
    setOrgEmployee(null);
  }, []);

  const loadEmployeeProfile = useCallback(
    async (activeSession: Session | null) => {
      if (!activeSession?.user) {
        clearAllProfiles();
        return null;
      }

      // 1. Government Employee directory
      const { data: govtData, error: govtErr } = await supabase
        .from("govt_employees")
        .select("*")
        .eq("auth_user_id", activeSession.user.id)
        .maybeSingle();
      if (govtErr) throw new Error(govtErr.message);

      const govtEmp = govtData as GovtEmployee | null;
      if (govtEmp) {
        if (!govtEmp.is_active || !VALID_GOVT_ROLES.includes(govtEmp.role)) {
          await supabase.auth.signOut();
          clearAllProfiles();
          throw new Error("Your Government account is inactive or unauthorized.");
        }
        clearAllProfiles();
        setEmployee(govtEmp);
        return govtEmp;
      }

      // 2. Company / Manufacturer Employee directory
      const { data: compData, error: compErr } = await supabase
        .from("company_employees")
        .select("*")
        .eq("auth_user_id", activeSession.user.id)
        .maybeSingle();
      if (compErr) throw new Error(compErr.message);

      const compEmp = compData as CompanyEmployee | null;
      if (compEmp) {
        if (!compEmp.is_active || !VALID_COMPANY_ROLES.includes(compEmp.role)) {
          await supabase.auth.signOut();
          clearAllProfiles();
          throw new Error("Your Company account is inactive or unauthorized.");
        }
        clearAllProfiles();
        setCompanyEmployee(compEmp);
        return compEmp;
      }

      // 3. Institution, Warehouse & Logistics Employee directory
      const { data: orgData, error: orgErr } = await supabase
        .from("org_employees")
        .select("*")
        .eq("auth_user_id", activeSession.user.id)
        .maybeSingle();
      if (orgErr) throw new Error(orgErr.message);

      const orgEmp = orgData as OrgEmployee | null;
      if (orgEmp) {
        if (!orgEmp.is_active || !VALID_ORG_ROLES.includes(orgEmp.role)) {
          await supabase.auth.signOut();
          clearAllProfiles();
          throw new Error("Your Organization employee account is inactive or unauthorized.");
        }
        clearAllProfiles();
        setOrgEmployee(orgEmp);
        return orgEmp;
      }

      await supabase.auth.signOut();
      clearAllProfiles();
      throw new Error("No active employee profile found for this account.");
    },
    [clearAllProfiles]
  );

  useEffect(() => {
    let mounted = true;
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        try {
          await loadEmployeeProfile(data.session);
        } catch {
          // Cleared if invalid
        } finally {
          if (mounted) setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) clearAllProfiles();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadEmployeeProfile, clearAllProfiles]);

  const signIn = async (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error) throw new Error(error.message);
    setSession(data.session);
    await loadEmployeeProfile(data.session);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    clearAllProfiles();
    setSelectedOrg(null);
    setSelectedUiRole(null);
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    if (error) throw new Error(error.message);
  };

  const refreshProfile = async () => {
    await loadEmployeeProfile(session);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        employee,
        companyEmployee,
        orgEmployee,
        loading,
        selectedOrg,
        setSelectedOrg,
        selectedUiRole,
        setSelectedUiRole,
        signIn,
        signOut,
        sendPasswordReset,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
