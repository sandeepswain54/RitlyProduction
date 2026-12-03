import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { Card, PrimaryButton, StatusBadge } from "../../components/UiComponents";
import { supabase } from "../../services/supabase";
import { makeIdempotencyKey } from "../../services/offlineQueue";

export function BatchQrScannerScreen({ navigation }: { navigation: any }) {
  const { employee, companyEmployee, orgEmployee } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [batch, setBatch] = useState<any | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Action inputs
  const [receivedQty, setReceivedQty] = useState("");
  const [discrepancyQty, setDiscrepancyQty] = useState("0");
  const [locationText, setLocationText] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const actorName =
    companyEmployee?.full_name || orgEmployee?.full_name || employee?.full_name || "Staff";
  const actorRole =
    companyEmployee?.role || orgEmployee?.role || employee?.role || "Officer";
  const orgId =
    companyEmployee?.company_id || orgEmployee?.org_id || employee?.govt_org_id || null;
  const orgType = companyEmployee
    ? "company"
    : orgEmployee
    ? orgEmployee.org_type
    : "government";

  useEffect(() => {
    if (!permission) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  const extractToken = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed.includes("/verify/batch/")) {
      return trimmed.split("/verify/batch/").pop()?.split("?")[0] || trimmed;
    }
    return trimmed;
  };

  const lookupBatch = async (rawValue: string) => {
    const token = extractToken(rawValue);
    if (!token) return;
    setLoading(true);
    setScanning(false);
    try {
      const { data: b, error } = await supabase
        .from("batches")
        .select("*")
        .or(`qr_token.eq.${token},batch_no.eq.${token}`)
        .maybeSingle();

      if (error) throw error;
      if (!b) {
        Alert.alert("Invalid QR", "No registered batch matches this QR code.");
        setBatch(null);
        setEvents([]);
        return;
      }

      setBatch(b);
      setReceivedQty(String(b.available_qty || b.quantity || 0));

      const { data: evs } = await supabase
        .from("batch_journey_events")
        .select("*")
        .eq("batch_id", b.id)
        .order("created_at", { ascending: true });
      setEvents(evs ?? []);
    } catch (err: any) {
      Alert.alert("Lookup Failed", err?.message || "Could not verify batch.");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleAction = async (eventType: string) => {
    if (!batch) return;
    const qty = Number(receivedQty || 0);
    const disc = Number(discrepancyQty || 0);
    if (qty < 0 || disc < 0) {
      Alert.alert("Validation Error", "Quantities cannot be negative.");
      return;
    }

    setBusy(true);
    try {
      const { data: res, error } = await supabase.rpc("record_batch_qr_action", {
        p_qr_token: batch.qr_token || batch.batch_no,
        p_event_type: eventType,
        p_org_id: orgId,
        p_org_name: orgType.toUpperCase(),
        p_org_type: orgType,
        p_actor_id: companyEmployee?.id || orgEmployee?.id || employee?.id || null,
        p_actor_name: actorName,
        p_actor_role: actorRole,
        p_location:
          locationText.trim() ||
          orgEmployee?.assigned_location ||
          employee?.district ||
          "Facility",
        p_district: employee?.district || orgEmployee?.district || "",
        p_quantity: qty,
        p_discrepancy_qty: disc,
        p_reference_code: batch.batch_no,
        p_notes: notes.trim(),
        p_idempotency_key: makeIdempotencyKey(`qr-${eventType}`),
      });

      if (error) throw error;
      if (res && res.ok === false) {
        Alert.alert("Blocked", res.error || "Action blocked by batch status.");
        return;
      }

      await lookupBatch(batch.qr_token || batch.batch_no);
      Alert.alert("Success", `${eventType} recorded in Batch Journey & synced.`);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to record batch event.");
    } finally {
      setBusy(false);
    }
  };

  const isExpired =
    batch?.expiry_date && new Date(batch.expiry_date) <= new Date();
  const isRejected =
    batch?.quality_status === "Rejected" || batch?.qr_status === "Revoked";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Batch QR Traceability</Text>
        <TouchableOpacity
          onPress={() => {
            setBatch(null);
            setScanning(true);
          }}
          style={styles.backBtn}
        >
          <Ionicons name="scan-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {scanning && (
          <View style={styles.scannerBox}>
            {permission?.granted ? (
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={(res) => {
                  if (res?.data && !loading) {
                    void lookupBatch(res.data);
                  }
                }}
              />
            ) : (
              <View style={styles.permBox}>
                <Ionicons name="camera-outline" size={36} color={COLORS.primary} />
                <Text style={styles.permText}>
                  Camera permission needed to scan Batch QR labels.
                </Text>
                <PrimaryButton
                  title="Grant Camera Access"
                  onPress={requestPermission}
                  style={{ marginTop: 10 }}
                />
              </View>
            )}
          </View>
        )}

        {/* Manual / Fallback Lookup */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.label}>Or Enter Batch No / QR Token</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
            <TextInput
              value={manualInput}
              onChangeText={setManualInput}
              placeholder="e.g. B-2026-001 or QR token"
              style={[styles.input, { flex: 1 }]}
            />
            <TouchableOpacity
              onPress={() => void lookupBatch(manualInput)}
              style={styles.verifyBtn}
            >
              <Text style={styles.verifyBtnText}>Verify</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {batch && (
          <>
            <Card style={{ marginBottom: 14 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.batchTitle}>{batch.batch_no}</Text>
                <StatusBadge
                  label={isRejected ? "Rejected" : isExpired ? "Expired" : batch.quality_status}
                />
              </View>
              <Text style={styles.prodName}>{batch.product_name}</Text>
              <Text style={styles.metaLine}>
                Total: {batch.quantity} • Avail: {batch.available_qty} • Exp: {batch.expiry_date}
              </Text>
              {(isExpired || isRejected) && (
                <View style={styles.alertBox}>
                  <Text style={styles.alertText}>
                    Warning: This batch is {isRejected ? "Rejected/Revoked" : "Expired"} and flagged against distribution.
                  </Text>
                </View>
              )}

              <Text style={styles.label}>Quantity (Packets)</Text>
              <TextInput
                value={receivedQty}
                onChangeText={setReceivedQty}
                keyboardType="numeric"
                style={styles.input}
              />

              {orgType === "warehouse" && (
                <>
                  <Text style={styles.label}>Discrepancy / Shortfall Qty</Text>
                  <TextInput
                    value={discrepancyQty}
                    onChangeText={setDiscrepancyQty}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </>
              )}

              <Text style={styles.label}>Location / Facility</Text>
              <TextInput
                value={locationText}
                onChangeText={setLocationText}
                placeholder={orgEmployee?.assigned_location || employee?.district || "Location"}
                style={styles.input}
              />

              <Text style={styles.label}>Remarks</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional verification notes..."
                style={styles.input}
              />

              <View style={{ gap: 8, marginTop: 14 }}>
                {orgType === "company" && actorRole === "QC Inspector" && (
                  <>
                    <PrimaryButton
                      title={busy ? "Recording..." : "Approve Quality (QR)"}
                      onPress={() => void handleRoleAction("QUALITY_APPROVED")}
                      disabled={busy}
                    />
                    <PrimaryButton
                      title="Reject Batch (QR)"
                      variant="outline"
                      onPress={() => void handleRoleAction("QUALITY_REJECTED")}
                      disabled={busy}
                    />
                  </>
                )}
                {orgType === "company" && actorRole !== "QC Inspector" && (
                  <PrimaryButton
                    title={busy ? "Recording..." : "Confirm Dispatch (QR)"}
                    onPress={() => void handleRoleAction("DISPATCH_CREATED")}
                    disabled={busy}
                  />
                )}
                {orgType === "warehouse" && (
                  <PrimaryButton
                    title={busy ? "Recording..." : "Confirm Warehouse Receipt (GRN)"}
                    onPress={() => void handleRoleAction("WAREHOUSE_RECEIVED")}
                    disabled={busy}
                  />
                )}
                {orgType === "logistics" && (
                  <>
                    <PrimaryButton
                      title={busy ? "Recording..." : "Confirm Pickup Scan"}
                      onPress={() => void handleRoleAction("PICKED_UP")}
                      disabled={busy}
                    />
                    <PrimaryButton
                      title="Confirm Delivery Scan"
                      variant="outline"
                      onPress={() => void handleRoleAction("SHIPMENT_DELIVERED")}
                      disabled={busy}
                    />
                  </>
                )}
                {orgType === "ngo" && (
                  <PrimaryButton
                    title={busy ? "Recording..." : "Confirm NGO Batch Receipt"}
                    onPress={() => void handleRoleAction("NGO_RECEIVED")}
                    disabled={busy}
                  />
                )}
                {orgType === "institution" && (
                  <PrimaryButton
                    title={busy ? "Recording..." : "Confirm Institution Receipt"}
                    onPress={() => void handleRoleAction("INSTITUTION_RECEIVED")}
                    disabled={busy}
                  />
                )}
                {orgType === "healthcare" && (
                  <PrimaryButton
                    title={busy ? "Verifying..." : "Verify Batch & Expiry"}
                    onPress={() => void handleRoleAction("HEALTHCARE_VERIFIED")}
                    disabled={busy}
                  />
                )}
                {orgType === "government" && (
                  <PrimaryButton
                    title={busy ? "Logging..." : "Log Government Audit Scan"}
                    onPress={() => void handleRoleAction("QR_SCANNED")}
                    disabled={busy}
                  />
                )}
              </View>
            </Card>

            <Text style={styles.sectionTitle}>Batch Journey ({events.length})</Text>
            {events.map((ev) => (
              <Card key={ev.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.evType}>{ev.event_type}</Text>
                  <Text style={styles.evDate}>
                    {new Date(ev.created_at).toLocaleDateString("en-IN")}
                  </Text>
                </View>
                <Text style={styles.metaLine}>
                  {ev.org_name} ({ev.actor_name}) • Qty: {ev.quantity}
                  {ev.discrepancy_qty > 0 ? ` • Discrepancy: ${ev.discrepancy_qty}` : ""}
                </Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.cardMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  container: { padding: SPACING.md, paddingBottom: 30 },
  scannerBox: {
    height: 230,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#000",
  },
  camera: { flex: 1 },
  permBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  permText: { fontSize: 13, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  verifyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  verifyBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  batchTitle: { fontSize: 16, fontWeight: "800", color: COLORS.primaryDark },
  prodName: { fontSize: 14, fontWeight: "700", color: COLORS.text, marginTop: 4 },
  metaLine: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  alertBox: {
    marginTop: 8,
    backgroundColor: "#FEE2E2",
    borderRadius: RADIUS.md,
    padding: 10,
  },
  alertText: { fontSize: 12, fontWeight: "700", color: "#B91C1C" },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginBottom: 8 },
  evType: { fontSize: 13, fontWeight: "800", color: COLORS.primaryDark },
  evDate: { fontSize: 11, color: COLORS.textMuted },
});

