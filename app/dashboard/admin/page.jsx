"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Shield, Download, Loader2, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import clsx from "clsx";

const CATEGORIES = {
  earn_customer_loyalty:     "Earn Customer Loyalty",
  experiment_and_learn_fast: "Experiment & Learn Fast",
  get_it_done_together:      "Get It Done Together",
};

const DEPT_COLORS = ["badge-blue", "badge-purple", "badge-gold", "badge-green"];

export default function AdminPage() {
  const { user }   = useAuth();
  const [nominations, setNominations] = useState([]);
  const [loading, setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter]    = useState("all");

  useEffect(() => {
    // ✅ HR Admin voit toutes les nominations avec tous les commentaires
    api.get("/api/nominations")
      .then((r) => setNominations(r.data))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      // ✅ bon endpoint export CSV
      const res = await api.get("/api/nominations/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url; a.download = "nominations.csv"; a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Erreur lors de l'export.");
    }
  };

  const departments = ["all", ...new Set(nominations.map((n) => n.department))];
  const filtered = filter === "all" ? nominations : nominations.filter((n) => n.department === filter);
  const byDept = filtered.reduce((acc, n) => {
    if (!acc[n.department]) acc[n.department] = [];
    acc[n.department].push(n);
    return acc;
  }, {});

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="page-header">
          <div>
            <h1 className="page-title">Administration RH</h1>
            <p className="page-subtitle">Vue globale de toutes les nominations et commentaires</p>
          </div>
          <button className="btn-primary" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Exporter en CSV
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total nominations", value: nominations.length },
            { label: "Départements",      value: new Set(nominations.map((n) => n.department)).size },
            { label: "Nominés uniques",   value: new Set(nominations.map((n) => n.nomineeId)).size },
          ].map(({ label, value }) => (
            <div key={label} className="card text-center py-4">
              <p className="font-display text-3xl font-bold text-brand-400">{value}</p>
              <p className="text-xs text-white/40 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Filtre par département */}
        <div className="flex gap-2 flex-wrap mb-6">
          {departments.map((dept, i) => (
            <button key={dept} onClick={() => setFilter(dept)}
              className={clsx(
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border",
                filter === dept
                  ? "bg-brand-500 text-white border-brand-400 shadow-gold"
                  : "border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 bg-transparent"
              )}
            >{dept === "all" ? "Tous les départements" : dept}</button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
          </div>
        ) : Object.keys(byDept).length === 0 ? (
          <div className="card text-center py-16">
            <Shield className="w-10 h-10 mx-auto mb-3 text-white/10" />
            <p className="text-white/30 text-sm">Aucune nomination disponible</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(byDept).map(([dept, items], di) => (
              <div key={dept}>
                <div className="flex items-center gap-3 mb-4">
                  <span className={clsx(DEPT_COLORS[di % DEPT_COLORS.length], "px-3 py-1 text-xs")}>{dept}</span>
                  <span className="text-xs text-white/30">{items.length} nomination(s)</span>
                  <div className="flex-1 h-px bg-white/[0.04]" />
                </div>

                <div className="space-y-3">
                  {items.map((n) => {
                    const isOpen = expanded === n.id;
                    return (
                      <div key={n.id} className="rounded-2xl border border-white/[0.06] bg-surface-2 overflow-hidden">
                        <div
                          className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                          onClick={() => setExpanded(isOpen ? null : n.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="avatar">
                              {n.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{n.nomineeName}</p>
                              <p className="text-xs text-white/30">
                                Nominé par <span className="text-white/50">{n.nominatorName}</span> · {n.period}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 text-white/30 text-xs">
                              <MessageSquare className="w-3.5 h-3.5" />
                              {n.comments?.length || 0} commentaire(s)
                            </div>
                            {isOpen
                              ? <ChevronUp className="w-4 h-4 text-white/20" />
                              : <ChevronDown className="w-4 h-4 text-white/20" />}
                          </div>
                        </div>

                        {/* Commentaires complets */}
                        {isOpen && (
                          <div className="px-5 pb-5 border-t border-white/[0.04] pt-4">
                            <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">
                              Commentaires détaillés
                            </p>
                            <div className="space-y-2">
                              {(Array.isArray(n.comments) ? n.comments : []).map((c) => (
                                <div key={c.category} className="rounded-xl bg-white/[0.03] border border-white/[0.04] px-4 py-3">
                                  <p className="text-[10px] font-bold text-brand-400 uppercase tracking-wider mb-1.5">
                                    {CATEGORIES[c.category] || c.category}
                                  </p>
                                  <p className="text-sm text-white/70 leading-relaxed">{c.text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
