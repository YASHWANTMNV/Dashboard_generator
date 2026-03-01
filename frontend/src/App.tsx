import { Route, Routes, Navigate, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Settings from "./pages/Settings";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Github, Twitter, Linkedin, LogOut, User as UserIcon, Settings as SettingsIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { getMe, logout } from "./services/api";

function App() {
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    getMe().then(setUser);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/10 blur-[150px] rounded-full -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent-purple/10 blur-[150px] rounded-full -z-10" />

      {/* Navigation */}
      <nav className="nav-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Sparkles className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Insight<span className="text-primary-500">AI</span>
              </span>
            </Link>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
                <Link to="/" className="hover:text-white transition-colors">Platform</Link>
                <a href="#" className="hover:text-white transition-colors">Documentation</a>
                <a href="#" className="hover:text-white transition-colors">Security</a>
              </div>
              <div className="h-6 w-[1px] bg-white/10 hidden md:block" />

              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-200">
                    <div className="w-8 h-8 rounded-full bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                      <UserIcon className="w-4 h-4 text-primary-400" />
                    </div>
                    <span>{user.full_name}</span>
                  </div>
                  <Link
                    to="/settings"
                    className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-primary-400 transition-all"
                    title="Settings"
                  >
                    <SettingsIcon className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-red-400 transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="text-sm font-medium hover:text-primary-400 transition-colors">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/dashboard/:datasetId" element={<Dashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/20 backdrop-blur-sm py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="text-primary-500 w-6 h-6" />
                <span className="text-xl font-bold">InsightAI</span>
              </div>
              <p className="text-gray-500 max-w-sm mb-8">
                The next generation of automated data intelligence. Transforming raw datasets into production-ready insights in seconds.
              </p>
              <div className="flex gap-4">
                <a
                  href="https://github.com/YASHWANTMNV/Dashboard_generator.git"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 hover:text-primary-400 transition-all border border-white/5"
                  title="GitHub Repository"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 hover:text-primary-400 transition-all border border-white/5"
                  title="Twitter / X"
                >
                  <Twitter className="w-5 h-5" />
                </a>
                <a
                  href="https://linkedin.com/in/yashwant-mnv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 hover:text-primary-400 transition-all border border-white/5"
                  title="LinkedIn Profile"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-primary-400 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">AI Processing</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Data Security</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">API Access</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-primary-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Legal & Privacy</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-600">
            <p>© 2026 InsightAI Analytics. Built for the future of data.</p>
            <p>Hackathon Edition v1.0.4</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
