import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import type {
  CompanyEmployee,
  CompanyRole,
  GovtEmployee,
  GovtRole,
  SelectedOrgType,
} from "../types/mobile";

interface AuthContextValue {
  session: Session | null;
  employee: GovtEmployee | null;
  companyEmployee: CompanyEmployee | null;
  loading: boolean;
  selectedOrg: SelectedOrgType | null;
  setSelectedOrg: (org: SelectedOrgType | null) => void;
  selectedUiRole: GovtRole | CompanyRole | null;
  setSelectedUiRole: (role: GovtRole | CompanyRole | null) => void;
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [employee, setEmployee] = useState<GovtEmployee | null>(null);
  const [companyEmployee, setCompanyEmployee] = useState<CompanyEmployee | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOrg, setSelectedOrg] = useState<SelectedOrgType | null>(null);
  const [selectedUiRole, setSelectedUiRole] = useState<GovtRole | CompanyRole | null>(null);

  const loadEmployeeProfile = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      setEmployee(null);
      setCompanyEmployee(null);
      return null;
    }

    // 1. Check Government Employee directory
    const { data: govtData, error: govtErr } = await supabase
      .from("govt_employees")
      .select("*")
      .eq("auth_user_id", activeSession.user.id)
      .maybeSingle();

    if (govtErr) {
      throw new Error(govtErr.message);
    }

    const govtEmp = govtData as GovtEmployee | null;
    if (govtEmp) {
      if (!govtEmp.is_active) {
        await supabase.auth.signOut();
        setEmployee(null);
        setCompanyEmployee(null);
        throw new Error(
          "Your Government employee account is currently deactivated. Contact your Government Admin."
        );
      }
      if (!VALID_GOVT_ROLES.includes(govtEmp.role)) {
        await supabase.auth.signOut();
        setEmployee(null);
        setCompanyEmployee(null);
        throw new Error("Unauthorized role for the Government mobile application.");
      }
      setCompanyEmployee(null);
      setEmployee(govtEmp);
      return govtEmp;
    }

    // 2. Check Company / Manufacturer Employee directory
    const { data: compData, error: compErr } = await supabase
      .from("company_employees")
      .select("*")
      .eq("auth_user_id", activeSession.user.id)
      .maybeSingle();

    if (compErr) {
      throw new Error(compErr.message);
    }

    const compEmp = compData as CompanyEmployee | null;
    if (compEmp) {
      if (!compEmp.is_active) {
        await supabase.auth.signOut();
        setEmployee(null);
        setCompanyEmployee(null);
        throw new Error(
          "Your Company employee account is currently deactivated. Contact your Company Admin."
        );
      }
      if (!VALID_COMPANY_ROLES.includes(compEmp.role)) {
        await supabase.auth.signOut();
        setEmployee(null);
        setCompanyEmployee(null);
        throw new Error("Unauthorized role for the Company mobile application.");
      }
      setEmployee(null);
      setCompanyEmployee(compEmp);
      return compEmp;
    }

    await supabase.auth.signOut();
    setEmployee(null);
    setCompanyEmployee(null);
    throw new Error(
      "No active Government or Company employee profile found for this account."
    );
  }, []);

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
          // Session cleared if invalid/inactive
        } finally {
          if (mounted) setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setEmployee(null);
        setCompanyEmployee(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadEmployeeProfile]);

  const signIn = async (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
    setSession(data.session);
    await loadEmployeeProfile(data.session);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setEmployee(null);
    setCompanyEmployee(null);
    setSelectedOrg(null);
    setSelectedUiRole(null);
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    if (error) {
      throw new Error(error.message);
    }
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
