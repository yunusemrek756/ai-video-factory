import { ScrollText } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { db } from "@/lib/db";

const LEVEL_COLOR: Record<string, string> = {
  INFO: "text-text-dim",
  WARN: "text-warning",
  ERROR: "text-danger",
};

export default async function LogsPage() {
  const logs = await db.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <PageHeader title="Sistem Günlükleri" description="Tüm agent ve işçi süreçlerinin denetim kaydı" />
      {logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="Henüz bir günlük kaydı yok"
          description="Her agent çalıştırması, hata ve iş durumu değişikliği burada zaman damgasıyla kaydedilecek."
        />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface font-mono text-xs">
          {logs.map((log) => (
            <li key={log.id} className="flex gap-3 px-4 py-2">
              <span className="text-text-dim">{log.createdAt.toISOString()}</span>
              <span className={LEVEL_COLOR[log.level]}>{log.level}</span>
              <span className="text-text">{log.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
