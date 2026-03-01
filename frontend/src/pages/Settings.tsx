import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Smartphone, ArrowRight, Loader2, AlertCircle, CheckCircle2, QrCode } from "lucide-react";
import { setup2FA, enable2FA, disable2FA, getMe } from "../services/api";

function Settings() {
    const [user, setUser] = useState<any>(null);
    const [step, setStep] = useState<"overview" | "setup">("overview");
    const [tfaData, setTfaData] = useState<{ secret: string, qr_code: string } | null>(null);
    const [verificationCode, setVerificationCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        getMe().then(setUser);
    }, []);

    const handleStartSetup = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await setup2FA();
            setTfaData(data);
            setStep("setup");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to start 2FA setup");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEnable2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await enable2FA(verificationCode);
            setSuccess("Two-factor authentication enabled successfully!");
            setStep("overview");
            const updatedUser = await getMe();
            setUser(updatedUser);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid verification code");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisable2FA = async () => {
        if (!window.confirm("Are you sure you want to disable 2FA? This will make your account less secure.")) return;

        setIsLoading(true);
        setError(null);
        try {
            await disable2FA();
            setSuccess("Two-factor authentication disabled.");
            const updatedUser = await getMe();
            setUser(updatedUser);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to disable 2FA");
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <header className="mb-12">
                <h1 className="text-4xl font-bold text-white mb-2">Account Settings</h1>
                <p className="text-gray-400">Manage your profile and security preferences</p>
            </header>

            <div className="space-y-8">
                {/* Security Section */}
                <section className="glass-card p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                            <Shield className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Security & Authenticity</h2>
                            <p className="text-sm text-gray-400 text-left">Keep your account secure with industry-standard protections</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
                        <div className="flex items-start gap-4">
                            <div className="mt-1">
                                <Smartphone className={`w-6 h-6 ${user.is_two_factor_enabled ? "text-primary-400" : "text-gray-500"}`} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Two-Factor Authentication (2FA)</h3>
                                <p className="text-sm text-gray-400 max-w-md text-left mt-1">
                                    Add an extra layer of security to your account by requiring more than just a password to log in.
                                </p>
                                {user.is_two_factor_enabled && (
                                    <div className="flex items-center gap-2 mt-3 text-primary-400 text-sm font-medium">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Currently Enabled
                                    </div>
                                )}
                            </div>
                        </div>

                        {user.is_two_factor_enabled ? (
                            <button
                                onClick={handleDisable2FA}
                                disabled={isLoading}
                                className="px-6 py-2.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-sm font-semibold"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Disable 2FA"}
                            </button>
                        ) : (
                            <button
                                onClick={handleStartSetup}
                                disabled={isLoading}
                                className="px-6 py-2.5 rounded-xl btn-primary text-sm font-bold"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enable 2FA"}
                            </button>
                        )}
                    </div>

                    {step === "setup" && tfaData && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-8 pt-8 border-t border-white/10"
                        >
                            <div className="grid md:grid-cols-2 gap-10">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm">1</span>
                                        <h4 className="font-semibold text-white">Scan QR Code</h4>
                                    </div>
                                    <p className="text-sm text-gray-400 text-left">
                                        Open your authenticator app (like Google Authenticator, Authy, or Microsoft Authenticator) and scan this QR code.
                                    </p>
                                    <div className="p-4 bg-white rounded-2xl w-fit mx-auto md:mx-0">
                                        <img src={`data:image/png;base64,${tfaData.qr_code}`} alt="QR Code" className="w-48 h-48" />
                                    </div>
                                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 mt-4">
                                        <p className="text-xs text-gray-500 uppercase font-bold mb-2">Secret Key</p>
                                        <code className="text-primary-400 break-all text-sm">{tfaData.secret}</code>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm">2</span>
                                        <h4 className="font-semibold text-white">Verify Code</h4>
                                    </div>
                                    <p className="text-sm text-gray-400 text-left">
                                        Enter the 6-digit verification code generated by your app.
                                    </p>
                                    <form onSubmit={handleEnable2FA} className="space-y-4">
                                        <input
                                            type="text"
                                            required
                                            maxLength={6}
                                            value={verificationCode}
                                            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                                            placeholder="000 000"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 text-center text-2xl font-mono tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                        <div className="flex gap-3">
                                            <button
                                                type="submit"
                                                disabled={isLoading || verificationCode.length !== 6}
                                                className="flex-1 btn-primary py-3 font-bold"
                                            >
                                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Verify & Enable"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setStep("overview")}
                                                className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all text-sm font-semibold"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {error && (
                        <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            {success}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default Settings;
