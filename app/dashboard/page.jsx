"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Trophy, Star, Vote, BarChart2, Calendar, Clock, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";

const MONTH_NAMES = ["","Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

const PHASE_CONFIG = {
  nomination:   { label: "Période de Nomination",    color: "text-emerald-400", dot: "bg-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20", action: "/dashboard/nominations", cta: "Soumettre une nomination" },
  election:     { label: "Période d'Élection",       color: "text-blue-400",    dot: "bg-blue-400",    bg: "bg-blue-400/10 border-blue-400/20",       action: "/dashboard/elections",   cta: "Voter maintenant" },
  hrbp_election:{ label: "Départage HRBP",           color: "text-purple-400",  dot: "bg-purple-400",  bg: "bg-purple-400/10 border-purple-400/20",   action: "/dashboard/elections",   cta: "Effectuer le départage" },
  results:      { label: "Publication des Résultats",color: "text-brand-400",   dot: "bg-brand-400",   bg: "bg-brand-500/10 border-brand-500/20",     action: "/dashboard/results",     cta: "Voir les résultats" },
  closed:       { label: "Période Fermée",           color: "text-white/40",    dot: "bg-white/20",    bg: "bg-white/5 border-white/10",              action: null,                     cta: null },
};

function StatCard({ icon: Icon, label, value, color, href }) {
  const inner = (
    <div className={clsx("stat-card transition-all duration-200", href && "hover:border-white/10 hover:-translate-y-0.5 cursor-pointer")}>
      <div className={clsx("stat-icon", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [phase, setPhase]   = useState(null);
  const [stats, setStats]   = useState({ nominations: 0, elections: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    Promise.all([
      api.get("/api/phase"),
      api.get("/api/nominations").catch(() => ({ data: [] })),
      api.get("/api/elections/history").catch(() => ({ data: [] })),
    ]).then(([p, n, e]) => {
      setPhase(p.data);
      setStats({ nominations: n.data.length, elections: e.data.length });
      setRecent(n.data.slice(0, 4));
    }).finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const now = new Date();
  const phaseConfig = phase ? PHASE_CONFIG[phase.phase] : PHASE_CONFIG.closed;
  const initials = user?.name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <DashboardLayout>
      {/* Welcome banner */}
      <div className="rounded-2xl p-6 mb-8 border border-brand-500/20 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(224,123,0,0.12) 0%, rgba(224,123,0,0.04) 100%)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5"
          style={{ background: "radial-gradient(circle, #e07b00 0%, transparent 70%)" }} />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-white/40 text-sm mb-1">Bonjour,</p>
            <h1 className="font-display text-3xl font-bold text-white mb-1">{user?.name}</h1>
            <p className="text-white/40 text-sm">{MONTH_NAMES[now.getMonth()+1]} {now.getFullYear()} · Département {user?.department}</p>
          </div>
          <div className="avatar-xl hidden sm:flex">{initials}</div>
        </div>
      </div>

      {/* Phase banner */}
      {phase && (
        <div className={clsx("rounded-2xl border px-5 py-4 mb-8 flex items-center justify-between", phaseConfig.bg)}>
          <div className="flex items-center gap-3">
            <span className={clsx("phase-dot animate-pulse", phaseConfig.dot)} />
            <div>
              <p className={clsx("text-sm font-semibold", phaseConfig.color)}>{phaseConfig.label}</p>
              <p className="text-xs text-white/30">
                {phase.phase !== "closed"
                  ? `Jour ${phase.day} du mois · Période ${phase.period}`
                  : "La prochaine période commence bientôt"}
              </p>
            </div>
          </div>
          {phaseConfig.cta && phaseConfig.action && (
            <Link href={phaseConfig.action}>
              <button className="btn-primary text-xs py-2 px-4">{phaseConfig.cta}</button>
            </Link>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Star}     label="Nominations"     value={stats.nominations} color="bg-brand-500/20"    href="/dashboard/nominations" />
        <StatCard icon={Vote}     label="Votes effectués" value={stats.elections}   color="bg-blue-500/20"     href={user?.role !== "HR_ADMIN" ? "/dashboard/elections" : null} />
        <StatCard icon={Calendar} label="Mois en cours"   value={MONTH_NAMES[now.getMonth()+1].slice(0,3)} color="bg-emerald-500/20" />
        <StatCard icon={Trophy}   label="Récompenses"     value="Wall of Fame"      color="bg-purple-500/20"   href="/dashboard/results" />
      </div>

      {/* Calendrier des phases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-4 h-4 text-brand-400" />
            <h2 className="font-semibold text-white text-sm">Calendrier du processus</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: "Nomination",        dates: "5 – 11 du mois (Déc: 1 – 5)",   icon: Star,     color: "text-emerald-400", dot: "bg-emerald-400" },
              { label: "Élection / Vote",   dates: "12 – 16 du mois (Déc: 6 – 9)",  icon: Vote,     color: "text-blue-400",    dot: "bg-blue-400" },
              { label: "Départage HRBP",    dates: "21 – 24 du mois (Déc: 14 – 15)",icon: CheckCircle2,color:"text-purple-400",dot:"bg-purple-400"},
              { label: "Publication résultats",dates:"Dès le 25 du mois",           icon: Trophy,   color: "text-brand-400",   dot: "bg-brand-400" },
            ].map(({ label, dates, icon: Icon, color, dot }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] px-4 py-3">
                <span className={clsx("phase-dot", dot)} />
                <Icon className={clsx("w-4 h-4", color)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{label}</p>
                  <p className="text-xs text-white/30">{dates}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent nominations */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-400" />
              <h2 className="font-semibold text-white text-sm">Nominations récentes</h2>
            </div>
            <Link href="/dashboard/nominations" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              Voir tout →
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-white/20">
              <Star className="w-8 h-8 mb-2" />
              <p className="text-sm">Aucune nomination ce mois</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map((n) => (
                <div key={n.id} className="flex items-center gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] px-4 py-3">
                  <div className="avatar text-xs">
                    {n.nomineeName?.split(" ").map((w)=>w[0]).join("").slice(0,2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{n.nomineeName}</p>
                    <p className="text-xs text-white/30">{n.department} · {n.period}</p>
                  </div>
                  <span className="badge-green text-[10px]">Nominé</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
