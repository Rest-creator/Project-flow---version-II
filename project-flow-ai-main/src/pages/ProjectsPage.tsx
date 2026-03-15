import { motion } from "framer-motion";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { projects } from "@/lib/mock-data";
import { Plus, Filter } from "lucide-react";

export default function ProjectsPage() {
  const statusGroups = {
    active: projects.filter(p => p.status === 'active'),
    planning: projects.filter(p => p.status === 'planning'),
    on_hold: projects.filter(p => p.status === 'on_hold'),
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Projects</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{projects.length} projects across {new Set(projects.map(p => p.client)).size} clients</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-muted-foreground bg-muted rounded-lg hover:bg-accent transition-colors">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-primary-foreground bg-primary rounded-lg hover:opacity-90 transition-opacity">
            <Plus className="w-3.5 h-3.5" /> New Project
          </button>
        </div>
      </motion.div>

      {Object.entries(statusGroups).map(([status, items]) => items.length > 0 && (
        <div key={status} className="mb-8">
          <h2 className="label-ui mb-3 capitalize">{status.replace('_', ' ')} ({items.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
