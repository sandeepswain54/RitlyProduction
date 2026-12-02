import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import type { GovtEmployee, GovtRole } from "../types/mobile";

interface AuthContextValue {
  session: Session | null;
  employee: GovtEmployee | null;
  loading: boolean;
  selectedUiRole: GovtRole | null;
  setSelectedUiRole: (role: GovtRole | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const VALID_ROLES: GovtRole[] = [
  "District Officer",
  "Field Officer",
  "Inspection Officer",
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [employee, setEmployee] = useState<GovtEmployee | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUiRole, setSelectedUiRole] = useState<GovtRole | null>(null);

  const loadEmployeeProfile = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      setEmployee(null);
      return null;
    }

    const { data, error } = await supabase
      .from("govt_employees")
      .select("*")
      .eq("auth_user_id", activeSession.user.id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    const emp = data as GovtEmployee | null;
    if (!emp) {
      await supabase.auth.signOut();
      setEmployee(null);
      throw new Error(
        "No Government Department employee profile found for this account. Contact your Government Admin."
      );
    }

    if (!emp.is_active) {
      await supabase.auth.signOut();
      setEmployee(null);
      throw new Error(
        "Your employee account is currently deactivated. Contact your Government Admin."
      );
    }

    if (!VALID_ROLES.includes(emp.role)) {
      await supabase.auth.signOut();
      setEmployee(null);
      throw new Error("Unauthorized role for the Government mobile application.");
    }

    setEmployee(emp);
    return emp;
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
        loading,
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

