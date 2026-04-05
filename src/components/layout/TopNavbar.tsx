import { motion } from "framer-motion";
import { Search, Bell, User, Menu } from "lucide-react";

export function TopNavbar({ setIsMobileOpen }: { setIsMobileOpen: (val: boolean) => void }) {
  return (
    <header className="h-16 border-b border-border bg-card/60 backdrop-blur-md flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-3 flex-1">
        <button 
          onClick={() => setIsMobileOpen(true)}
          className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative w-full max-w-[200px] sm:max-w-xs md:w-80 hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            placeholder="Search patients, records..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-secondary/60 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
          />
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full gradient-primary" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-3 pl-2 pr-2 md:pl-3 md:pr-4 py-1.5 rounded-lg hover:bg-secondary transition-colors"
        >
          <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="text-left hidden md:block">
            <p className="text-sm font-medium text-foreground">Dr. Smith</p>
            <p className="text-xs text-muted-foreground">Physician</p>
          </div>
        </motion.button>
      </div>
    </header>
  );
}