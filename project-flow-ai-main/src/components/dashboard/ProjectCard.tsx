import { motion } from "framer-motion";
import type { Project } from "@/lib/mock-data";
import { Calendar } from "lucide-react";

const healthColors: Record<string, string> = {
  A: "bg-health-a",
  B: "bg-health-b",
  C: "bg-health-c",
  D: "bg-health-d",
};

const healthTextColors: Record<string, string> = {
  A: "text-health-a",
  B: "text-health-b",
  C: "text-health-c",
  D: "text-health-d",
};

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const daysLeft = Math.ceil(
    (new Date(project.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const isUrgent = daysLeft <= 7 && daysLeft > 0;
  const isOverdue = daysLeft <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: "tween", ease: [0.25, 0.1, 0.25, 1], duration: 0.2 }}
      className="card-surface-hover p-5 cursor-pointer"
    >
      {/* Health bar */}
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${healthColors[project.health]}`} />

      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground truncate">{project.name}</h3>
          <span className="text-[11px] font-medium text-muted-foreground">{project.client}</span>
        </div>
        <span className={`text-xs font-bold mono-nums ${healthTextColors[project.health]}`}>
          {project.health}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[11px] text-muted-foreground">Progress</span>
          <span className="text-[11px] font-semibold mono-nums text-foreground">{project.progress}%</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${healthColors[project.health]}`}
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3 text-muted-foreground" />
          <span className={`text-[11px] font-medium mono-nums ${
            isOverdue ? "text-danger" : isUrgent ? "text-warning" : "text-muted-foreground"
          }`}>
            {isOverdue ? "Overdue" : `${daysLeft}d left`}
          </span>
        </div>

        {/* Team avatars */}
        <div className="flex -space-x-1.5">
          {project.team.slice(0, 3).map((member) => (
            <div
              key={member.id}
              className="w-6 h-6 rounded-full bg-muted border-2 border-card flex items-center justify-center text-[9px] font-semibold text-muted-foreground"
              title={member.name}
            >
              {member.avatar}
            </div>
          ))}
          {project.team.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-muted border-2 border-card flex items-center justify-center text-[9px] font-medium text-muted-foreground">
              +{project.team.length - 3}
            </div>
          )}
        </div>
      </div>

      {/* Owner */}
      <div className="mt-3 pt-3 border-t border-border flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">
          {project.owner.avatar}
        </div>
        <span className="text-[11px] text-muted-foreground">{project.owner.name}</span>
      </div>
    </motion.div>
  );
}
