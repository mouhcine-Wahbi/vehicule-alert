import { useMemo, useState } from "react";
import { MessageSquare, ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface ClientRecord {
  name: string;
  phone: string;
  expirationDate: Date;
  daysRemaining: number;
}

interface ClientDashboardProps {
  clients: ClientRecord[];
  onBack: () => void;
}

type Filter = "all" | "7days" | "30days";

function formatPhone(phone: string): string {
  let cleaned = phone.replace(/[^0-9+]/g, "");
  if (!cleaned.startsWith("+")) {
    // Default: assume local number, user can adjust
    cleaned = cleaned;
  }
  return cleaned.replace("+", "");
}

function buildWhatsAppUrl(client: ClientRecord): string {
  const phone = formatPhone(client.phone);
  const dateStr = client.expirationDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const message = encodeURIComponent(
    `Hello ${client.name}, your vehicle technical inspection will expire on ${dateStr}. Please visit our center to renew it.`
  );
  return `https://wa.me/${phone}?text=${message}`;
}

const ClientDashboard = ({ clients, onBack }: ClientDashboardProps) => {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    if (filter === "7days") return clients.filter((c) => c.daysRemaining <= 7);
    if (filter === "30days") return clients.filter((c) => c.daysRemaining <= 30);
    return clients;
  }, [clients, filter]);

  const sendAll = () => {
    filtered.forEach((client, i) => {
      setTimeout(() => {
        window.open(buildWhatsAppUrl(client), "_blank");
      }, i * 600);
    });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-card px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Inspection Reminders
              </h1>
              <p className="text-xs text-muted-foreground">
                {clients.length} clients with upcoming expirations
              </p>
            </div>
          </div>

          <Button
            size="sm"
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={sendAll}
          >
            <Send className="mr-1 h-4 w-4" />
            Send reminders to all ({filtered.length})
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <div className="flex gap-2">
          {(
            [
              ["all", "All"],
              ["7days", "≤ 7 Days"],
              ["30days", "≤ 30 Days"],
            ] as const
          ).map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Expiration Date
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Days Left
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No clients match this filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((client, i) => (
                    <tr
                      key={i}
                      className="border-b last:border-0 transition-colors hover:bg-secondary/30"
                    >
                      <td className="px-4 py-3 font-medium">{client.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {client.phone || (
                          <span className="text-destructive text-xs">
                            Missing
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {client.expirationDate.toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            client.daysRemaining <= 7
                              ? "destructive"
                              : "secondary"
                          }
                          className={
                            client.daysRemaining > 7 && client.daysRemaining <= 30
                              ? "bg-warning text-warning-foreground"
                              : ""
                          }
                        >
                          {client.daysRemaining} days
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {client.phone ? (
                          <Button
                            size="sm"
                            className="bg-accent text-accent-foreground hover:bg-accent/90"
                            asChild
                          >
                            <a
                              href={buildWhatsAppUrl(client)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageSquare className="mr-1 h-3.5 w-3.5" />
                              Send Reminder
                            </a>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No phone
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
