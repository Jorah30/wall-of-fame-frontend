"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Vote, CheckCircle2, Loader2, History, AlertCircle, ChevronDown, ChevronUp, Scale } from "lucide-react";
import clsx from "clsx";

const CATEGORIES = {
  earn_customer_loyalty:     "Earn Customer Loyalty",
  experiment_and_learn_fast: "Experiment & Learn Fast",
  get_it_done_together:      "Get It Done Together",
};

export default function ElectionsPage() {
  const { user } = useAuth();
  const [nominees, setNominees] = useState([]);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isHRBP = user?.role === "HRBP";

  useEffect(() => {
    Promise.all([
      api.get("/api/elections/nominees"),   // ✅ bon endpoint
      api.get("/api/elections/history"),    // ✅ bon endpoint
    ])
      .then(([n, h]) => {
        setNominees(n.data);
        setHistory(h.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleVote = async () => {
    setError(""); setSuccess(""); setSubmitting(true);
    try {
      // ✅ un seul endpoint /api/elections/vote pour HOD et HRBP
      await api.post("/api/elections/vote", { nomineeId: selected });
      setSuccess(isHRBP ? "Départage enregistré avec succès !" : "Vote enregistré avec succès !");
      setSelected(null);
      // Refresh history
      const h = await api.get("/api/elections/history");
      setHistory(h.data);
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la soumission.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              {isHRBP ? "Départage en cas d'ex æquo" : "Élection / Vote"}
            </h1>
            <p className="page-subtitle">
              {isHRBP
                ? "Départage : 21 – 24 du mois (Décembre : 14 – 15)"
                : "Période de vote : 12 – 16 du mois (Décembre : 6 – 9)"}
            </p>
          </div>
        </div>

        {/* Contexte HRBP */}
        {isHRBP && (
          <div className="alert-warning mb-6">
            <Scale className="w-4 h-4 shrink-0" />
            En tant que HRBP, vous intervenez uniquement en cas d'égalité entre plusieurs candidats ou de vacance.
          </div>
        )}

        {/* Panneau de vote */}
        <div className="card mb-8 border-white/[0.08]">
          <h2 className="text-base font-semibold text-white mb-1">
            {isHRBP ? "Désigner le lauréat" : "Voter pour le meilleur employé"}
          </h2>
          <p className="text-xs text-white/30 mb-6">Département : {user?.department}</p>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
            </div>
          ) : nominees.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-white/20">
              <Vote className="w-10 h-10 mb-3" />
              <p className="text-sm">Aucun candidat disponible pour ce mois-ci.</p>
              <p className="text-xs mt-1 text-white/15">Les nominations doivent d'abord être soumises.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {nominees.map((n) => {
                const isSelected = selected === n.id;
                return (
                  <div key={n.id}
                    className={clsx(
                      "rounded-2xl border transition-all duration-200 overflow-hidden",
                      isSelected
                        ? "border-brand-500/40 bg-brand-500/10 shadow-gold"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/10"
                    )}
                  >
                    <label className="flex items-center gap-4 px-5 py-4 cursor-pointer">
                      <div className={clsx(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                        isSelected ? "border-brand-400 bg-brand-400" : "border-white/20"
                      )}>
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <input type="radio" name="nominee" value={n.id} className="sr-only"
                        checked={isSelected}
                        onChange={() => setSelected(n.id)}
                      />
                      <div className="avatar flex-shrink-0">
                        {n.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white">{n.nomineeName}</p>
                        <p className="text-xs text-white/30">{n.department} · {n.comments?.length || 0} commentaire(s)</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); setExpanded(expanded === n.id ? null : n.id); }}
                        className="p-1 text-white/30 hover:text-white/60 transition-colors"
                      >
                        {expanded === n.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </label>

                    {/* Commentaires dépliables */}
                    {expanded === n.id && (
                      <div className="px-5 pb-5 border-t border-white/[0.04] pt-4 space-y-2">
                        <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Commentaires du HOD</p>
                        {(Array.isArray(n.comments) ? n.comments : []).map((c) => (
                          <div key={c.category} className="rounded-xl bg-white/[0.03] border border-white/[0.04] px-4 py-3">
                            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-wider mb-1">
                              {CATEGORIES[c.category] || c.category}
                            </p>
                            <p className="text-sm text-white/70">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {error && <div className="alert-error mt-5"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
          {success && <div className="alert-success mt-5"><CheckCircle2 className="w-4 h-4 shrink-0" />{success}</div>}

          {nominees.length > 0 && (
            <button
              className="btn-primary mt-6"
              onClick={handleVote}
              disabled={!selected || submitting}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Vote className="w-4 h-4" />}
              {isHRBP ? "Confirmer le départage" : "Confirmer mon vote"}
            </button>
          )}
        </div>

        {/* Historique des votes */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-white/30" />
            <h2 className="text-sm font-semibold text-white/60">Historique des élections — {user?.department}</h2>
          </div>

          {history.length === 0 ? (
            <div className="card text-center py-10">
              <History className="w-8 h-8 mx-auto mb-2 text-white/10" />
              <p className="text-white/30 text-sm">Aucun vote enregistré</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.id} className="rounded-xl border border-white/[0.06] bg-surface-2 px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="avatar text-xs">
                      {h.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{h.nomineeName}</p>
                      <p className="text-xs text-white/30">Période {h.period} · Voté par {h.voterName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {h.phase === "hrbp_election" && <span className="badge-purple text-[10px]">Départage</span>}
                    {h.phase === "election" && <span className="badge-blue text-[10px]">HOD</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
