import { motion } from "framer-motion";
import { ideas } from "@/lib/mock-data";
import { Plus, Zap, CheckCircle2, Clock, XCircle, Pause, ArrowRight } from "lucide-react";
import { useState } from "react";

const statusConfig = {
  in_pipeline: { label: "In Pipeline", icon: Zap, className: "bg-warning/10 text-warning" },
  pending_decision: { label: "Pending Decision", icon: Clock, className: "bg-info/10 text-info" },
  approved: { label: "Approved", icon: CheckCircle2, className: "bg-success/10 text-success" },
  shelved: { label: "Shelved", icon: Pause, className: "bg-muted text-muted-foreground" },
  rejected: { label: "Rejected", icon: XCircle, className: "bg-danger/10 text-danger" },
};

const aiPersonalities = [
  "The Critic",
  "The Analyst",
  "Risk Assessor",
  "The Optimist",
  "Devil's Advocate",
  "Customer Lens",
  "Company AI",
];

export default function IdeasPage() {
  const [selectedIdea, setSelectedIdea] = useState(ideas[0]);
  const selected = selectedIdea;

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Ideas Battlefield</h1>
          <p className="text-sm text-muted-foreground mt-0.5">AI-powered idea validation pipeline</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-primary-foreground bg-primary rounded-lg hover:opacity-90 transition-opacity">
          <Plus className="w-3.5 h-3.5" /> Submit Idea
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ideas list */}
        <div className="space-y-2">
          {ideas.map((idea, i) => {
            const status = statusConfig[idea.status];
            const StatusIcon = status.icon;
            return (
              <motion.button
                key={idea.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelectedIdea(idea)}
                className={`w-full text-left p-4 rounded-xl transition-all ${
                  selected.id === idea.id ? "bg-card shadow-card ring-1 ring-primary/20" : "hover:bg-card/60"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-[13px] font-semibold text-foreground leading-snug pr-2">{idea.title}</h3>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${status.className}`}>
                    <StatusIcon className="w-3 h-3 inline mr-0.5" />
                    {status.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span>{idea.submitter.name}</span>
                  <span>•</span>
                  <span>{idea.createdAt}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Pipeline & Detail */}
        <div className="lg:col-span-2">
          <div className="card-surface p-6">
            <h2 className="text-lg font-semibold text-foreground mb-1">{selected.title}</h2>
            <p className="text-[12px] text-muted-foreground mb-6">
              Submitted by {selected.submitter.name} on {selected.createdAt}
            </p>

            {/* Pipeline visualization */}
            <div className="mb-8">
              <h3 className="label-ui mb-4">AI Pipeline</h3>
              <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {aiPersonalities.map((name, i) => {
                  const isComplete = i < selected.currentStage;
                  const isCurrent = i === selected.currentStage;
                  return (
                    <div key={name} className="flex items-center">
                      <div className={`px-3 py-2 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all ${
                        isComplete ? "bg-success/10 text-success" :
                        isCurrent ? "bg-primary/10 text-primary ring-1 ring-primary/30" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {isCurrent && <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mr-1.5 animate-pulse-dot" />}
                        {name}
                      </div>
                      {i < aiPersonalities.length - 1 && (
                        <ArrowRight className={`w-3 h-3 mx-1 shrink-0 ${isComplete ? "text-success" : "text-muted-foreground/30"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Score */}
            {selected.alignmentScore !== undefined && (
              <div className="card-surface p-6 bg-muted/30 mb-6">
                <h3 className="label-ui mb-3">Strategic Alignment</h3>
                <div className="flex items-end gap-3">
                  <span className="text-5xl font-bold mono-nums text-foreground">{selected.alignmentScore}</span>
                  <span className="text-sm text-muted-foreground mb-2">/100</span>
                </div>
                <div className="h-2 bg-muted rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      selected.alignmentScore >= 70 ? "bg-success" :
                      selected.alignmentScore >= 40 ? "bg-warning" : "bg-danger"
                    }`}
                    style={{ width: `${selected.alignmentScore}%` }}
                  />
                </div>
              </div>
            )}

            {/* CEO Decision (mock) */}
            {selected.status === 'pending_decision' && (
              <div className="flex gap-2">
                <button className="flex-1 py-2.5 text-[13px] font-semibold rounded-lg bg-success text-success-foreground hover:opacity-90 transition-opacity">
                  ✅ Approve
                </button>
                <button className="flex-1 py-2.5 text-[13px] font-semibold rounded-lg bg-muted text-muted-foreground hover:bg-accent transition-colors">
                  ⏸️ Shelve
                </button>
                <button className="flex-1 py-2.5 text-[13px] font-semibold rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
                  ❌ Reject
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
