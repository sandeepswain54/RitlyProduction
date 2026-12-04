"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Home,
  MapPin,
  Plus,
  Truck,
  UserCheck,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { useOrgOperations } from "@/hooks/useOrgOperations";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { haversineKm, OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";
import { OrgEmployeesModule } from "@/components/portal/roles/shared/OrgEmployeesModule";
import { OrgMobileOpsPanel } from "@/components/portal/roles/shared/OrgMobileOpsPanel";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "shipments", label: "Shipment Orders", icon: ClipboardList },
  { id: "tracking", label: "Live Shipment Tracking", icon: MapPin },
  { id: "fleet", label: "Vehicle & Fleet", icon: Truck },
  { id: "pod", label: "Proof of Delivery", icon: CheckCircle2 },
  { id: "employees", label: "Employees & Staff", icon: UserCheck },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
];

export function LogisticsDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const { ops, runOp } = useOrgOperations("logistics");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  // Add Fleet Vehicle
  const [vehicleNo, setVehicleNo] = useState("OD-02-LP-2026");
  const [driverName, setDriverName] = useState("Ramesh Swain");
  const [routeZone, setRouteZone] = useState("Bhubaneswar - Cuttack");
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [selectedVehicleNo, setSelectedVehicleNo] = useState("");
  const [assignTripMsg, setAssignTripMsg] = useState("");

  const availableDrivers = useMemo(
    () =>
      ops.employees.filter(
        (e) => e.is_active && (e.role === "Driver" || e.role === "Delivery Agent")
      ),
    [ops.employees]
  );

  const myShipments = useMemo(
    () =>
      data.shipments.filter(
        (s) => !s.logistics_org_id || s.logistics_org_id === org.id
      ),
    [data.shipments, org.id]
  );

  const myFleet = useMemo(
    () => data.fleetVehicles.filter((f) => f.org_id === org.id),
    [data.fleetVehicles, org.id]
  );

  const delivered = myShipments.filter((s) => s.status === "Delivered").length;
  const inTransit = myShipments.filter(
    (s) => s.status === "In Transit" || s.status === "Picked Up" || s.status === "Dispatched"
  ).length;
  const delayed = myShipments.filter((s) => s.status === "Delayed").length;

  const handleUpdateShipment = async (
    id: string,
    status: "Picked Up" | "In Transit" | "Delivered" | "Delayed",
    pod_note = ""
  ) => {
    setBusy(true);
    try {
      await runAction("update_shipment_status", { id, status, pod_note });
    } finally {
      setBusy(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_fleet_vehicle", {
        vehicle_no: vehicleNo,
        driver_name: driverName,
        route_zone: routeZone,
      });
      setVehicleNo(`OD-02-LP-${Math.floor(1000 + Math.random() * 8999)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified Logistics Partner"
      title="Logistics Partner Dashboard"
      subtitle="Track, manage and deliver menstrual health products efficiently"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Total Shipments</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myShipments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Delivered</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {delivered}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">In Transit</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {inTransit}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Delayed</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {delayed}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Fleet Vehicles</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myFleet.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Live Shipment Tracking (OpenStreetMap)
              </h3>
              <OpenStreetMapView
                markers={myShipments.flatMap((s) => [
                  { id: `${s.id}-o`, label: `Origin: ${s.origin_name}`, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
                  { id: `${s.id}-d`, label: `Dest: ${s.destination_name}`, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
                ])}
                routes={myShipments.map((s) => ({
                  from: [s.origin_lat, s.origin_lng],
                  to: [s.dest_lat, s.dest_lng],
                }))}
              />
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Active Shipment Orders ({myShipments.length})
              </h3>
              <div className="space-y-2.5">
                {myShipments.slice(0, 5).map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2ECF7] p-3 text-[12px]"
                  >
                    <div>
                      <p className="font-bold text-[#5A155D]">
                        {s.shipment_no} • {s.product_name} ({s.quantity.toLocaleString("en-IN")})
                      </p>
                      <p className="text-[#5E5272]">
                        {s.origin_name} → {s.destination_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {s.status !== "Delivered" ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleUpdateShipment(s.id, "In Transit")}
                            className="rounded-lg bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]"
                          >
                            In Transit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleUpdateShipment(
                                s.id,
                                "Delivered",
                                `e-POD signed by ${s.destination_name}`
                              )
                            }
                            className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                          >
                            Mark Delivered
                          </button>
                        </>
                      ) : (
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                          ✓ Delivered
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {myShipments.length === 0 && (
                  <p className="py-8 text-center text-[13px] text-[#7C718D]">
                    No shipments assigned yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {(activeTab === "shipments" || activeTab === "pod" || activeTab === "tracking") && (
        <div className="space-y-4">
          {activeTab === "tracking" && (
            <div className="space-y-3 rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-bold text-[#1E1633]">
                  Live Shipment Route & Distance Map
                </h3>
                <span className="rounded-full bg-[#F3E8FF] px-3 py-1 text-[11.5px] font-semibold text-[#7E22CE]">
                  {myShipments.length} Active Route(s)
                </span>
              </div>
              <OpenStreetMapView
                heightClass="h-80"
                markers={myShipments.flatMap((s) => [
                  { id: `${s.id}-o`, label: `Origin: ${s.origin_name}`, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
                  { id: `${s.id}-d`, label: `Destination: ${s.destination_name}`, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
                ])}
                routes={myShipments.map((s) => ({
                  from: [s.origin_lat, s.origin_lng],
                  to: [s.dest_lat, s.dest_lng],
                  label: `${s.shipment_no}: ${s.origin_name} → ${s.destination_name}`,
                  color: s.status === "Delivered" ? "#16A34A" : "#7E22CE",
                }))}
              />
              {myShipments.length > 0 && (
                <div className="grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                  {myShipments.slice(0, 6).map((s) => {
                    const dist = haversineKm([s.origin_lat, s.origin_lng], [s.dest_lat, s.dest_lng]);
                    return (
                      <div key={s.id} className="flex items-center justify-between rounded-xl border border-[#EFE7F5] bg-[#FAF8FC] px-3 py-2 text-[12px]">
                        <div>
                          <p className="font-bold text-[#5A155D]">{s.shipment_no}</p>
                          <p className="text-[#4C3E61]">{s.origin_name} → {s.destination_name}</p>
                        </div>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-bold text-[#7E22CE] shadow-xs">
                          ~{dist} km
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15.5px] font-bold text-[#1E1633]">
                All Shipments & Proof of Delivery
              </h3>
              {availableDrivers.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <select
                    value={selectedDriverId || availableDrivers[0]?.id || ""}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className="h-8 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
                  >
                    {availableDrivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} ({d.role})
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedVehicleNo || myFleet[0]?.vehicle_no || ""}
                    onChange={(e) => setSelectedVehicleNo(e.target.value)}
                    className="h-8 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
                  >
                    {myFleet.length === 0 && <option value="OD-02-LP-2026">Default Vehicle</option>}
                    {myFleet.map((v) => (
                      <option key={v.id} value={v.vehicle_no}>
                        {v.vehicle_no}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            {assignTripMsg && (
              <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-[12px] font-semibold text-[#15803D]">
                {assignTripMsg}
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Shipment No.</th>
                    <th className="py-2 pr-3">From → To</th>
                    <th className="py-2 pr-3">Qty</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">e-POD</th>
                    <th className="py-2 text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {myShipments.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-3 font-bold text-[#5A155D]">{s.shipment_no}</td>
                      <td className="py-3 pr-3">{s.origin_name} → {s.destination_name}</td>
                      <td className="py-3 pr-3">{s.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-3 pr-3 font-semibold">{s.status}</td>
                      <td className="py-3 pr-3 text-[#6E6182]">{s.pod_note || "Pending"}</td>
                      <td className="py-3 text-right space-x-1.5">
                        {s.status !== "Delivered" && (
                          <>
                            {availableDrivers.length > 0 && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  const dId = selectedDriverId || availableDrivers[0]?.id;
                                  const vNo = selectedVehicleNo || myFleet[0]?.vehicle_no || "OD-02-LP-2026";
                                  const drv = availableDrivers.find((d) => d.id === dId);
                                  if (!dId) return;
                                  setBusy(true);
                                  try {
                                    await runOp("create_trip", {
                                      driver_employee_id: dId,
                                      dispatch_no: s.shipment_no,
                                      pickup_warehouse: s.origin_name,
                                      destination_name: s.destination_name,
                                      product_name: s.product_name,
                                      quantity: s.quantity,
                                      vehicle_no: vNo,
                                    });
                                    setAssignTripMsg(
                                      `Assigned ${s.shipment_no} to ${drv?.full_name || "Driver"} (${vNo}) — synced to Mobile!`
                                    );
                                  } finally {
                                    setBusy(false);
                                  }
                                }}
                                className="rounded-lg bg-[#F3E8FF] px-2.5 py-1 text-[11px] font-semibold text-[#7E22CE]"
                              >
                                Assign Driver
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleUpdateShipment(
                                  s.id,
                                  "Delivered",
                                  `e-POD verified at ${s.destination_name}`
                                )
                              }
                              className="rounded-lg bg-[#16A34A] px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Confirm Delivery
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "fleet" && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddVehicle}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
          >
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              + Add Fleet Vehicle & Driver
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                required
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value)}
                placeholder="Vehicle No."
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="Driver Name"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                value={routeZone}
                onChange={(e) => setRouteZone(e.target.value)}
                placeholder="Route Zone"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Vehicle
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {myFleet.map((f) => (
              <div key={f.id} className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
                <p className="font-bold text-[#1E1633]">{f.vehicle_no}</p>
                <p className="text-[12.5px] text-[#5E5272]">Driver: {f.driver_name}</p>
                <p className="text-[12px] text-[#7E22CE]">{f.route_zone}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "employees" && (
        <div className="space-y-4">
          <OrgEmployeesModule orgType="logistics" ops={ops} runOp={runOp} />
          <OrgMobileOpsPanel orgType="logistics" ops={ops} runOp={runOp} />
        </div>
      )}

      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="Logistic Partner"
          metricsSummary={{
            totalShipments: myShipments.length,
            delivered,
            inTransit,
            delayed,
            fleetCount: myFleet.length,
          }}
        />
      )}
    </PortalLayout>
  );
}

