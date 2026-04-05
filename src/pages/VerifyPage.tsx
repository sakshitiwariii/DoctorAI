import { PageTransition } from "@/components/shared/PageTransition";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, FileText, Stethoscope, Cpu, ShieldCheck, Edit3, XCircle, RefreshCw, Lock, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import apiService, { SummaryResponse } from "@/services/api";

const VerifyPage = () => {
  const [searchParams] = useSearchParams();
  const recordId = searchParams.get("recordId") || "";
  const navigate = useNavigate();
  const { user } = useAuth();

  const [confirmed, setConfirmed] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);

  const [summaries, setSummaries] = useState([
    { title: "General Summary", outline: "general", icon: FileText, content: "" },
    { title: "Clinical Summary", outline: "clinical", icon: Stethoscope, content: "" },
    { title: "Technical Summary", outline: "technical", icon: Cpu, content: "" },
  ]);

  useEffect(() => {
    const fetchSummary = async () => {
      if (!recordId) {
        setError("No record ID provided");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.summary.get(recordId);
        setSummary(data);
        setSummaries([
          { title: "General Summary", outline: "general", icon: FileText, content: data.patient_summary || "" },
          { title: "Clinical Summary", outline: "clinical", icon: Stethoscope, content: data.clinical_summary || "" },
          { title: "Technical Summary", outline: "technical", icon: Cpu, content: data.technical_summary || "" },
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch summary");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, [recordId]);

  const handleAuthorize = async () => {
    if (!pin || pin.length < 4) return;

    try {
      setIsVerifying(true);
      setPinError(false);

      // First verify the PIN
      await apiService.verification.verify(pin);

      // Then authorize the summary
      if (user && recordId) {
        await apiService.verification.authorize({
          record_id: recordId,
          doctor_id: user.user_id,
          doctor_email: user.email,
        });
        setAuthorized(true);
      }
    } catch (err) {
      setPinError(true);
    } finally {
      setIsVerifying(false);
    }
  };

  const updateSummary = (index: number, newContent: string) => {
    const newSummaries = [...summaries];
    newSummaries[index].content = newContent;
    setSummaries(newSummaries);
  };

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-foreground">Verify & Authorize</h1>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${authorized ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
              }`}>
              {authorized ? <Lock className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
              {authorized ? "Verified / Authorized" : "Pending Verification"}
            </span>
          </div>
          <p className="text-muted-foreground">Review and confirm the generated summaries</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-4 flex items-start gap-3 border border-destructive/30 bg-destructive/5"
          >
            <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-destructive">{error}</p>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {!authorized ? (
              <motion.div key="form" exit={{ opacity: 0, scale: 0.95 }} className="space-y-4">
                <div className="flex justify-end mb-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-sm font-medium text-primary hover:underline flex items-center gap-1.5"
                  >
                    <Edit3 className="w-4 h-4" />
                    {isEditing ? "Done Editing" : "Edit Summary"}
                  </button>
                </div>

                {summaries.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                        <s.icon className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <h3 className="font-semibold text-foreground text-sm">{s.title}</h3>
                    </div>
                    {isEditing ? (
                      <textarea
                        value={s.content}
                        onChange={(e) => updateSummary(i, e.target.value)}
                        className="w-full h-24 p-3 rounded-lg bg-secondary/50 border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{s.content || "No content available"}</p>
                    )}
                  </motion.div>
                ))}

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-xl p-5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input disabled={isEditing} type="checkbox" checked={confirmed && !isEditing} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 rounded border-border w-4 h-4 text-primary focus:ring-primary disabled:opacity-50" />
                    <div>
                      <p className="text-sm font-medium text-foreground">I confirm the summary is accurate</p>
                      <p className="text-xs text-muted-foreground mt-1">By checking this box, you verify that the AI-generated summaries accurately reflect the recorded consultation.</p>
                    </div>
                  </label>
                </motion.div>

                <AnimatePresence>
                  {confirmed && !isEditing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="glass-card rounded-xl p-5 mt-4">
                        <h3 className="text-sm font-medium text-foreground mb-3">Enter 4-Digit Doctor PIN</h3>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="password"
                            maxLength={4}
                            value={pin}
                            onChange={(e) => {
                              setPin(e.target.value.replace(/\D/g, ''));
                              setPinError(false);
                            }}
                            placeholder="••••"
                            disabled={isVerifying}
                            className={`w-full sm:w-32 px-4 py-3 text-center text-xl tracking-widest rounded-lg bg-secondary/60 border ${pinError ? 'border-destructive focus:ring-destructive/20' : 'border-border/50 focus:ring-primary/20'} text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                          />
                          <button
                            disabled={pin.length < 4 || isVerifying}
                            onClick={handleAuthorize}
                            className={`flex-1 py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${pin.length === 4 && !isVerifying
                                ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40"
                                : "bg-muted text-muted-foreground cursor-not-allowed"
                              }`}
                          >
                            {isVerifying ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <ShieldCheck className="w-4 h-4" />
                                Authorize Summary
                              </>
                            )}
                          </button>
                        </div>

                        <AnimatePresence>
                          {pinError && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="mt-3 flex items-center justify-between p-3 rounded-lg bg-destructive/10 border border-destructive/20"
                            >
                              <div className="flex items-center gap-2 text-destructive">
                                <XCircle className="w-4 h-4" />
                                <span className="text-sm font-medium">Incorrect PIN. Please try again.</span>
                              </div>
                              <button
                                onClick={() => { setPin(""); setPinError(false); }}
                                className="text-xs font-medium px-2 py-1 rounded bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors"
                              >
                                Retry
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle className="w-8 h-8 text-success" />
                </motion.div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Authorization Complete</h2>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">The clinical summaries have been verified and authorized. A PDF report has been generated and sent to your email.</p>
                <button
                  onClick={() => navigate("/history")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-primary text-primary-foreground font-medium shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                >
                  Back to History
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </PageTransition>
  );
};

export default VerifyPage;