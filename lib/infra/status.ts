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
      .catch(() => ({ name: "PostgreSQL", ok: false, detail: "Bağlantı kurulamadı" })),
    Promise.race([redis.ping(),new Promise((_,reject)=>setTimeout(reject,1800))])
      .then(() => ({ name: "Redis", ok: true, detail: "Bağlantı sağlıklı" }))
      .catch(() => ({ name: "Redis", ok: false, detail: "Bağlantı kurulamadı" })),
  ]);

  return [
    database,
    redisStatus,
    { name: "Nesne depolama", ok: false, detail: "Yerel medya klasörü kullanılıyor" },
    { name: "Render worker", ok: false, detail: "Canlı durum ölçülmüyor. İşleri render kuyruğundan izle." },
  ];
}
