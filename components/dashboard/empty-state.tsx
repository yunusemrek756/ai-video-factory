import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
      <Icon className="h-8 w-8 text-text-dim" />
      <p className="mt-4 text-sm font-medium text-text">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-text-dim">{description}</p>
    </div>
  );
}
