import { redirect } from "next/navigation";
import { Projects } from "@/components/dashboard/projects";
import { requireUser } from "@/lib/auth/current-user";
import { db } from "@/lib/db";
import { projectFields } from "@/lib/queries/projects";

export default async function Editor({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project } = await searchParams;
  if (project) redirect("/dashboard/production?project=" + encodeURIComponent(project));

  const { id: userId } = await requireUser();
  const rows = await db.project.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, select: projectFields });
  return <Projects all rows={rows} heading="Düzenlenecek projeyi seç" />;
}
