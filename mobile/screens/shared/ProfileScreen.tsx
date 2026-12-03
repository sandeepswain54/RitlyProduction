import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS, SPACING } from "../../constants/theme";
import { Card, PrimaryButton, StatusBadge } from "../../components/UiComponents";
import { useAuth } from "../../contexts/AuthContext";
import { formatDate } from "../../utils/format";

export function ProfileScreen({ navigation }: { navigation?: any }) {
    const { employee, companyEmployee, orgEmployee, signOut } = useAuth();

    if (!employee && !companyEmployee && !orgEmployee) return null;

    const isCompany = !!companyEmployee;
    const isOrgEmp = !!orgEmployee;
    const fullName = companyEmployee
      ? companyEmployee.full_name
      : orgEmployee
        ? orgEmployee.full_name
        : employee!.full_name;
    const role = companyEmployee
      ? companyEmployee.role
      : orgEmployee
        ? orgEmployee.role
        : employee!.role;
    const isActive = companyEmployee
      ? companyEmployee.is_active
      : orgEmployee
        ? orgEmployee.is_active
        : employee!.is_active;

    const rows = isCompany
      ? [
        { label: "Employee ID", value: companyEmployee!.employee_id },
        { label: "Official Email", value: companyEmployee!.email },
        { label: "Mobile", value: companyEmployee!.phone || "—" },
        { label: "Designation", value: companyEmployee!.designation || role },
        { label: "Role", value: companyEmployee!.role },
        { label: "Manufacturing Unit", value: companyEmployee!.manufacturing_unit },
        { label: "Joining Date", value: formatDate(companyEmployee!.joining_date) },
        { label: "Reporting Manager", value: companyEmployee!.reporting_manager },
      ]
      : isOrgEmp
        ? [
          { label: "Employee ID", value: orgEmployee!.employee_id },
          { label: "Official Email", value: orgEmployee!.email },
          { label: "Mobile", value: orgEmployee!.phone || "—" },
          { label: "Organization", value: orgEmployee!.org_type.toUpperCase() },
          { label: "Role", value: orgEmployee!.role },
          { label: "Department / Unit", value: orgEmployee!.department_unit || "—" },
          { label: "Assigned Location", value: orgEmployee!.assigned_location || "—" },
          { label: "Joining Date", value: formatDate(orgEmployee!.joining_date) },
          { label: "Reporting Manager", value: orgEmployee!.reporting_manager },
        ]
        : [
          { label: "Employee ID", value: employee!.employee_id },
          { label: "Official Email", value: employee!.email },
          { label: "Mobile", value: employee!.phone || "—" },
          { label: "Designation", value: employee!.designation },
          { label: "Role", value: employee!.role },
          { label: "State", value: employee!.state },
          { label: "District", value: employee!.district },
          { label: "Block", value: employee!.block || "All Blocks" },
          { label: "Reporting Officer", value: employee!.reporting_officer || "Government Admin" },
        ];

    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          <LinearGradient colors={GRADIENTS.primary} style={styles.headerCard}>
            <View style={styles.avatar}>
              <Ionicons name={isCompany ? "construct" : "person"} size={32} color={COLORS.primary} />
            </View>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.role}>{role}</Text>
            <View style={{ marginTop: 8 }}>
              <StatusBadge label={isActive ? "Active Employee" : "Inactive"} />
            </View>
          </LinearGradient>

          <Card style={{ marginTop: 16 }}>
            <Text style={styles.sectionTitle}>Official Profile Details</Text>
            <View style={{ gap: 12, marginTop: 10 }}>
              {rows.map((r) => (
                <View key={r.label} style={styles.row}>
                  <Text style={styles.rowLabel}>{r.label}</Text>
                  <Text style={styles.rowVal}>{r.value}</Text>
                </View>
              ))}
            </View>
          </Card>

          {navigation && (
            <PrimaryButton
              title="Scan Batch QR & Traceability"
              onPress={() => navigation.navigate("BatchQrScanner")}
              style={{ marginTop: 18 }}
            />
          )}

          <PrimaryButton
            title="Sign Out"
            variant="outline"
            onPress={signOut}
            style={{ marginTop: 12 }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.bg },
    container: { padding: SPACING.lg, paddingBottom: 36 },
    headerCard: {
      borderRadius: RADIUS.xl,
      padding: 24,
      alignItems: "center",
    },
    avatar: {
      width: 66,
      height: 66,
      borderRadius: 33,
      backgroundColor: COLORS.white,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    name: { fontSize: 20, fontWeight: "900", color: COLORS.white },
    role: { fontSize: 13.5, color: "rgba(255,255,255,0.88)", marginTop: 2, fontWeight: "600" },
    sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      borderBottomWidth: 1,
      borderBottomColor: COLORS.bg,
      paddingBottom: 8,
    },
    rowLabel: { fontSize: 13, color: COLORS.textMuted, fontWeight: "600" },
    rowVal: { fontSize: 13, color: COLORS.text, fontWeight: "700", maxWidth: "58%", textAlign: "right" },
  });
