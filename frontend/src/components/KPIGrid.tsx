import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Maximize2, Minimize2, Hash } from "lucide-react";
import type { KPIMap } from "../types/dashboard.types";

interface KPIGridProps {
  kpis: KPIMap;
}

function formatNumber(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "—";
  if (Math.abs(value) >= 1000000) return (value / 1000000).toFixed(1) + "M";
  if (Math.abs(value) >= 1000) return (value / 1000).toFixed(1) + "K";
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function KPIGrid({ kpis }: KPIGridProps) {
  const entries = Object.entries(kpis ?? {});

  if (entries.length === 0) {
    return (
      <div className="glass-card p-8 text-center text-gray-500 italic">
        No numeric KPIs detected in the dataset.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {entries.map(([column, values], index) => (
        <motion.div
          key={column}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="glass-card p-5 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary-500/5 -combine-x-1/2 -combine-y-1/2 rounded-full blur-3xl group-hover:bg-primary-500/10 transition-colors" />

          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider truncate max-w-[80%]" title={column}>
              {column}
            </span>
            <div className="p-1.5 rounded-lg bg-white/5 text-gray-400 group-hover:text-primary-400 transition-colors">
              <Hash className="w-4 h-4" />
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-3xl font-bold text-gray-100 mb-1">
              {formatNumber(values.mean)}
            </h3>
            <p className="text-xs text-gray-500 font-medium">AVERAGE VALUE</p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 grid grid-cols-2 gap-2">
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter mb-1">Total Sum</p>
              <p className="text-sm font-semibold text-primary-400">
                {formatNumber(values.sum)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter mb-1">Range</p>
              <div className="flex items-center gap-1 text-sm font-semibold text-gray-300">
                <span className="text-blue-400">{formatNumber(values.min)}</span>
                <span className="text-gray-600">→</span>
                <span className="text-green-400">{formatNumber(values.max)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default KPIGrid;
