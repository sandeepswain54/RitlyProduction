"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Box,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Factory,
  Plus,
  Truck,
  Users,
} from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";

interface CompanyDashboardOverviewProps {
  data: CompanyPortalData;
  onNavigate: (tab: string) => void;
}

export function CompanyDashboardOverview({
  data,
  onNavigate,
}: CompanyDashboardOverviewProps) {
  const [dateRange, setDateRange] = useState<"30" | "90" | "all">("all");
  const [nowTs] = useState(() => Date.now());

  const filteredBatches = useMemo(() => {
    if (dateRange === "all") return data.batches;
    const cutoff = nowTs - Number(dateRange) * 86400000;
    return data.batches.filter((b) => new Date(b.created_at).getTime() >= cutoff);
  }, [data.batches, dateRange, nowTs]);

  const filteredOrders = useMemo(() => {
    if (dateRange === "all") return data.orders;
    const cutoff = nowTs - Number(dateRange) * 86400000;
    return data.orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [data.orders, dateRange, nowTs]);

  const totalProduction = filteredBatches.reduce((s, b) => s + b.quantity, 0);
  const totalDispatched = filteredBatches.reduce((s, b) => s + b.dispatched_qty, 0);
  const activeOrdersCount = filteredOrders.filter(
    (o) => !["Completed", "Cancelled", "Rejected"].includes(o.status)
  ).length;
  const uniqueBuyers = new Set(filteredOrders.map((o) => o.buyer_name)).size;

  const deliveredShipments = data.shipments.filter((s) => s.status === "Delivered").length;
  const onTimePct =
    data.shipments.length > 0
      ? ((deliveredShipments / data.shipments.length) * 100).toFixed(1)
      : "100.0";

  // Production by Product Type Donut
  const typeTotals = useMemo(() => {
    const map: Record<string, number> = {
      "Sanitary Pads": 0,
      "Reusable Cloth Pads": 0,
      "Menstrual Cups": 0,
      Others: 0,
    };
    filteredBatches.forEach((b) => {
      if (b.product_name.toLowerCase().includes("cloth")) {
        map["Reusable Cloth Pads"] += b.quantity;
      } else if (b.product_name.toLowerCase().includes("cup")) {
        map["Menstrual Cups"] += b.quantity;
      } else if (b.product_name.toLowerCase().includes("pad")) {
        map["Sanitary Pads"] += b.quantity;
      } else {
        map["Others"] += b.quantity;
      }
    });
    const colors: Record<string, string> = {
      "Sanitary Pads": "#8B5CF6",
      "Reusable Cloth Pads": "#F472B6",
      "Menstrual Cups": "#38BDF8",
      Others: "#4ADE80",
    };
    const total = Math.max(
      Object.values(map).reduce((a, b) => a + b, 0),
      1
    );
    return Object.entries(map).map(([label, qty]) => ({
      label,
      qty,
      pct: Math.round((qty / total) * 1000) / 10,
      color: colors[label],
    }));
  }, [filteredBatches]);

  // Monthly Trend (last 5 months from real data)
  const monthlyTrend = useMemo(() => {
    const months: { key: string; label: string; prod: number; disp: number }[] = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short" });
      months.push({ key, label, prod: 0, disp: 0 });
    }
    data.batches.forEach((b) => {
      const k = (b.mfg_date || b.created_at).slice(0, 7);
      const slot = months.find((m) => m.key === k);
      if (slot) slot.prod += b.quantity;
    });
    data.shipments.forEach((s) => {
      const k = s.created_at.slice(0, 7);
      const slot = months.find((m) => m.key === k);
      if (slot) slot.disp += s.quantity;
    });
    return months;
  }, [data.batches, data.shipments]);

  const maxTrendY = Math.max(
    1000,
    ...monthlyTrend.map((m) => Math.max(m.prod, m.disp))
  );

  // Live Alerts from DB
  const alerts = useMemo(() => {
    const list: { id: string; text: string; severity: "warn" | "info" | "ok" }[] = [];
    const today = new Date();
    data.batches.forEach((b) => {
      const exp = new Date(b.expiry_date);
      const days = Math.ceil((exp.getTime() - today.getTime()) / 86400000);
      if (days < 0 && b.available_qty > 0) {
        list.push({
          id: `exp-${b.id}`,
          text: `Batch ${b.batch_no} has expired (${b.available_qty.toLocaleString("en-IN")} pkts)`,
          severity: "warn",
        });
      } else if (days >= 0 && days <= 60 && b.available_qty > 0) {
        list.push({
          id: `near-${b.id}`,
          text: `Batch ${b.batch_no} nearing expiry (${days} days left)`,
          severity: "warn",
        });
      }
      if (b.quality_status === "Rejected") {
        list.push({
          id: `rej-${b.id}`,
          text: `Quality rejected for Batch ${b.batch_no}`,
          severity: "warn",
        });
      }
    });
    data.orders
      .filter((o) => o.status === "New")
      .slice(0, 3)
      .forEach((o) => {
        list.push({
          id: `ord-${o.id}`,
          text: `New order received: ${o.po_number} (${o.buyer_name})`,
          severity: "info",
        });
      });
    data.shipments
      .filter((s) => s.status === "Delivered")
      .slice(0, 2)
      .forEach((s) => {
        list.push({
          id: `del-${s.id}`,
          text: `Delivery completed: ${s.shipment_no} (${s.reference_no})`,
          severity: "ok",
        });
      });
    return list;
  }, [data.batches, data.orders, data.shipments]);

  const upcomingDispatches = filteredOrders.filter((o) =>
    ["New", "Accepted", "In Progress", "In Production", "Ready for Dispatch"].includes(o.status)
  );

  return (
    <div className="space-y-5">
      {/* Top Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-extrabold text-[#1E1633]">
            Overview & Real-Time Supply Telemetry
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#7E22CE]" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as "30" | "90" | "all")}
            className="h-9 rounded-xl border border-[#E2D6EE] bg-white px-3 text-[12.5px] font-semibold text-[#3C2B54]"
          >
            <option value="all">All Time</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[22px] font-extrabold text-[#25153A]">
              Manufacture. Supply. Impact.
            </h3>
            <p className="mt-1 text-[13px] text-[#4C3E61]">
              Quality menstrual products for healthier and more empowered communities.
            </p>
          </div>
          <ul className="space-y-1 rounded-2xl bg-white/75 px-5 py-3 text-[12px] font-semibold text-[#3C2B54]">
            <li>✓ Track production & batches in real time</li>
            <li>✓ Manage government & NGO orders</li>
            <li>✓ Ensure timely, quality deliveries</li>
          </ul>
        </div>
      </section>

      {/* 5 Dynamic KPI Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => onNavigate("production")}
          className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5E5272]">Total Production</span>
            <Factory className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#1A132B]">
            {totalProduction.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] font-semibold text-[#7C3AED]">Packets</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("dispatch")}
          className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5E5272]">Total Dispatched</span>
            <Box className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#1A132B]">
            {totalDispatched.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] font-semibold text-[#2563EB]">Packets</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("orders")}
          className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5E5272]">Active Orders</span>
            <ClipboardList className="h-4 w-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#1A132B]">
            {activeOrdersCount}
          </p>
          <p className="text-[11px] font-semibold text-[#B45309]">Orders</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("orders")}
          className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5E5272]">Clients / Buyers</span>
            <Users className="h-4 w-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#1A132B]">
            {uniqueBuyers}
          </p>
          <p className="text-[11px] font-semibold text-[#15803D]">Govt, NGO & Institutions</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("dispatch")}
          className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5E5272]">On-time Delivery</span>
            <CheckCircle2 className="h-4 w-4 text-[#DB2777]" />
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#1A132B]">
            {onTimePct}%
          </p>
          <p className="text-[11px] font-semibold text-[#DB2777]">
            {deliveredShipments} / {data.shipments.length} Delivered
          </p>
        </button>
      </section>

      {/* Charts + Upcoming Dispatches */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Production vs Dispatch Trend */}
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#1E1633]">
              Production vs Dispatch Trend
            </h3>
            <div className="flex gap-3 text-[11px] font-medium">
              <span className="flex items-center gap-1 text-[#7E22CE]">
                <span className="h-2 w-2 rounded-full bg-[#7E22CE]" /> Production
              </span>
              <span className="flex items-center gap-1 text-[#EC4899]">
                <span className="h-2 w-2 rounded-full bg-[#EC4899]" /> Dispatched
              </span>
            </div>
          </div>

          <svg viewBox="0 0 360 150" className="mt-3 h-40 w-full">
            {[0, 0.5, 1].map((f, i) => {
              const y = 120 - f * 95;
              return (
                <g key={i}>
                  <line x1="36" y1={y} x2="345" y2={y} stroke="#F3EEF8" />
                  <text x="30" y={y + 4} textAnchor="end" className="fill-[#7C718D] text-[9px]">
                    {Math.round(maxTrendY * f).toLocaleString("en-IN")}
                  </text>
                </g>
              );
            })}
            <polyline
              fill="none"
              stroke="#7E22CE"
              strokeWidth="2.4"
              points={monthlyTrend
                .map((m, i) => `${50 + i * 70},${120 - (m.prod / maxTrendY) * 95}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#EC4899"
              strokeWidth="2.4"
              points={monthlyTrend
                .map((m, i) => `${50 + i * 70},${120 - (m.disp / maxTrendY) * 95}`)
                .join(" ")}
            />
            {monthlyTrend.map((m, i) => (
              <g key={m.key}>
                <circle
                  cx={50 + i * 70}
                  cy={120 - (m.prod / maxTrendY) * 95}
                  r="3.5"
                  fill="#7E22CE"
                >
                  <title>{`${m.label} Production: ${m.prod}`}</title>
                </circle>
                <circle
                  cx={50 + i * 70}
                  cy={120 - (m.disp / maxTrendY) * 95}
                  r="3.5"
                  fill="#EC4899"
                >
                  <title>{`${m.label} Dispatched: ${m.disp}`}</title>
                </circle>
                <text x={50 + i * 70} y="140" textAnchor="middle" className="fill-[#5E5272] text-[10px]">
                  {m.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Production by Product Type */}
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
          <h3 className="text-[14.5px] font-bold text-[#1E1633]">
            Production by Product Type
          </h3>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-[14px] border-[#8B5CF6] text-center">
              <div>
                <p className="text-[15px] font-extrabold text-[#1E1633]">
                  {totalProduction.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-[#6E6182]">Packets</p>
              </div>
            </div>
            <ul className="space-y-1.5 text-[11.5px]">
              {typeTotals.map((t) => (
                <li key={t.label} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                  <span className="font-semibold text-[#1E1633]">{t.label}</span>
                  <span className="text-[#6E6182]">
                    {t.qty.toLocaleString("en-IN")} ({t.pct}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Upcoming Dispatches */}
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#1E1633]">
              Upcoming Dispatches
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("dispatch")}
              className="text-[11.5px] font-semibold text-[#7E22CE] hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-2.5 text-[12px]">
            {upcomingDispatches.slice(0, 3).map((po) => (
              <div key={po.id} className="flex items-center justify-between rounded-xl bg-[#FAF8FC] p-2.5">
                <div>
                  <p className="font-bold text-[#5A155D]">{po.po_number}</p>
                  <p className="text-[11px] text-[#5E5272]">{po.buyer_name}</p>
                </div>
                <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#7E22CE]">
                  {po.status}
                </span>
              </div>
            ))}
            {upcomingDispatches.length === 0 && (
              <p className="py-6 text-center text-[12px] text-[#7C718D]">
                No upcoming dispatches.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Recent Orders + Quick Actions + Alerts */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#1E1633]">Recent Orders</h3>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-[12px] font-semibold text-[#7E22CE] hover:underline"
            >
              View All Orders
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">Order No.</th>
                  <th className="py-2 pr-2">Buyer</th>
                  <th className="py-2 pr-2">Product</th>
                  <th className="py-2 pr-2">Qty</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredOrders.slice(0, 4).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{o.po_number}</td>
                    <td className="py-2.5 pr-2">{o.buyer_name}</td>
                    <td className="py-2.5 pr-2">{o.product_name}</td>
                    <td className="py-2.5 pr-2">{o.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#7C718D]">
                      No orders found for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("production")}
              className="rounded-xl bg-[#F3EEFF] p-3 text-left text-[12px] font-bold text-[#5A155D] hover:bg-[#E7DBFF]"
            >
              <Factory className="mb-1 h-4 w-4 text-[#7C3AED]" />
              Register Production
            </button>
            <button
              type="button"
              onClick={() => onNavigate("production")}
              className="rounded-xl bg-[#FFF0F5] p-3 text-left text-[12px] font-bold text-[#BE123C] hover:bg-[#FCE0EB]"
            >
              <Plus className="mb-1 h-4 w-4 text-[#DB2777]" />
              Create Batch
            </button>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="rounded-xl bg-[#ECF4FF] p-3 text-left text-[12px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              <ClipboardList className="mb-1 h-4 w-4 text-[#2563EB]" />
              Process Order
            </button>
            <button
              type="button"
              onClick={() => onNavigate("dispatch")}
              className="rounded-xl bg-[#ECF9F0] p-3 text-left text-[12px] font-bold text-[#15803D] hover:bg-[#D1F5DD]"
            >
              <Truck className="mb-1 h-4 w-4 text-[#16A34A]" />
              Create Dispatch
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
              <Bell className="h-4 w-4 text-[#EF4444]" /> Alerts
            </h3>
          </div>
          <div className="space-y-2 text-[11.5px]">
            {alerts.slice(0, 4).map((a) => (
              <div
                key={a.id}
                className={`flex items-start gap-2 rounded-xl p-2.5 ${
                  a.severity === "warn"
                    ? "bg-[#FEF2F2] text-[#991B1B]"
                    : a.severity === "ok"
                    ? "bg-[#ECFDF3] text-[#166534]"
                    : "bg-[#FEFCE8] text-[#854D0E]"
                }`}
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{a.text}</span>
              </div>
            ))}
            {alerts.length === 0 && (
              <p className="py-6 text-center text-[#7C718D]">
                All systems normal. No alerts.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

