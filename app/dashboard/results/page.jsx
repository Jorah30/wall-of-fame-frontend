"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { BarChart2, Trophy, Loader2, AlertCircle, Scale, Crown } from "lucide-react";
import clsx from "clsx";

const MONTH_NAMES = ["","Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

function parsePeriod(period) {
  if (!period) return "";
  const [year, month] = period.split("-");
  return `${MONTH_NAMES[parseInt(month)]} ${year}`;
}

export default function ResultsPage() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading]  = useState(true);
  const [error, setError]      = useState("");

  useEffect(() => {
    // ✅ bon endpoint : /api/elections/results
    api.get("/api/elections/results")
      .then((r) => setResults(r.data))
      .catch(() => setError("Impossible de charger les résultats."))
      .finally(() => setLoading(false));
  }, []);

  const isHRAdmin = user?.role === "HR_ADMIN";
  const isHRBP    = user?.role === "HRBP";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="page-header">
          <div>
            <h1 className="page-title">Résultats</h1>
            <p className="page-subtitle">
              {isHRAdmin
                ? "Résultats de tous les départements"
                : `Résultats — Département ${user?.department}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
          </div>
        ) : error ? (
          <div className="alert-error"><AlertCircle className="w-4 h-4" />{error}</div>
        ) : results.length === 0 ? (
          <div className="card text-center py-20">
            <Trophy className="w-12 h-12 mx-auto mb-4 text-white/10" />
            <p className="text-white/30">Aucun résultat disponible pour le moment.</p>
            <p className="text-xs text-white/15 mt-1">Les résultats sont publiés après la clôture des votes.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {results.map((r, i) => {
              const isPrimary = i === 0;
              return (
                <div key={`${r.period}-${r.department}`}
                  className={clsx(
                    "rounded-2xl border p-6 relative overflow-hidden",
                    isPrimary
                      ? "border-brand-500/30 bg-brand-500/5"
                      : "border-white/[0.06] bg-surface-2"
                  )}
                >
                  {isPrimary && (
                    <div className="absolute top-0 right-0 w-48 h-48 opacity-5 pointer-events-none"
                      style={{ background: "radial-gradient(circle, #e07b00, transparent 70%)" }} />
                  )}

                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-xs text-white/30 uppercase tracking-wider font-semibold mb-1">
                        {isHRAdmin ? `Département ${r.department} · ` : ""}{parsePeriod(r.period)}
                      </p>
                      <h2 className="text-base font-semibold text-white flex items-center gap-2">
                        <Trophy className={clsx("w-4 h-4", isPrimary ? "text-brand-400" : "text-white/30")} />
                        Meilleur employé du mois
                      </h2>
                    </div>
                    {r.isExAequo && (
                      <span className="badge-purple flex items-center gap-1">
                        <Scale className="w-3 h-3" /> Ex æquo
                      </span>
                    )}
                  </div>

                  {/* Gagnant */}
                  {r.winner && (
                    <div className={clsx(
                      "flex items-center gap-5 rounded-xl p-4 mb-5",
                      isPrimary ? "bg-brand-500/10 border border-brand-500/20" : "bg-white/[0.03] border border-white/[0.06]"
                    )}>
                      <div className="avatar-xl relative">
                        {r.winner.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                        {isPrimary && (
                          <Crown className="w-5 h-5 text-brand-400 absolute -top-2 -right-2" />
                        )}
                      </div>
                      <div>
                        <p className="text-2xl font-display font-bold text-white">{r.winner.nomineeName}</p>
                        <p className="text-sm text-white/40 mt-0.5">{r.department} · {r.winner.votes} vote(s)</p>
                        {r.isExAequo && (
                          <span className="badge-purple text-[10px] mt-2 inline-block">Départage HRBP requis</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tableau des votes */}
                  {r.tally?.length > 1 && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Décompte des votes</p>
                      <div className="space-y-2">
                        {r.tally.map((t, idx) => {
                          const maxVotes = r.tally[0].votes;
                          const pct = maxVotes > 0 ? (t.votes / maxVotes) * 100 : 0;
                          return (
                            <div key={t.nomineeId} className="flex items-center gap-3">
                              <div className="avatar text-xs flex-shrink-0">
                                {t.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <p className="text-sm font-medium text-white truncate">{t.nomineeName}</p>
                                  <span className={clsx(
                                    "text-xs font-bold ml-2 flex-shrink-0",
                                    idx === 0 ? "text-brand-400" : "text-white/40"
                                  )}>{t.votes} vote{t.votes > 1 ? "s" : ""}</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                  <div
                                    className={clsx("h-full rounded-full transition-all duration-500", idx === 0 ? "bg-brand-400" : "bg-white/20")}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
