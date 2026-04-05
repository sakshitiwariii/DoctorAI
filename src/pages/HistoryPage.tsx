import { PageTransition } from "@/components/shared/PageTransition";
import { motion } from "framer-motion";
import { Search, Eye, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import apiService from "@/services/api";

type Session = {
  record_id: string;
  patient_name?: string;
  status: string;
  created_at: string;
};

const HistoryPage = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.history.get(user.user_id);
        setSessions(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch history");
        setSessions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const filtered = sessions.filter((s) => {
    const matchSearch = (s.patient_name || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || s.status.toLowerCase() === filter;
    return matchSearch && matchFilter;
  });

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Session History</h1>
          <p className="text-muted-foreground mt-1">View and manage past recordings</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all" />
          </div>
          <div className="flex gap-2">
            {(["all", "completed", "pending"] as const).map((f) => (
              <motion.button key={f} whileTap={{ scale: 0.95 }} onClick={() => setFilter(f)} className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? "gradient-primary text-primary-foreground shadow-sm" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </motion.button>
            ))}
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : error ? (
              <div className="p-6 text-center text-destructive">
                <p className="text-sm font-medium">{error}</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Patient</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Date</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length > 0 ? (
                    filtered.map((session, i) => (
                      <motion.tr key={session.record_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-border/30 last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-xs font-medium text-primary">
                                {(session.patient_name || "P").substring(0, 1).toUpperCase()}
                              </span>
                            </div>
                            <span className="text-sm font-medium text-foreground">{session.patient_name || "Unknown"}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-muted-foreground">{formatDate(session.created_at)}</td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                            session.status.toLowerCase() === "completed" 
                              ? "bg-success/10 text-success" 
                              : "bg-warning/10 text-warning"
                          }`}>
                            {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <motion.button 
                            whileHover={{ scale: 1.05 }} 
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate(`/summary?recordId=${session.record_id}`)}
                            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-muted-foreground">
                        {isLoading ? "Loading..." : "No sessions found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
          {!isLoading && !error && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground">Showing {filtered.length} of {sessions.length} sessions</p>
              <div className="flex gap-1">
                <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                <button className="px-3 py-1.5 rounded-lg text-sm font-medium gradient-primary text-primary-foreground">1</button>
                <button className="px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:bg-secondary transition-colors">2</button>
                <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default HistoryPage;