"use client";

import React, { useState } from "react";
import { KeyRound, Plus, ShieldOff } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";

interface IntegrationsApiModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<{ rawKey?: string }>;
}

export function IntegrationsApiModule({
  data,
  runAction,
}: IntegrationsApiModuleProps) {
  const [name, setName] = useState("SAP / Tally ERP Sync");
  const [systemType, setSystemType] = useState("ERP Webhook");
  const [newRawKey, setNewRawKey] = useState("");
  const [busy, setBusy] = useState(false);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await runAction("create_api_key", { name, system_type: systemType });
      if (res?.rawKey) setNewRawKey(res.rawKey);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-[#7E22CE]" />
          <div>
            <h3 className="text-[16px] font-bold text-[#1E1633]">
              ERP & API Credentials Management
            </h3>
            <p className="text-[12.5px] text-[#6E6182]">
              Generate company-scoped API credentials for external ERP systems. Keys are hashed server-side.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateKey} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Integration Name" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
          <input value={systemType} onChange={(e) => setSystemType(e.target.value)} placeholder="System Type" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
          <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 text-[12.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Generate API Key
          </button>
        </form>

        {newRawKey && (
          <div className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] p-3.5 text-[12.5px] text-[#14532D]">
            <p className="font-bold">Copy your new API key now (shown only once):</p>
            <code className="mt-1 block break-all font-mono text-[12px]">{newRawKey}</code>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
          Connected Systems & Keys ({data.integrations.length})
        </h3>
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">System</th>
              <th className="py-2 pr-3">Key Prefix</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EEF9]">
            {data.integrations.map((k) => (
              <tr key={k.id}>
                <td className="py-2.5 pr-3 font-bold">{k.name}</td>
                <td className="py-2.5 pr-3">{k.system_type}</td>
                <td className="py-2.5 pr-3 font-mono">{k.key_prefix}</td>
                <td className="py-2.5 pr-3 font-semibold">{k.status}</td>
                <td className="py-2.5 text-right">
                  {k.status === "Active" && (
                    <button
                      type="button"
                      onClick={() => runAction("revoke_api_key", { id: k.id })}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]"
                    >
                      <ShieldOff className="h-3 w-3" /> Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

