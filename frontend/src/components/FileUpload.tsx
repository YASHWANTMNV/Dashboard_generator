import { useState, useRef, ChangeEvent } from "react";
import { uploadDataset } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Zap } from "lucide-react";

interface FileUploadProps {
  onUploaded: (datasetId: number) => void;
}

function FileUpload({ onUploaded }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select a valid CSV or Excel file.");
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const datasetId = await uploadDataset(file);
      onUploaded(datasetId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full">
      <div
        onClick={() => fileInputRef.current?.click()}
        className={`relative group cursor-pointer border-2 border-dashed rounded-3xl p-10 transition-all duration-300 flex flex-col items-center justify-center gap-4
          ${file ? 'border-primary-500/50 bg-primary-500/5' : 'border-white/10 hover:border-primary-500/30 hover:bg-white/5'}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleFileChange}
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8 text-primary-500" />
              </div>
              <p className="text-lg font-medium text-gray-200">Drop your dataset here</p>
              <p className="text-sm text-gray-500 mt-1">Supports CSV, XLSX up to 50MB</p>
            </motion.div>
          ) : (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-accent-green/10 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-accent-green" />
              </div>
              <p className="text-lg font-medium text-gray-200 truncate max-w-[200px]">{file.name}</p>
              <p className="text-sm text-accent-green mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Ready to process
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6"
          >
            <button
              onClick={handleSubmit}
              disabled={isUploading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-lg"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Generating Intelligence...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-current" />
                  Generate AI Dashboard
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4" />
          {error}
        </motion.div>
      )}
    </div>
  );
}

export default FileUpload;
