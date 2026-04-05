import { PageTransition } from "@/components/shared/PageTransition";
import { StatsCard } from "@/components/shared/StatsCard";
import { motion } from "framer-motion";
import { Mic, FileText, CheckCircle, Clock, ArrowRight, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

const recentSessions = [
  { patient: "John Doe", date: "Mar 25, 2026", status: "Verified", type: "General Checkup" },
  { patient: "Sarah Connor", date: "Mar 24, 2026", status: "Pending", type: "Follow-up" },
  { patient: "Mike Johnson", date: "Mar 24, 2026", status: "Verified", type: "Consultation" },
  { patient: "Emily Davis", date: "Mar 23, 2026", status: "Pending", type: "Initial Visit" },
];

const DashboardPage = () => {
  const navigate = useNavigate();

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, Dr. Smith</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Total Sessions" value="248" change="+12% this month" changeType="positive" icon={Mic} index={0} />
          <StatsCard title="Summaries Generated" value="1,024" change="+8% this month" changeType="positive" icon={FileText} index={1} />
          <StatsCard title="Verified" value="96%" change="+2% this month" changeType="positive" icon={CheckCircle} index={2} />
          <StatsCard title="Avg. Processing" value="45s" change="-5s from last week" changeType="positive" icon={Clock} index={3} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => navigate("/record")} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/25">
                <Mic className="w-4 h-4" /> New Recording
              </motion.button>
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => navigate("/history")} className="w-full bg-secondary text-secondary-foreground py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                <FileText className="w-4 h-4" /> View History
              </motion.button>
            </div>
            <div className="mt-6 pt-4 border-t border-border/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">This Week</span>
                <span className="text-sm font-medium text-success flex items-center gap-1"><TrendingUp className="w-3 h-3" /> +18%</span>
              </div>
              <div className="flex items-end gap-1 h-16">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.6 + i * 0.05, duration: 0.4 }} className="flex-1 gradient-primary rounded-t-sm opacity-80" />
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="lg:col-span-2 glass-card rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Recent Sessions</h3>
              <button onClick={() => navigate("/history")} className="text-sm text-primary hover:underline flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></button>
            </div>
            <div className="space-y-3">
              {recentSessions.map((session, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.1 }} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-medium text-primary">{session.patient.split(" ").map(n => n[0]).join("")}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{session.patient}</p>
                      <p className="text-xs text-muted-foreground">{session.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${session.status === "Verified" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>{session.status}</span>
                    <p className="text-xs text-muted-foreground mt-1">{session.date}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default DashboardPage;