import React from "react";

interface MetricCardProps {
  id?: string;
  title: string;
  value: string | number;
  unit?: string;
  target?: string;
  score?: number; // 0-100 for color coding
  icon: React.ReactNode;
  subtitle?: string;
  badgeText?: string;
  badgeType?: "good" | "warning" | "danger" | "neutral";
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  unit,
  target,
  score,
  icon,
  subtitle,
  badgeText,
  badgeType = "neutral",
  onClick,
}) => {
  let badgeClasses = "bg-slate-800 text-slate-300 border-slate-700";
  if (badgeType === "good" || (score !== undefined && score >= 80)) {
    badgeClasses = "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  } else if (badgeType === "warning" || (score !== undefined && score >= 65)) {
    badgeClasses = "bg-amber-500/15 text-amber-300 border-amber-500/30";
  } else if (badgeType === "danger" || (score !== undefined && score < 65)) {
    badgeClasses = "bg-red-500/15 text-red-400 border-red-500/30";
  }

  return (
    <div
      id={id}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl bg-slate-800/50 border border-slate-700 p-4 transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/80 shadow-md ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-slate-400">
          <div className="p-1 rounded-lg bg-slate-900/60 text-indigo-400">{icon}</div>
          <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">{title}</span>
        </div>
        {badgeText && (
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${badgeClasses}`}>
            {badgeText}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
          {unit && <span className="text-sm font-semibold text-slate-400">{unit}</span>}
        </div>
        {score !== undefined ? (
          <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden mb-1">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                score >= 80 ? "bg-indigo-500" : score >= 65 ? "bg-emerald-500" : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            />
          </div>
        ) : (
          target && <span className="text-xs text-slate-500 font-medium">{target}</span>
        )}
      </div>

      {subtitle && <p className="mt-2 text-xs text-slate-400 leading-normal line-clamp-1">{subtitle}</p>}
    </div>
  );
};
