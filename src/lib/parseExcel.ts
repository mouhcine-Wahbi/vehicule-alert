import * as XLSX from "xlsx";
import type { ClientRecord } from "@/components/ClientDashboard";

export function parseExcelFile(file: File): Promise<ClientRecord[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet);

        if (rows.length === 0) {
          reject(new Error("The Excel file is empty."));
          return;
        }

        const normalize = (str: string) =>
          str
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[\s_]/g, "");

        const keys = Object.keys(rows[0]);

        const nameKey = keys.find((k) =>
          normalize(k).includes("name") || normalize(k).includes("nom")
        );

        const prenomKey = keys.find((k) =>
          normalize(k).includes("prenom") || normalize(k).includes("firstname")
        );

        const phoneKey = keys.find((k) =>
          normalize(k).includes("tel") ||
          normalize(k).includes("phone") ||
          normalize(k).includes("gsm")
        );

        const dateKey = keys.find((k) =>
          normalize(k).includes("date") ||
          normalize(k).includes("expiration") ||
          normalize(k).includes("exp")
        );

        if (!dateKey) {
          reject(
            new Error(
              `Missing expiration date column. Found: ${keys.join(", ")}`
            )
          );
          return;
        }

        const formatDate = (value: unknown): Date | null => {
          if (typeof value === "number") {
            const d = new Date((value - 25569) * 86400 * 1000);
            return isNaN(d.getTime()) ? null : d;
          }
          const d = new Date(String(value));
          return isNaN(d.getTime()) ? null : d;
        };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const clients: ClientRecord[] = [];

        for (const row of rows) {
          let name = "";

          if (nameKey && prenomKey) {
            name = `${row[nameKey] || ""} ${row[prenomKey] || ""}`.trim();
          } else if (nameKey) {
            name = String(row[nameKey] || "").trim();
          }

          const phone = phoneKey
            ? String(row[phoneKey] || "").trim()
            : "";

          const expDate = formatDate(row[dateKey]);

          if (!expDate || !name) continue;

          expDate.setHours(0, 0, 0, 0);

          const diff = Math.ceil(
            (expDate.getTime() - today.getTime()) /
              (1000 * 60 * 60 * 24)
          );

          // ✅ KEEP ALL CLIENTS (no filter)
          const isExpired = diff < 0;
          const isExpiringSoon = diff >= 0 && diff <= 30;

          clients.push({
            name,
            phone,
            expirationDate: expDate,
            daysRemaining: diff,
            isExpired,
            isExpiringSoon,
          });
        }

        clients.sort((a, b) => a.daysRemaining - b.daysRemaining);

        resolve(clients);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
}