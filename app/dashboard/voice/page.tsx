import {requireUser} from "@/lib/auth/current-user";
import {AudioPlayer} from '@/components/dashboard/audio-player';
import Link from "next/link";
import { Mic } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { db } from "@/lib/db";

export default async function VoicePage() {
  const audioAssets = await db.audioAsset.findMany({
    where:{project:{userId:(await requireUser()).id}},
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return (
    <div>
      <PageHeader
        title="Ses Stüdyosu"
        description="ElevenLabs ile üretilen seslendirmeler ve kelime zamanlama verisi"
      />
      <Link className="mb-4 inline-block text-accent underline" href="/dashboard/production">Tüm projeler →</Link>
      {audioAssets.length === 0 ? (
        <EmptyState
          icon={Mic}
          title="Henüz bir seslendirme üretilmedi"
          description="ElevenLabs API anahtarınızı API Ayarları sayfasından ekleyin; onaylanmış bir senaryo olduğunda burada ses üretip dinleyebileceksiniz."
        />
      ) : (
        <ul className="space-y-3">
          {audioAssets.map((a) => (
            <li key={a.id} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm text-text">{a.text}</p>
              {a.filePath && <AudioPlayer id={a.id}/>}
              <p className="mt-2 text-xs text-text-dim">Ses: {a.voiceId} · {a.durationSec ?? "—"}s</p>
              <Link className="btn mt-3" href={"/dashboard/production?project="+a.projectId}>Projeyi aç →</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


