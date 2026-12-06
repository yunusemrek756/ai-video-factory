import {requireUser} from "@/lib/auth/current-user";
import Link from "next/link";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { db } from "@/lib/db";

export default async function ScriptsPage() {
  const scripts = await db.script.findMany({
    where:{project:{userId:(await requireUser()).id}},
    orderBy: { createdAt: "desc" },
    take: 25,
    include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
  });

  return (
    <div>
      <PageHeader
        title="Senaryo Stüdyosu"
        description="İngilizce anlatım metinleri ve düzenleme planları — seslendirmeden önce onay bekler"
      />
      <Link className="mb-4 inline-block text-accent underline" href="/dashboard/production">Tüm projeler →</Link>
      {scripts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Henüz bir senaryo yok"
          description="Script Agent tarafından üretilen anlatım metni burada incelenip onaylanacak; onaylanmadan seslendirme başlamaz."
        />
      ) : (
        <ul className="space-y-3">
          {scripts.map((s) => (
            <li key={s.id} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm text-text">{s.versions[0]?.narrationText ?? "—"}</p>
              <p className="mt-2 text-xs text-text-dim">Durum: {s.status}</p>
              <Link className="btn mt-3" href={"/dashboard/production?project="+s.projectId}>Projeyi aç →</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
