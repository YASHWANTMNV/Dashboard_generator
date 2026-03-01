import { motion } from "framer-motion";
import { Sparkles, TrendingUp, AlertCircle, BarChart, Info } from "lucide-react";

interface InsightPanelProps {
  insights: string;
}

function InsightPanel({ insights }: InsightPanelProps) {
  if (!insights) {
    return (
      <div className="glass-card p-6 text-gray-500 italic flex items-center gap-2">
        <Info className="w-4 h-4" />
        No AI insights available for this dataset.
      </div>
    );
  }

  // Split insights by sentence to create a list effect
  const insightList = insights.split('. ').filter(s => s.trim().length > 0);

  const getIcon = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes('anomaly') || t.includes('outlier')) return <AlertCircle className="w-5 h-5 text-red-400" />;
    if (t.includes('increasing') || t.includes('decreasing') || t.includes('trend')) return <TrendingUp className="w-5 h-5 text-accent-green" />;
    if (t.includes('distribution') || t.includes('mean')) return <BarChart className="w-5 h-5 text-primary-400" />;
    return <Sparkles className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-primary-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">AI Intelligence Core</h2>
            <p className="text-sm text-gray-500">Automated pattern recognition and analysis</p>
          </div>
        </div>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="px-3 py-1 rounded-full bg-accent-green/10 text-accent-green text-[10px] font-bold uppercase tracking-widest border border-accent-green/20"
        >
          Live Analysis
        </motion.div>
      </div>

      <div className="p-6 space-y-4">
        {insightList.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.05] transition-colors group"
          >
            <div className="mt-1 group-hover:scale-110 transition-transform">
              {getIcon(insight)}
            </div>
            <p className="text-gray-300 leading-relaxed text-sm md:text-base">
              {insight.trim()}{!insight.endsWith('.') && '.'}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default InsightPanel;
