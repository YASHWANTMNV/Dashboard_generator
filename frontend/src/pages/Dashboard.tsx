import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchDashboard } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  ArrowLeft,
  Download,
  LayoutDashboard,
  RefreshCw,
  ChevronRight,
  FileJson,
  Plus
} from "lucide-react";
import KPIGrid from "../components/KPIGrid";
import ChartRenderer from "../components/ChartRenderer";
import InsightPanel from "../components/InsightPanel";
import DataCleaningReport from "../components/DataCleaningReport";
import type { DashboardResponse, ChartConfig } from "../types/dashboard.types";

function Dashboard() {
  const { datasetId } = useParams<{ datasetId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = async () => {
    if (!dashboardRef.current) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#030712" // Match your background color
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(`insight-ai-report-${datasetId}.pdf`);
    } catch (err) {
      console.error("PDF Export failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (!datasetId) return;

    setIsLoading(true);
    setError(null);
    fetchDashboard(datasetId)
      .then((response) => {
        setData(response);
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : "Failed to load dashboard.";
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, [datasetId]);

  const charts: ChartConfig[] = useMemo(() => data?.charts?.charts ?? [], [data]);

  if (!datasetId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="glass-card p-10 flex flex-col items-center">
          <LayoutDashboard className="w-16 h-16 text-gray-700 mb-4" />
          <p className="text-gray-400">No dataset selected.</p>
          <button onClick={() => navigate("/")} className="btn-primary mt-6">Return Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <span>Datasets</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-primary-400 font-mono">#{datasetId}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">AI Analytics <span className="text-primary-500">Workspace</span></h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportPDF}
            disabled={isExporting || isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExporting ? "Generating..." : "Export PDF"}
          </button>
          <button
            onClick={() => navigate("/")}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Dataset
          </button>
        </div>
      </header>

      {/* Dataset Quick Stats */}
      {data && (
        <div className="flex flex-wrap gap-4 mb-10 ml-1">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Rows</span>
            <span className="text-sm font-mono text-primary-400">{data.row_count.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Columns</span>
            <span className="text-sm font-mono text-primary-400">{data.column_count.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Size</span>
            <span className="text-sm font-mono text-primary-400">
              {formatBytes(data.file_size_bytes)}
            </span>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-[50vh]"
          >
            <div className="relative">
              <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
              <div className="absolute top-1/2 left-1/2 -combine-x-1/2 -combine-y-1/2">
                <RefreshCw className="w-6 h-6 text-primary-500 animate-pulse" />
              </div>
            </div>
            <p className="mt-6 text-gray-400 font-medium animate-pulse">Orchestrating AI Insights...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            key="error"
            className="glass-card p-10 border-red-500/20 bg-red-500/5 text-center"
          >
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-red-400 mb-2">Analysis Failed</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary">Try Again</button>
          </motion.div>
        ) : data && (
          <motion.div
            key="content"
            ref={dashboardRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-4 bg-[#030712] rounded-3xl"
          >
            {/* 1. Quality & Report */}
            {data.report && <DataCleaningReport report={data.report} />}

            {/* 2. KPIs Section */}
            <section>
              <div className="flex items-center gap-2 mb-6 ml-1">
                <div className="w-1 h-6 bg-primary-500 rounded-full" />
                <h2 className="text-xl font-bold">Key Performance Indicators</h2>
              </div>
              <KPIGrid kpis={data.kpis} />
            </section>

            {/* 3. Main Dashboard Body */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Visualization Grid */}
              <div className="lg:col-span-2 space-y-8">
                <section>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent-green rounded-full" />
                      <h2 className="text-xl font-bold">Data Visualizations</h2>
                    </div>
                    <div className="text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                      {charts.length} Auto-generated Charts
                    </div>
                  </div>

                  {charts.length === 0 ? (
                    <div className="glass-card p-12 text-center text-gray-500 italic">
                      No visualization pairs could be determined from the dataset.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {charts.map((chart, index) => (
                        <motion.div
                          key={`${chart.type}-${index}`}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="glass-card overflow-hidden group"
                        >
                          <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold text-gray-200 uppercase tracking-widest truncate max-w-[200px]">
                                {chart.title || `${chart.y} by ${chart.x}`}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                {data?.charts?.detected_schema && chart.meta?.columns && (
                                  <div className="px-2 py-0.5 rounded bg-white/5 text-gray-500 text-[9px] font-mono border border-white/5 flex gap-1.5">
                                    {chart.meta.columns.map((col: string, i: number) => (
                                      <span key={i}>
                                        {formatBytes(lookupRawBytes(col, data.charts.detected_schema))}
                                        {i < (chart.meta?.columns?.length || 0) - 1 ? "," : ""}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <div className="px-2 py-0.5 rounded bg-primary-500/10 text-primary-400 text-[10px] font-bold uppercase shrink-0">
                                  {chart.type}
                                </div>
                              </div>
                            </div>
                            {chart.description && (
                              <p className="text-[10px] text-gray-500 line-clamp-1 italic">
                                {chart.description}
                              </p>
                            )}
                          </div>
                          <div className="p-4">
                            <ChartRenderer chart={chart} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right: Insights & Metadata */}
              <aside className="space-y-8">
                <InsightPanel insights={data.insights} />

                <div className="glass-card p-6">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <FileJson className="w-4 h-4" /> Dataset Schema
                  </h3>
                  <div className="space-y-4">
                    {data.charts.detected_schema ? (
                      <>
                        {Object.entries(data.charts.detected_schema.numeric).map(([col, size], i) => (
                          <div key={`num-${i}`} className="flex items-center justify-between text-sm">
                            <div className="flex flex-col">
                              <span className="text-gray-200 truncate max-w-[150px] font-medium">{col}</span>
                              <span className="text-[10px] text-gray-500 font-mono">{formatBytes(size)}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase">Numeric</span>
                          </div>
                        ))}
                        {Object.entries(data.charts.detected_schema.categorical).map(([col, size], i) => (
                          <div key={`cat-${i}`} className="flex items-center justify-between text-sm">
                            <div className="flex flex-col">
                              <span className="text-gray-200 truncate max-w-[150px] font-medium">{col}</span>
                              <span className="text-[10px] text-gray-500 font-mono">{formatBytes(size)}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase">Category</span>
                          </div>
                        ))}
                        {Object.entries(data.charts.detected_schema.datetime).map(([col, size], i) => (
                          <div key={`dt-${i}`} className="flex items-center justify-between text-sm">
                            <div className="flex flex-col">
                              <span className="text-gray-200 truncate max-w-[150px] font-medium">{col}</span>
                              <span className="text-[10px] text-gray-500 font-mono">{formatBytes(size)}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 text-[10px] font-bold uppercase">Datetime</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      Object.keys(data.kpis).map((col, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-gray-400 truncate max-w-[150px]">{col}</span>
                          <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase">Numeric</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helpers ---

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const lookupRawBytes = (colName: string, schema: any) => {
  const size = (schema.numeric[colName] || schema.categorical[colName] || schema.datetime[colName] || 0) as number;
  return size;
};

export default Dashboard;
