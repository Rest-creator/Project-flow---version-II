import { motion } from "framer-motion";
import {
  FolderKanban,
  DollarSign,
  Receipt,
  Users,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { AIAlertCard } from "@/components/dashboard/AIAlertCard";
import { TeamHeatmap } from "@/components/dashboard/TeamHeatmap";
import { projects, aiAlerts, metrics } from "@/lib/mock-data";

export default function Index() {
  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Command Center</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          The office is distributed. The accountability is central.
        </p>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Active Projects"
          value={String(metrics.activeProjects)}
          change="+2 this month"
          changeType="positive"
          icon={FolderKanban}
        />
        <MetricCard
          label="Revenue"
          value={`$${(metrics.totalRevenue / 1000).toFixed(1)}k`}
          change="+12.5% vs last month"
          changeType="positive"
          icon={TrendingUp}
        />
        <MetricCard
          label="Expenses"
          value={`$${(metrics.totalExpenses / 1000).toFixed(1)}k`}
          change="+3.2% vs last month"
          changeType="negative"
          icon={TrendingDown}
        />
        <MetricCard
          label="Outstanding"
          value={`$${(metrics.outstandingAmount / 1000).toFixed(1)}k`}
          change={`${metrics.outstandingInvoices} invoices`}
          changeType="neutral"
          icon={Receipt}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects (2 cols) */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="label-ui">Project Overview</h2>
            <button className="text-[12px] font-medium text-primary hover:underline">View all</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          {/* AI Alerts */}
          <div>
            <h2 className="label-ui mb-4">AI Insights</h2>
            <div className="space-y-3">
              {aiAlerts.map((alert, i) => (
                <AIAlertCard key={alert.id} alert={alert} index={i} />
              ))}
            </div>
          </div>

          {/* Team Heatmap */}
          <TeamHeatmap />
        </div>
      </div>
    </div>
  );
}
