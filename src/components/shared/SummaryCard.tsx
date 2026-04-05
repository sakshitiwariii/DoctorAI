import { motion } from "framer-motion";
import { Copy, Maximize2, LucideIcon } from "lucide-react";
import { useState } from "react";

interface SummaryCardProps {
  title: string;
  content: string;
  icon: LucideIcon;
  index?: number;
}

export function SummaryCard({ title, content, icon: Icon, index = 0 }: SummaryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15, duration: 0.4 }}
      className="glass-card-hover rounded-xl overflow-hidden"
    >
      <div className="p-5 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Icon className="w-4 h-4 text-primary-foreground" />
            </div>
            <h3 className="font-semibold text-foreground">{title}</h3>
          </div>
          <div className="flex gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleCopy}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <Copy className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setExpanded(!expanded)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
        {copied && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-success mt-2"
          >
            Copied to clipboard!
          </motion.p>
        )}
      </div>
      <motion.div
        animate={{ height: expanded ? "auto" : "120px" }}
        className="p-5 overflow-hidden"
      >
        <p className="text-sm text-muted-foreground leading-relaxed">{content}</p>
      </motion.div>
    </motion.div>
  );
}