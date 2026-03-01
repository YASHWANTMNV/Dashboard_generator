import { useNavigate } from "react-router-dom";
import FileUpload from "../components/FileUpload";
import { motion } from "framer-motion";
import { BarChart2, Database, Zap, LineChart, PieChart, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: <Database className="w-6 h-6 text-blue-400" />,
    title: "Domain Agnostic",
    description: "Upload any CSV or Excel file. Our AI automatically detects schema and structures."
  },
  {
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
    title: "Instant Insights",
    description: "Get real-time cleaning reports, KPI generation, and trend analysis in seconds."
  },
  {
    icon: <BarChart2 className="w-6 h-6 text-green-400" />,
    title: "Smart Visuals",
    description: "Automatically selected charts based on data types for the best visualization."
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-purple-400" />,
    title: "Data Quality",
    description: "Automatic outlier detection, missing value handling, and quality scoring."
  }
];

function Home() {
  const navigate = useNavigate();

  const handleUploaded = (datasetId: number) => {
    navigate(`/dashboard/${datasetId}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <section className="text-center mb-20 relative">
        <div className="absolute top-0 left-1/2 -combine-x-1/2 w-96 h-96 bg-primary-500/10 blur-[120px] rounded-full -z-10" />
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6"
        >
          Transform Raw Data into <span className="gradient-text">Intelligence</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-400 max-w-2xl mx-auto mb-10"
        >
          The domain-agnostic dashboard generator. Upload any dataset and get production-ready analytics dashboard instantly.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-xl mx-auto"
        >
          <FileUpload onUploaded={handleUploaded} />
        </motion.div>
      </section>

      {/* Stats/Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="glass-card glass-card-hover p-6"
          >
            <div className="bg-white/5 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              {feature.icon}
            </div>
            <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Visual Teaser */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card overflow-hidden border-white/5"
      >
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-green-500/50" />
          </div>
          <div className="bg-white/5 px-4 py-1 rounded-md text-xs text-gray-500 font-mono flex-1 text-center">
            ai-dashboard-v1.0.analytics
          </div>
        </div>
        <div className="aspect-video bg-gradient-to-br from-gray-900 to-black p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex gap-4">
              <BarChart2 className="w-12 h-12 text-primary-500 animate-pulse" />
              <LineChart className="w-12 h-12 text-accent-green animate-pulse delay-75" />
              <PieChart className="w-12 h-12 text-accent-purple animate-pulse delay-150" />
            </div>
            <p className="text-gray-500 mt-4 animate-bounce">Interactive charts generated automatically</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Home;
