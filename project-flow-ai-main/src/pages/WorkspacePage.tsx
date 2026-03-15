import { motion } from "framer-motion";
import { tasks, users } from "@/lib/mock-data";
import { Clock, Play, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { useState } from "react";

const currentUser = users[2]; // Marcus Johnson

const priorityConfig = {
  urgent: { label: "Urgent", className: "bg-danger/10 text-danger" },
  high: { label: "High", className: "bg-warning/10 text-warning" },
  medium: { label: "Medium", className: "bg-info/10 text-info" },
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
};

const statusIcons = {
  todo: Circle,
  in_progress: Play,
  review: AlertCircle,
  done: CheckCircle2,
};

export default function WorkspacePage() {
  const [filter, setFilter] = useState<'all' | 'todo' | 'in_progress' | 'review'>('all');
  const myTasks = tasks.filter(t => t.assignee.id === currentUser.id || filter === 'all' ? true : false);
  const filteredTasks = filter === 'all' ? myTasks : myTasks.filter(t => t.status === filter);

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome back, {currentUser.name}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Here's what needs your attention today.</p>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "In Progress", value: tasks.filter(t => t.status === 'in_progress').length, icon: Play },
          { label: "Due This Week", value: 4, icon: Clock },
          { label: "Completed", value: tasks.filter(t => t.status === 'done').length, icon: CheckCircle2 },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card-surface p-4">
            <p className="label-ui mb-1">{stat.label}</p>
            <p className="value-display">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 bg-muted rounded-lg p-1 w-fit">
        {(['all', 'todo', 'in_progress', 'review'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors capitalize ${
              filter === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === 'all' ? 'All Tasks' : tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {filteredTasks.map((task, i) => {
          const StatusIcon = statusIcons[task.status];
          const priority = priorityConfig[task.priority];
          const daysLeft = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card-surface-hover p-4 flex items-center gap-4"
            >
              <StatusIcon className={`w-4 h-4 shrink-0 ${
                task.status === 'done' ? 'text-success' :
                task.status === 'in_progress' ? 'text-primary' :
                'text-muted-foreground'
              }`} />
              <div className="flex-1 min-w-0">
                <h3 className="text-[13px] font-semibold text-foreground truncate">{task.title}</h3>
                <span className="text-[11px] text-muted-foreground">{task.projectName}</span>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${priority.className}`}>
                {priority.label}
              </span>
              <span className={`text-[11px] mono-nums font-medium ${
                daysLeft <= 1 ? 'text-danger' : daysLeft <= 3 ? 'text-warning' : 'text-muted-foreground'
              }`}>
                {daysLeft <= 0 ? 'Overdue' : `${daysLeft}d`}
              </span>
              <span className="text-[11px] mono-nums text-muted-foreground w-16 text-right">
                {task.actualHours}/{task.estimatedHours}h
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
