import { users } from "@/lib/mock-data";

export function TeamHeatmap() {
  return (
    <div className="card-surface p-5">
      <h3 className="label-ui mb-4">Team Utilization</h3>
      <div className="space-y-2">
        {users.filter(u => u.role !== 'ceo').map((user) => {
          const color =
            user.utilization > 90 ? "bg-danger" :
            user.utilization > 70 ? "bg-warning" :
            "bg-success";

          return (
            <div key={user.id} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-semibold text-muted-foreground shrink-0">
                {user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-[12px] font-medium text-foreground truncate">{user.name}</span>
                  <span className="text-[11px] mono-nums font-semibold text-muted-foreground">{user.utilization}%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${user.utilization}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
