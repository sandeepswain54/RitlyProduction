import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { Card, EmptyState, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";

export function DistrictInstitutionsScreen({ data }: { data: MobileDataState }) {
  const { employee } = useAuth();
  const [search, setSearch] = useState("");
  const district = employee?.district?.toLowerCase() || "";

  const list = useMemo(() => {
    return data.institutions.filter((inst) => {
      const matchDist =
        !district || !inst.district || inst.district.toLowerCase() === district;
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        inst.org_name.toLowerCase().includes(q) ||
        inst.org_type.toLowerCase().includes(q);
      return matchDist && matchQ;
    });
  }, [data.institutions, district, search]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>District Institutions</Text>
        <Text style={styles.sub}>
          Schools, colleges, hostels & healthcare centers in {employee?.district}
        </Text>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search institution..."
            placeholderTextColor={COLORS.textLight}
            style={styles.searchInput}
          />
        </View>

        {list.length === 0 ? (
          <EmptyState
            icon="business-outline"
            title="No institutions found"
            subtitle="Registered institutions in your district will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {list.map((inst) => (
              <Card key={inst.id}>
                <View style={styles.row}>
                  <Text style={styles.name}>{inst.org_name}</Text>
                  <StatusBadge label={inst.org_type} />
                </View>
                <Text style={styles.meta}>
                  {inst.district || employee?.district}, {inst.state || employee?.state}
                </Text>
                {inst.contact_person ? (
                  <Text style={styles.meta}>Contact: {inst.contact_person}</Text>
                ) : null}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.lg, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, flex: 1 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
});

