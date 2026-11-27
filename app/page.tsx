import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/current-user";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  const userCount = await db.user.count();
  if (userCount === 0) {
    redirect("/setup");
  }

  const user = await getCurrentUser();
  redirect(user ? "/dashboard/overview" : "/login");
}
