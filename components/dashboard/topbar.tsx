import Link from "next/link";
import { MobileMenu } from "./mobile-menu";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/auth/actions";

export function Topbar({ userLabel }: { userLabel: string }) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-surface gap-2 px-3 py-2 md:px-6 md:py-3">
      <MobileMenu /><Link href="/" className="hidden text-sm text-text-dim hover:text-accent md:block">Ana sayfa</Link>
      <div className="flex min-w-0 items-center gap-4">
        <span className="truncate text-sm text-text-dim">{userLabel}</span>
        <form className="shrink-0" action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-text-dim hover:bg-surface-2 hover:text-text"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış yap
          </button>
        </form>
      </div>
    </header>
  );
}
