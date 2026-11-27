import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export interface InfraStatus {
  name: string;
  ok: boolean;
  detail: string;
}

export async function getInfraStatus(): Promise<InfraStatus[]> {
  const [database, redisStatus] = await Promise.all([
    db
      .$queryRaw`SELECT 1`
      .then(() => ({ name: "PostgreSQL", ok: true, detail: "Bağlantı sağlıklı" }))
      .catch((err: Error) => ({ name: "PostgreSQL", ok: false, detail: err.message })),
    redis
      .ping()
      .then(() => ({ name: "Redis", ok: true, detail: "Bağlantı sağlıklı" }))
      .catch((err: Error) => ({ name: "Redis", ok: false, detail: err.message })),
  ]);

  return [
    database,
    redisStatus,
    { name: "Nesne depolama", ok: false, detail: "Henüz yapılandırılmadı (Milestone 7)" },
    { name: "Render worker", ok: false, detail: "Henüz yapılandırılmadı (Milestone 7)" },
  ];
}
