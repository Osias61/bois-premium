import { useCallback, useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Badge } from "@/components/ui/Badge";
import { Card, Skeleton } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { formatDateTime } from "@/lib/utils";
import { fetchEmailLogsAdmin } from "@/services/shopService";
import type { EmailLog } from "@/types";

export function AdminEmailsPage() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEmailLogsAdmin();
      setLogs(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger les emails.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Journal des emails générés
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visualisez ici les notifications vendeur et récapitulatifs clients générés lors
            des commandes, en attendant la configuration finale de votre serveur d&apos;envoi (Resend).
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadLogs} />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={<Mail className="h-6 w-6" aria-hidden="true" />}
            title="Aucun email généré pour le moment"
            description="Passez une commande test depuis la boutique pour voir ici la notification vendeur et le récapitulatif client."
          />
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Card key={log.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        log.emailType === "admin_notification" ? "accent" : "default"
                      }
                    >
                      {log.emailType === "admin_notification"
                        ? "Notification Boutique"
                        : "Récapitulatif Client"}
                    </Badge>
                    <Badge variant="secondary">
                      {log.status === "sent"
                        ? "Envoyé"
                        : log.status === "failed"
                          ? "Échec"
                          : "Simulé (prêt pour Resend)"}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-sm">
                  <p className="break-all sm:break-normal">
                    <span className="text-muted-foreground">Destinataire : </span>
                    <strong>{log.recipientEmail}</strong>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Objet : </span>
                    <strong>{log.subject}</strong>
                  </p>
                </div>

                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-secondary/40 p-3 font-sans text-xs leading-relaxed text-foreground">
                  {log.bodyText}
                </pre>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
