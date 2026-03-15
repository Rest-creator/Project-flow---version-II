import { motion } from "framer-motion";
import { users, projects } from "@/lib/mock-data";
import { Mail, MoreHorizontal } from "lucide-react";

const roleLabels: Record<string, string> = {
  ceo: 'CEO',
  cto: 'CTO',
  team_member: 'Team Member',
  accountant: 'Accountant',
  ops_manager: 'Ops Manager',
  contractor: 'Contractor',
};

export default function TeamPage() {
  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{users.length} members across {new Set(users.map(u => u.department)).size} departments</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {users.map((user, i) => {
          const userProjects = projects.filter(p => p.team.some(m => m.id === user.id) || p.owner.id === user.id);
          const utilizationColor = user.utilization > 90 ? "text-danger" : user.utilization > 70 ? "text-warning" : "text-success";

          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card-surface-hover p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary relative">
                    {user.avatar}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${user.status === 'active' ? 'bg-success' : 'bg-muted-foreground'}`} />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-semibold text-foreground">{user.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{roleLabels[user.role]}</p>
                  </div>
                </div>
                <button className="p-1 rounded hover:bg-muted transition-colors">
                  <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">{user.department}</span>
                  <span className={`font-semibold mono-nums ${utilizationColor}`}>{user.utilization}%</span>
                </div>
                <div className="h-1 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${
                    user.utilization > 90 ? 'bg-danger' : user.utilization > 70 ? 'bg-warning' : 'bg-success'
                  }`} style={{ width: `${user.utilization}%` }} />
                </div>
                <p className="text-[11px] text-muted-foreground">{userProjects.length} active project{userProjects.length !== 1 ? 's' : ''}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-border">
                <button className="flex items-center gap-1.5 text-[11px] font-medium text-primary hover:underline">
                  <Mail className="w-3 h-3" /> Message
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
