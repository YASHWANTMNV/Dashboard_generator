import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Mail, Lock, ArrowRight, Github, Chrome, Loader2, AlertCircle, ShieldCheck, Smartphone } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { login, verifyOTP } from "../services/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [tfaCode, setTfaCode] = useState("");
    const [step, setStep] = useState<"login" | "2fa">("login");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const data = await login(email, password);
            if (data.otp_required) {
                if (data.otp) setGeneratedOtp(data.otp);
                setStep("2fa");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            await verifyOTP(email, tfaCode);
            navigate("/");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid OTP code");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        window.location.href = "https://accounts.google.com";
    };

    const handleGithubLogin = () => {
        window.location.href = "https://github.com/login";
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card max-w-md w-full p-8 md:p-10 relative overflow-hidden"
            >
                {/* Glow effect */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 blur-[50px] rounded-full -z-10" />

                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center shadow-xl mb-6">
                        {step === "login" ? <Sparkles className="text-white w-8 h-8" /> : <ShieldCheck className="text-white w-8 h-8" />}
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">
                        {step === "login" ? "Welcome Back" : "Security Verification"}
                    </h2>
                    <p className="text-gray-400 text-center text-sm">
                        {step === "login"
                            ? "Enter your credentials to access the Intelligence Workspace"
                            : "Enter the verification code sent to your email"}
                    </p>
                </div>

                {generatedOtp && step === "2fa" && (
                    <div className="mb-6 p-4 rounded-xl bg-primary-500/10 border border-primary-500/20 text-center">
                        <p className="text-xs text-primary-400 uppercase font-bold mb-1">Localhost OTP (Simulated)</p>
                        <p className="text-2xl font-mono font-bold text-white tracking-widest">{generatedOtp}</p>
                    </div>
                )}

                {step === "login" ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -combine-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-sm font-medium text-gray-300">Password</label>
                                <a href="#" className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Forgot password?</a>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -combine-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary py-4 flex items-center justify-center gap-2 group text-lg font-semibold"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOTP} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Verification Code</label>
                            <div className="relative group">
                                <Smartphone className="absolute left-4 top-1/2 -combine-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    pattern="\d{6}"
                                    value={tfaCode}
                                    onChange={(e) => setTfaCode(e.target.value.replace(/\D/g, ""))}
                                    placeholder="000 000"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all tracking-[0.5em] text-center text-xl font-mono"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary py-4 flex items-center justify-center gap-2 group text-lg font-semibold"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    Verify & Sign In
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep("login")}
                            className="w-full text-sm text-gray-500 hover:text-white transition-colors py-2"
                        >
                            Back to login
                        </button>
                    </form>
                )}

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

                {step === "login" && (
                    <div className="mt-8">
                        <div className="relative flex items-center justify-center mb-8">
                            <div className="border-t border-white/5 w-full"></div>
                            <span className="bg-[#030712] px-4 text-xs text-gray-500 uppercase tracking-widest absolute">Or continue with</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={handleGoogleLogin}
                                className="flex items-center justify-center gap-3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
                            >
                                <Chrome className="w-4 h-4" /> Google
                            </button>
                            <button
                                onClick={handleGithubLogin}
                                className="flex items-center justify-center gap-3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
                            >
                                <Github className="w-4 h-4" /> GitHub
                            </button>
                        </div>
                    </div>
                )}

                <p className="mt-10 text-center text-sm text-gray-500">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-primary-400 font-semibold hover:text-primary-300 transition-colors">Create account</Link>
                </p>
            </motion.div>
        </div>
    );
}

export default Login;
