import { TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { db } from "@/lib/db";

export default async function TrendsPage() {
  const candidates = await db.trendCandidate.findMany({
    orderBy: { discoveredAt: "desc" },
    take: 25,
  });

  return (
    <div>
      <PageHeader
        title="Trend Keşfi"
        description="YouTube, web araması ve Google Trends üzerinden keşfedilen aday konular"
      />
      {candidates.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="Henüz bir trend taraması çalıştırılmadı"
          description="Trend tarama motoru (YouTube/arama sağlayıcı entegrasyonları ve puanlama algoritması) Milestone 2'de bu sayfaya bağlanacak."
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((c) => (
            <li key={c.id} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-medium text-text">{c.suggestedTitle}</p>
              <p className="mt-1 text-xs text-text-dim">{c.topicName}</p>
              <p className="mt-3 text-xs text-text-dim">Skor: {c.score.toFixed(1)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
