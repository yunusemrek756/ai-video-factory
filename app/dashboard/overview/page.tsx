
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Film,
  FolderOpen,
  History,
  Layers,
} from "lucide-react";
import { StudioComposer } from "@/components/dashboard/studio-composer";
import { Projects } from "@/components/dashboard/projects";
import { Badge } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/current-user";
import { db } from "@/lib/db";
import { ACTIVE_PROJECT_STATUSES } from "@/lib/queries/overview";
import { projectFields } from "@/lib/queries/projects";

const providers = [
  ["YOUTUBE", "YouTube"],
  ["OPENROUTER", "OpenRouter"],
  ["ELEVENLABS", "ElevenLabs"],
  ["WEB_SEARCH", "Brave Search"],
] as const;

export default async function Overview() {
  const { id: userId } = await requireUser();
  const [rows, videos, active, jobs, configurations, logs, models] = await Promise.all([
    db.project.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: projectFields,
    }),
    db.generatedVideo.count({ where: { project: { userId } } }),
    db.project.count({ where: { userId, status: { in: ACTIVE_PROJECT_STATUSES } } }),
    db.renderJob.groupBy({ by: ["status"], where: { project: { userId } }, _count: true }),
    db.providerConfiguration.findMany({
      select: { provider: true, isActive: true, lastTestStatus: true, lastTestedAt: true },
    }),
    db.activityLog.findMany({
      where: { OR: [{ userId }, { project: { userId } }] },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, message: true, createdAt: true, projectId: true },
    }),
    db.modelConfiguration.findMany({
      where: { agentRole: { in: ["EDITORIAL", "TREND"] } },
      select: { agentRole: true, modelId: true },
    }),
  ]);

  const count = (status: string) => jobs.find((job) => job.status === status)?._count ?? 0;
  const done = count("COMPLETED");
  const failed = count("FAILED");
  const running = count("RUNNING");
  const queued = count("QUEUED");
  const total = done + failed;
  const metrics = [
    { icon: Film, title: "Üretilen video", value: videos, href: "/dashboard/library", note: "Tüm zamanlar" },
    { icon: FolderOpen, title: "Aktif proje", value: active, href: "/dashboard/production", note: "Üretim ve onayda" },
    { icon: Layers, title: "Render kuyruğu", value: queued + running, href: "/dashboard/renders", note: `${running} çalışan · ${queued} bekleyen` },
    {
      icon: ChartNoAxesCombined,
      title: "Başarı oranı",
      value: total ? (done / total).toLocaleString("tr", { style: "percent", maximumFractionDigits: 1 }) : "—",
      href: "/dashboard/analytics",
      note: total ? `${done} başarılı · ${failed} hatalı` : "Sonuçlanan iş yok",
    },
  ];

  return (
    <div className="overview stack">
      <StudioComposer model={models.find((item) => item.agentRole === "EDITORIAL")?.modelId ?? models.find((item) => item.agentRole === "TREND")?.modelId ?? null} />
      <details className="production-overview">
        <summary>Üretim özeti</summary>
        <div className="stack">
          <section className="metrics" aria-label="Üretim özeti">
            {metrics.map(({ icon: Icon, title, value, href, note }) => (
              <Link key={title} className="box metric" href={href}>
                <span className="metric-top">
                  <span className="metric-icon"><Icon /></span>
                  <ArrowUpRight className="metric-arrow" />
                </span>
                <span className="metric-label">{title}</span>
                <strong>{value}</strong>
                <small>{note}</small>
              </Link>
            ))}
          </section>

          <div className="overview-columns">
            <div className="stack">
              <Projects rows={rows} />
              <section className="box" aria-labelledby="activity-heading">
                <div className="overview-section-heading line">
                  <h2 id="activity-heading">Son işlemler</h2>
                  <Link className="link" href="/dashboard/logs">Tümünü gör <ArrowRight /></Link>
                </div>
                {logs.length === 0 && <p className="row sub">Henüz işlem yok.</p>}
                {logs.map((log) => (
                  <Link
                    className="row"
                    key={log.id}
                    href={log.projectId ? `/dashboard/production?project=${log.projectId}` : "/dashboard/logs"}
                  >
                    <History className="tint" />
                    <div>
                      <span className="two">{log.message}</span>
                      <small>{log.createdAt.toLocaleString("tr")}</small>
                    </div>
                  </Link>
                ))}
              </section>
            </div>

            <section className="box overview-system" aria-labelledby="system-heading">
              <div className="overview-section-heading line">
                <h2 id="system-heading">Sistem durumu</h2>
                <Activity className="tint" />
              </div>
              <p className="sub">Son bağlantı testleri</p>
              {providers.map(([key, label]) => {
                const provider = configurations.find((item) => item.provider === key);
                return (
                  <Link className="row" key={key} href={`/dashboard/settings#${key}`}>
                    <div className="grow">
                      {label}
                      {provider?.lastTestedAt && <small>{provider.lastTestedAt.toLocaleString("tr")}</small>}
                    </div>
                    <Badge value={provider?.isActive ? provider.lastTestStatus : "OFF"} />
                  </Link>
                );
              })}
            </section>
          </div>
        </div>
      </details>
    </div>
  );
}
