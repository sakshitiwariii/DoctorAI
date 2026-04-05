import { PageTransition } from "@/components/shared/PageTransition";
import { motion } from "framer-motion";
import { User, Bell, Shield } from "lucide-react";

const sections = [
  { title: "Profile", icon: User, fields: [{ label: "Full Name", value: "Dr. Jane Smith", type: "text" }, { label: "Email", value: "jane.smith@hospital.com", type: "email" }, { label: "Specialization", value: "General Physician", type: "text" }] },
  { title: "Notifications", icon: Bell, toggles: [{ label: "Email notifications", description: "Receive email when summaries are ready", enabled: true }, { label: "Push notifications", description: "Browser notifications for new sessions", enabled: false }, { label: "Weekly reports", description: "Summary of weekly activity", enabled: true }] },
  { title: "Privacy & Security", icon: Shield, toggles: [{ label: "Two-factor authentication", description: "Add extra security to your account", enabled: false }, { label: "Session timeout", description: "Auto-logout after 30 min of inactivity", enabled: true }] },
];

const SettingsPage = () => {
  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account preferences</p>
        </div>
        {sections.map((section, i) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center"><section.icon className="w-4 h-4 text-primary" /></div>
              <h3 className="font-semibold text-foreground">{section.title}</h3>
            </div>
            {section.fields && (
              <div className="space-y-4">
                {section.fields.map((field) => (
                  <div key={field.label}>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">{field.label}</label>
                    <input type={field.type} defaultValue={field.value} className="w-full px-4 py-2.5 rounded-lg bg-secondary/50 border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all" />
                  </div>
                ))}
              </div>
            )}
            {section.toggles && (
              <div className="space-y-4">
                {section.toggles.map((toggle) => (
                  <div key={toggle.label} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{toggle.label}</p>
                      <p className="text-xs text-muted-foreground">{toggle.description}</p>
                    </div>
                    <button className={`w-10 h-6 rounded-full transition-colors relative ${toggle.enabled ? "bg-primary" : "bg-muted"}`}>
                      <motion.div layout className="absolute top-1 w-4 h-4 rounded-full bg-card shadow-sm" style={{ left: toggle.enabled ? "calc(100% - 20px)" : "4px" }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="gradient-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium text-sm shadow-lg shadow-primary/25">Save Changes</motion.button>
      </div>
    </PageTransition>
  );
};

export default SettingsPage;