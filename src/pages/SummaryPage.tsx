import { PageTransition } from "@/components/shared/PageTransition";
import { motion } from "framer-motion";
import { FileText, Stethoscope, Cpu, ArrowRight, Lock, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import apiService, { SummaryResponse } from "@/services/api";

type SummaryTab = "general" | "clinical" | "technical";

const tabs: { key: SummaryTab; label: string; icon: typeof FileText }[] = [
  { key: "general", label: "General Summary", icon: FileText },
  { key: "clinical", label: "Clinical Summary", icon: Stethoscope },
  { key: "technical", label: "Technical Summary", icon: Cpu },
];

const SummaryPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const recordId = searchParams.get("recordId") || "";

  const [activeTab, setActiveTab] = useState<SummaryTab>("general");
  const [userPlan] = useState<"Free" | "Pro">("Free");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);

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
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch summary");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSummary();
  }, [recordId]);

  const summaryContent: Record<SummaryTab, { title: string; content: string }> = {
    general: {
      title: "General Summary",
      content: summary?.patient_summary || "No summary available",
    },
    clinical: {
      title: "Clinical Summary",
      content: summary?.clinical_summary || "No summary available",
    },
    technical: {
      title: "Technical Summary",
      content: summary?.technical_summary || "No summary available",
    },
  };

  const currentSummary = summaryContent[activeTab];
  const ActiveIcon = tabs.find((t) => t.key === activeTab)!.icon;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const structuredLists = [
    { label: "Symptoms", items: summary?.symptoms },
    { label: "Medications", items: summary?.medications },
    { label: "Advice", items: summary?.advice },
  ].filter(({ items }) => Array.isArray(items) && items.length > 0);

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Session Summary</h1>
            <p className="text-muted-foreground mt-1">AI-generated clinical summaries</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/verify")}
            className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 shadow-lg shadow-primary/25"
          >
            Verify &amp; Authorize
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Patient Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-xl p-5"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: "Patient",
                value: isLoading ? "Loading…" : summary?.patient_name || "Unknown",
              },
              {
                label: "Date",
                value: isLoading ? "—" : formatDate(summary?.created_at),
              },
              {
                label: "Status",
                value: isLoading ? "—" : summary?.status ? summary.status.charAt(0).toUpperCase() + summary.status.slice(1) : "—",
              },
              {
                label: "Record ID",
                value: recordId ? `${recordId.slice(0, 8)}…` : "—",
              },
            ].map((item, i) => (
              <div key={i}>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-sm font-medium text-foreground mt-0.5 truncate">{item.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <motion.button
                key={tab.key}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {userPlan === "Free" && tab.key !== "general" && (
                  <Lock className="w-3 h-3 ml-1 text-muted-foreground opacity-50" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          {/* Summary Title Card */}
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                <ActiveIcon className="w-4 h-4 text-primary-foreground" />
              </div>
              <h2 className="text-lg font-bold text-foreground">{currentSummary.title}</h2>
            </div>
          </div>

          {/* Content area */}
          <div className="relative">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : error ? (
              <div className="glass-card rounded-xl p-6 text-center">
                <p className="text-sm font-medium text-destructive">{error}</p>
              </div>
            ) : userPlan === "Free" && activeTab !== "general" ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[3px] rounded-xl border border-border/50">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card rounded-2xl p-8 text-center max-w-sm shadow-xl m-4"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">Premium Feature</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Upgrade your plan to view full Clinical &amp; Technical summaries.
                  </p>
                  <button
                    onClick={() => navigate("/subscription")}
                    className="w-full gradient-primary text-primary-foreground py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    Upgrade Plan
                  </button>
                </motion.div>
              </div>
            ) : null}

            <div
              className={`space-y-4 ${
                userPlan === "Free" && activeTab !== "general"
                  ? "filter blur-md select-none pointer-events-none opacity-50"
                  : ""
              }`}
            >
              {/* Main summary text */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="glass-card rounded-xl p-6"
              >
                <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {currentSummary.content}
                </p>
              </motion.div>

              {/* Structured lists – general tab only */}
              {activeTab === "general" && !isLoading && structuredLists.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {structuredLists.map(({ label, items }) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card rounded-xl p-5"
                    >
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                        {label}
                      </p>
                      <ul className="space-y-1.5">
                        {items!.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-sm text-foreground"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default SummaryPage;