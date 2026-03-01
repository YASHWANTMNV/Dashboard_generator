export type KPIValue = {
  sum: number | null;
  mean: number | null;
  max: number | null;
  min: number | null;
};

export type KPIMap = Record<string, KPIValue>;

export type ChartType = "bar" | "line" | "scatter" | "histogram";

export interface ChartConfig {
  type: ChartType;
  title?: string;
  description?: string;
  x: string;
  y: string;
  data: Array<Record<string, unknown>>;
  meta?: {
    columns?: string[];
    [key: string]: any;
  };
}

export interface CleaningReport {
  initial_rows: number;
  initial_cols: number;
  final_rows: number;
  final_cols: number;
  rows_removed: number;
  missing_values_before: number;
  missing_values_after: number;
  duplicates_removed: number;
  quality_score: number;
}

export interface DashboardResponse {
  dataset_id: number;
  row_count: number;
  column_count: number;
  file_size_bytes: number;
  kpis: KPIMap;
  charts: {
    charts: ChartConfig[];
    detected_schema?: {
      numeric: Record<string, number>;
      categorical: Record<string, number>;
      datetime: Record<string, number>;
    };
  };
  report: CleaningReport | null;
  insights: string;
}
