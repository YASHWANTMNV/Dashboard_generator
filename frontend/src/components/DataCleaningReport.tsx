import { motion } from "framer-motion";
import {
    ShieldCheck,
    Rows,
    Trash2,
    Copy,
    Search,
    ArrowRight,
    Percent,
    Activity
} from "lucide-react";
import type { CleaningReport } from "../types/dashboard.types";

interface DataCleaningReportProps {
    report: CleaningReport;
}

function DataCleaningReport({ report }: DataCleaningReportProps) {
    const stats = [
        { label: "Data Quality Score", value: `${report.quality_score}%`, icon: <Activity className="w-5 h-5" />, color: "text-accent-green" },
        { label: "Rows Processed", value: report.initial_rows.toLocaleString(), icon: <Rows className="w-5 h-5" />, color: "text-blue-400" },
        { label: "Columns Processed", value: report.initial_cols.toLocaleString(), icon: <Activity className="w-5 h-5" />, color: "text-purple-400" },
        { label: "Duplicates Removed", value: report.duplicates_removed.toLocaleString(), icon: <Copy className="w-5 h-5" />, color: "text-orange-400" },
        { label: "Missing Values Cleaned", value: report.missing_values_before.toLocaleString(), icon: <Trash2 className="w-5 h-5" />, color: "text-red-400" },
    ];

    return (
        <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-accent-green" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-100">Data Cleaning Report</h2>
                        <p className="text-sm text-gray-500">Automated quality assurance and transformation</p>
                    </div>
                </div>
            </div>

            <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-4 rounded-2xl bg-white/[0.03] border border-white/5"
                        >
                            <div className={`mb-2 ${stat.color}`}>{stat.icon}</div>
                            <p className="text-2xl font-bold text-gray-100">{stat.value}</p>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="text-sm font-bold text-gray-500 w-24">ROW COUNT</div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-400">{report.initial_rows.toLocaleString()}</span>
                                <ArrowRight className="w-4 h-4 text-gray-600" />
                                <span className="text-accent-green font-bold">{report.final_rows.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="text-xs font-mono text-gray-600">
                            -{report.rows_removed.toLocaleString()} rows ({(report.rows_removed / report.initial_rows * 100).toFixed(1)}%)
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="text-sm font-bold text-gray-500 w-24">COLUMN COUNT</div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-400">{report.initial_cols.toLocaleString()}</span>
                                <ArrowRight className="w-4 h-4 text-gray-600" />
                                <span className="text-accent-green font-bold">{report.final_cols?.toLocaleString() || report.initial_cols.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="text-xs font-mono text-gray-600">
                            {report.initial_cols - (report.final_cols || report.initial_cols)} columns removed
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="text-sm font-bold text-gray-500 w-24">MISSING %</div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-400">{(report.missing_values_before / (report.initial_rows * report.initial_cols) * 100).toFixed(1)}%</span>
                                <ArrowRight className="w-4 h-4 text-gray-600" />
                                <span className="text-accent-green font-bold">{(report.missing_values_after / (report.final_rows * report.initial_cols) * 100).toFixed(1)}%</span>
                            </div>
                        </div>
                        <div className="text-xs font-mono text-gray-600">
                            Fixed {report.missing_values_before - report.missing_values_after} values
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DataCleaningReport;
