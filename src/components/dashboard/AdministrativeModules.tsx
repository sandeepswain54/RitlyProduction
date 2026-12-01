import React from "react";
import {
  Building2,
  ChevronRight,
  Layers,
  Monitor,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AdminModule } from "@/types/dashboard";

interface AdministrativeModulesProps {
  modules: AdminModule[];
  onSelectModule?: (id: string) => void;
}

function renderModuleIcon(
  icon: AdminModule["icon"],
  accent: AdminModule["accentColor"]
) {
  const colorClass =
    accent === "green" ? "text-[#16A34A]" : "text-[#7E22CE]";
  const cls = `h-5 w-5 ${colorClass}`;

  switch (icon) {
    case "organizations":
      return <Building2 className={cls} strokeWidth={1.9} />;
    case "users":
      return <Users className={cls} strokeWidth={1.9} />;
    case "approvals":
      return <ShieldCheck className={cls} strokeWidth={1.9} />;
    case "masterData":
      return <Layers className={cls} strokeWidth={1.9} />;
    case "monitoring":
      return <Monitor className={cls} strokeWidth={1.9} />;
    case "settings":
      return <Settings className={cls} strokeWidth={1.9} />;
  }
}

export function AdministrativeModules({
  modules,
  onSelectModule,
}: AdministrativeModulesProps) {
  return (
    <section aria-label="Administrative Modules">
      {/* Section Header */}
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="text-[15.5px] font-bold text-[#1E1633]">
          Administrative Modules
        </h3>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7E22CE] transition-colors hover:text-[#5A155D]"
        >
          <Settings className="h-4 w-4" />
          <span>Manage Modules</span>
        </button>
      </div>

      {/* 6 Module Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {modules.map((mod) => {
          const iconBoxBg =
            mod.accentColor === "green" ? "bg-[#ECFDF3]" : "bg-[#F5EDFF]";

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule?.(mod.id)}
              className="group flex flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-4 text-left shadow-[0_2px_10px_-4px_rgba(30,22,51,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D8B4FE] hover:shadow-[0_8px_20px_-6px_rgba(126,34,206,0.12)]"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBoxBg}`}
                  >
                    {renderModuleIcon(mod.icon, mod.accentColor)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#4B3F60] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#7E22CE]" />
                </div>

                <h4 className="mt-3 text-[13.5px] font-bold text-[#1E1633]">
                  {mod.title}
                </h4>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#6E6182]">
                  {mod.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

