"use client";

import React, { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Upload } from "lucide-react";

interface ExcelImportButtonProps {
  onImportComplete: () => void;
  label?: string;
}

export function ExcelImportButton({
  onImportComplete,
  label = "Import Stock (Excel)",
}: ExcelImportButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

      if (rows.length > 0) {
        await fetch("/api/supply-chain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "import_batches",
            payload: { rows },
          }),
        });
        onImportComplete();
      }
    } finally {
      setImporting(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={importing}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF] disabled:opacity-60"
      >
        <Upload className="h-4 w-4 text-[#7E22CE]" />
        <span>{importing ? "Importing..." : label}</span>
      </button>
    </>
  );
}

