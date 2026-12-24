// src/components/admin/StatCard.tsx
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: LucideIcon;
  onClick?: () => void;
}

export default function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  onClick,
}: StatCardProps) {
  const baseClass =
    "w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all";
  const interactiveClass = onClick
    ? "cursor-pointer hover:border-[#4c1ae4]/35 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c1ae4]"
    : "";

  const content = (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {label}
        </p>
        <p className="mt-2 text-2xl font-bold leading-tight text-[#0b1130] sm:text-3xl">
          {value}
        </p>
        {sub ? (
          <p className="mt-1.5 text-xs leading-snug text-slate-500">{sub}</p>
        ) : null}
      </div>
      {Icon ? (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4c1ae4]">
          <Icon className="h-5 w-5" />
        </span>
      ) : null}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} ${interactiveClass}`}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
