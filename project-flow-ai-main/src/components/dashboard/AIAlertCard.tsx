import { motion } from "framer-motion";
import { AlertTriangle, AlertCircle, Info, ArrowRight } from "lucide-react";
import type { AIAlert } from "@/lib/mock-data";

const config = {
  critical: { icon: AlertCircle, border: "border-l-danger", bg: "bg-danger/5" },
  warning: { icon: AlertTriangle, border: "border-l-warning", bg: "bg-warning/5" },
  info: { icon: Info, border: "border-l-info", bg: "bg-info/5" },
};

export function AIAlertCard({ alert, index }: { alert: AIAlert; index: number }) {
  const { icon: Icon, border, bg } = config[alert.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, type: "tween", ease: [0.25, 0.1, 0.25, 1], duration: 0.25 }}
      className={`p-4 rounded-lg border-l-4 ${border} ${bg}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${
          alert.type === "critical" ? "text-danger" :
          alert.type === "warning" ? "text-warning" : "text-info"
        }`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-[13px] font-semibold text-foreground">{alert.title}</h4>
            <span className="text-[10px] text-muted-foreground mono-nums">{alert.timestamp}</span>
          </div>
          <p className="text-[12px] text-muted-foreground leading-relaxed">{alert.description}</p>
          {alert.action && (
            <button className="mt-2 text-[11px] font-semibold text-primary flex items-center gap-1 hover:gap-2 transition-all">
              {alert.action}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
