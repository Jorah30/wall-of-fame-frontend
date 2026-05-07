"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import {
  Star, Plus, ChevronDown, ChevronUp, Loader2, CheckCircle2,
  AlertCircle, Clock, History, Download
} from "lucide-react";
import clsx from "clsx";

const CATEGORIES = [
  { key: "earn_customer_loyalty",     label: "Earn Customer Loyalty" },
  { key: "experiment_and_learn_fast", label: "Experiment & Learn Fast" },
  { key: "get_it_done_together",      label: "Get It Done Together" },
];

function parsePeriod(period) {
  const MONTHS = ["","Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
  if (!period) return "";
  const [year, month] = period.split("-");
  return `${MONTHS[parseInt(month)]} ${year}`;
}

export default function NominationsPage() {
  const { user } = useAuth();
  const isHOD     = user?.role === "HOD";
  const isHRAdmin = user?.role === "HR_ADMIN";
  const isHRBP    = user?.role === "HRBP";

  const [nominations, setNominations] = useState([]);
  const [agents,      setAgents]      = useState([]);
  const [phase,       setPhase]       = useState(null);
  const [form, setForm] = useState({ nomineeId: "", comments: {} });
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState("");
  const [success,    setSuccess]    = useState("");
  const [expanded,   setExpanded]   = useState(null);
  const [exporting,  setExporting]  = useState(false);

  useEffect(() => {
    const requests = [
      api.get("/api/phase"),
      api.get("/api/nominations"),
    ];
    if (isHOD) requests.push(api.get("/api/users/agents"));

    Promise.all(requests)
      .then(([p, n, a]) => {
        setPhase(p.data);
        setNominations(n.data);
        if (a) setAgents(a.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isHOD]);

  const handleSubmit = async () => {
    setError(""); setSuccess(""); setSubmitting(true);
    try {
      // Transformer comments objet → tableau [{category, text}]
      const commentsArray = Object.entries(form.comments)
        .filter(([, text]) => text.trim().length > 0)
        .map(([category, text]) => ({ category, text: text.trim() }));

      const { data } = await api.post("/api/nominations", {
        nomineeId: Number(form.nomineeId),
        comments: commentsArray,
      });
      setNominations((prev) => [data.nomination, ...prev]);
      setForm({ nomineeId: "", comments: {} });
      setSuccess("Nomination soumise avec succès !");
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la soumission.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get("/api/nominations/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a   = document.createElement("a");
      const month = new Date().toISOString().slice(0, 7);
      a.href = url; a.download = `nominations-${month}.xlsx`; a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Erreur lors de l'export.");
    } finally {
      setExporting(false);
    }
  };

  const filledCount = Object.values(form.comments).filter((v) => v.trim().length > 0).length;
  const canSubmit   = form.nomineeId && filledCount >= 2;
  const nominationOpen = phase?.phase === "nomination";

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="page-header">
          <div>
            <h1 className="page-title">Nominations</h1>
            <p className="page-subtitle">
              {isHOD && "Période : 5 – 11 du mois (Décembre : 1 – 5)"}
              {isHRAdmin && "Vue globale de toutes les nominations"}
              {isHRBP && "Nominations de votre département"}
            </p>
          </div>
          {isHRAdmin && (
            <button className="btn-secondary" onClick={handleExport} disabled={exporting}>
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Exporter Excel
            </button>
          )}
        </div>

        {/* Bannière phase — HOD seulement */}
        {isHOD && phase && (
          <div className={clsx(
            "rounded-2xl border px-5 py-4 mb-8 flex items-center gap-3",
            nominationOpen
              ? "bg-emerald-500/10 border-emerald-500/20"
              : "bg-white/5 border-white/10"
          )}>
            <span className={clsx("phase-dot", nominationOpen ? "bg-emerald-400 animate-pulse" : "bg-white/20")} />
            <div>
              <p className={clsx("text-sm font-semibold", nominationOpen ? "text-emerald-400" : "text-white/40")}>
                {nominationOpen ? "Période de nomination ouverte" : `Nominations fermées — Phase actuelle : ${phase.phase}`}
              </p>
              <p className="text-xs text-white/30">Jour {phase.day} · Période {phase.period}</p>
            </div>
          </div>
        )}

        {/* Formulaire HOD */}
        {isHOD && (
          <div className={clsx("card mb-8 border-white/[0.08]", !nominationOpen && "opacity-60")}>
            <h2 className="text-base font-semibold text-white mb-1">Soumettre une nomination</h2>
            <p className="text-xs text-white/30 mb-6">
              Sélectionnez un agent et ajoutez au moins 2 commentaires motivés.
            </p>

            {!nominationOpen && (
              <div className="alert-warning mb-5">
                <Clock className="w-4 h-4 shrink-0" />
                La période de nomination n'est pas ouverte. Les soumissions sont bloquées.
              </div>
            )}

            <div className="space-y-5">
              {/* Sélection agent */}
              <div>
                <label className="input-label">Agent à nominer</label>
                <select
                  className="input"
                  value={form.nomineeId}
                  disabled={!nominationOpen}
                  onChange={(e) => setForm({ ...form, nomineeId: e.target.value })}
                >
                  <option value="">— Sélectionner un agent de {user?.department} —</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              {/* Commentaires par catégorie */}
              <div>
                <label className="input-label">
                  Commentaires par catégorie
                  <span className="normal-case text-white/30 font-normal ml-2">({filledCount}/3 remplis · min. 2 requis)</span>
                </label>
                <div className="space-y-3">
                  {CATEGORIES.map(({ key, label }) => {
                    const filled = form.comments[key]?.trim().length > 0;
                    return (
                      <div key={key} className={clsx(
                        "rounded-xl border p-4 transition-all duration-200",
                        filled ? "border-brand-500/30 bg-brand-500/5" : "border-white/[0.06] bg-white/[0.02]"
                      )}>
                        <div className="flex items-center gap-2 mb-2">
                          {filled
                            ? <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" />
                            : <div className="w-3.5 h-3.5 rounded-full border border-white/20" />
                          }
                          <p className="text-xs font-semibold text-white/60">{label}</p>
                        </div>
                        <textarea
                          className="input resize-none h-20 text-sm"
                          placeholder={`Pourquoi cet agent mérite la reconnaissance pour "${label}" ?`}
                          disabled={!nominationOpen}
                          value={form.comments[key] || ""}
                          onChange={(e) => setForm({
                            ...form,
                            comments: { ...form.comments, [key]: e.target.value }
                          })}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {error   && <div className="alert-error"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
              {success && <div className="alert-success"><CheckCircle2 className="w-4 h-4 shrink-0" />{success}</div>}

              <button
                className="btn-primary"
                onClick={handleSubmit}
                disabled={submitting || !canSubmit || !nominationOpen}
              >
                {submitting
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Plus className="w-4 h-4" />
                }
                Soumettre la nomination
              </button>
            </div>
          </div>
        )}

        {/* Liste des nominations */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-white/30" />
            <h2 className="text-sm font-semibold text-white/60">
              {isHOD ? "Mes nominations soumises" : "Toutes les nominations"}
            </h2>
            <span className="badge-gray">{nominations.length}</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
            </div>
          ) : nominations.length === 0 ? (
            <div className="card text-center py-16">
              <Star className="w-10 h-10 mx-auto mb-3 text-white/10" />
              <p className="text-white/30 text-sm">Aucune nomination pour le moment</p>
            </div>
          ) : (
            <div className="space-y-2">
              {nominations.map((n) => (
                <div key={n.id} className="rounded-2xl border border-white/[0.06] bg-surface-2 overflow-hidden">
                  <div
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    onClick={() => setExpanded(expanded === n.id ? null : n.id)}
                  >
                    <div className="avatar text-xs flex-shrink-0">
                      {n.nomineeName?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{n.nomineeName}</p>
                      <p className="text-xs text-white/30">
                        {n.department} · {parsePeriod(n.period)} · par {n.nominatorName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="badge-green text-[10px]">{n.comments.length} commentaire(s)</span>
                      {expanded === n.id
                        ? <ChevronUp className="w-4 h-4 text-white/30" />
                        : <ChevronDown className="w-4 h-4 text-white/30" />
                      }
                    </div>
                  </div>

                  {expanded === n.id && (
                    <div className="px-5 pb-5 border-t border-white/[0.04] pt-4 space-y-3">
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-wider">Commentaires</p>
                      {n.comments.map((c) => {
                        const cat = CATEGORIES.find((x) => x.key === c.category);
                        return (
                          <div key={c.category} className="rounded-xl bg-white/[0.03] border border-white/[0.04] px-4 py-3">
                            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-wider mb-1.5">
                              {cat?.label || c.category}
                            </p>
                            <p className="text-sm text-white/70 leading-relaxed">{c.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
