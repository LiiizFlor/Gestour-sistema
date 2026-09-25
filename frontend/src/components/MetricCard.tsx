import type { LucideIcon } from "lucide-react";

type MetricTone = "neutral" | "emerald" | "gray" | "amber";

const toneClassNames: Record<MetricTone, string> = {
  neutral: "bg-gray-50 text-gray-500",
  emerald: "bg-emerald-50 text-emerald-600",
  gray: "bg-gray-100 text-gray-500",
  amber: "bg-amber-50 text-amber-600",
};

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: MetricTone;
}

export function MetricCard({ label, value, icon: Icon, tone = "neutral" }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <span
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${toneClassNames[tone]}`}
        >
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
