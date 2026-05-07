"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Trophy, LayoutDashboard, Star, Vote, BarChart2, LogOut, Users, Shield } from "lucide-react";
import clsx from "clsx";

const ROLE_CONFIG = {
  HOD:      { label: "Chef de Département", badge: "badge-blue"   },
  HRBP:     { label: "HR Business Partner", badge: "badge-purple" },
  HR_ADMIN: { label: "Équipe RH Admin",      badge: "badge-gold"  },
  EMPLOYEE: { label: "Employé",              badge: "badge-gray"  },
};

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();

  const navItems = [
    { href: "/dashboard",             icon: LayoutDashboard, label: "Tableau de bord", roles: ["HOD","HRBP","HR_ADMIN","EMPLOYEE"] },
    { href: "/dashboard/nominations", icon: Star,            label: "Nominations",     roles: ["HOD","HR_ADMIN","HRBP"] },
    { href: "/dashboard/elections",   icon: Vote,            label: "Élections",       roles: ["HOD","HRBP"] },
    { href: "/dashboard/results",     icon: BarChart2,       label: "Résultats",       roles: ["HOD","HRBP","HR_ADMIN"] },
    { href: "/dashboard/admin",       icon: Shield,          label: "Administration",  roles: ["HR_ADMIN"] },
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => { logout(); router.push("/login"); };
  const initials = user?.name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const roleConfig = ROLE_CONFIG[user?.role] || { label: user?.role, badge: "badge-gray" };

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col border-r border-white/[0.05]" style={{
        background: "linear-gradient(180deg, #131319 0%, #0f0f14 100%)"
      }}>
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold shrink-0">
              <Trophy className="w-4.5 h-4.5 text-white w-[18px] h-[18px]" />
            </div>
            <div>
              <p className="font-display font-bold text-white text-sm leading-tight">Wall Of Fame</p>
              <p className="text-[10px] text-white/30 leading-tight">Employee of the Month</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-brand-500/15 text-brand-400 border border-brand-500/20"
                    : "text-white/40 hover:text-white/80 hover:bg-white/[0.04]"
                )}
              >
                <Icon className={clsx("w-4 h-4 shrink-0", active ? "text-brand-400" : "text-white/30")} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="p-3 border-t border-white/[0.05]">
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 mb-2">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="avatar text-xs">{initials}</div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate leading-tight">{user?.name}</p>
                <p className="text-[10px] text-white/30 truncate">{user?.department}</p>
              </div>
            </div>
            <span className={clsx(roleConfig.badge, "text-[10px]")}>{roleConfig.label}</span>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
          >
            <LogOut className="w-3.5 h-3.5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-8 animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
