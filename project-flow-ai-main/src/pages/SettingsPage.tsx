import { motion } from "framer-motion";
import { Building2, Bell, Shield, Palette } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-6 max-w-[800px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your workspace configuration</p>
      </motion.div>

      <div className="space-y-3">
        {[
          { icon: Building2, label: "Company Profile", desc: "Name, logo, timezone, and currency" },
          { icon: Bell, label: "Notifications", desc: "Email, in-app, and desktop notification preferences" },
          { icon: Shield, label: "Roles & Permissions", desc: "Configure team roles and access levels" },
          { icon: Palette, label: "Appearance", desc: "Theme, density, and display preferences" },
        ].map((item, i) => (
          <motion.button
            key={item.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="w-full text-left card-surface-hover p-5 flex items-center gap-4"
          >
            <div className="p-2.5 rounded-lg bg-muted">
              <item.icon className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-foreground">{item.label}</h3>
              <p className="text-[12px] text-muted-foreground">{item.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
